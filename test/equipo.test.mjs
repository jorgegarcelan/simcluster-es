// Quién lleva la web: qué puede cada rol, qué se le niega a quien no lo tiene y qué queda apuntado
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { sql, todo, vacia } from './base.mjs'
import * as almacen from '../desarrollo/almacen.mjs'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/copia.js'), E = await import('../src/lib/servidor/equipo.js'), { DA, manda, puede, ROLES } = await import('../src/lib/comun/equipo.js'), { panel } = await import('../src/lib/servidor/galletas.js')
const RUTAS = Object.fromEntries(await Promise.all(['administracion/equipo', 'administracion/registro', 'administracion/concursos', 'administracion/ideas', 'ideas', 'concursos', 'lista'].map(async r => [r, await import(`../src/app/api/${r}/route.js`)]))), WEB = 'https://ejemplo.test', TEXTO = 'Que los ministerios publiquen un changelog.'
console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex')
const pide = async (cookie, metodo, ruta, datos, mas = {}) => {
  const r = await RUTAS[ruta.split('?')[0]][metodo](new Request(`${WEB}/api/${ruta}`, { method: metodo, headers: { host: 'ejemplo.test', ...(cookie && { cookie }), ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })), t = await r.text()
  return { c: r.status, vacia: !t, galletas: r.headers.getSetCookie(), ...(t && JSON.parse(t)) }
}
// Un navegador donde ha entrado esa persona. Su cuenta de X sale de su arroba
const cuenta = a => String([...a].reduce((n, c) => n * 31 + c.charCodeAt(0) & 0xffffff, 7))
const dentro = async (a, i = cuenta(a), c = clave(a)) => { await L.entra(a, null, c, i); return (metodo, ruta, ...mas) => pide(`sesion=${a}.${c}`, metodo, ruta, ...mas) }
const numero = async a => (await L.todas()).find(g => g.a === a)?.n
// La jefa, que va de número 1; dos admins, dos moderadores y dos personas sin rol
async function equipo() {
  const q = {}; for (const a of ['jefa', 'ada', 'adan', 'mara', 'milo', 'ana', 'berto']) q[a] = await dentro(a)
  for (const [a, rol] of [['ada', 'admin'], ['adan', 'admin'], ['mara', 'moderador'], ['milo', 'moderador']]) assert.equal((await q.jefa('PUT', 'administracion/equipo', { n: await numero(a), rol })).c, 200)
  return q
}
const idea = async (quien, texto = TEXTO) => (await quien('POST', 'ideas', { texto })).id
const hechos = async (quien, q = '') => (await quien('GET', `administracion/registro${q}`)).hechos

test('de más a menos: superadmin, admin y moderador', () => {
  assert.deepEqual(Object.keys(ROLES), ['moderador', 'admin', 'superadmin']); assert.deepEqual(DA, ['admin', 'moderador'], 'el de superadmin no se da')
  const pueden = que => [undefined, null, 'otro', ...Object.keys(ROLES)].filter(r => puede(r, que)); assert.deepEqual(['entrar', 'retirar', 'registro', 'retirarCerrado', 'roles'].map(q => pueden(q).length), [3, 3, 2, 1, 1])
  for (const r of [undefined, ...Object.keys(ROLES)]) assert.equal(manda(r, r), false, 'nadie manda sobre su igual, y menos sobre sí'); assert.equal(manda('moderador', 'admin'), false); assert.equal(manda('admin', 'superadmin'), false); assert.equal(manda('moderador', undefined), true)
})

test('a quien no tiene rol le contestan como si no existiera, también con una sesión de pega o desde otra web', async () => {
  const q = await equipo(), antes = await todo(), { clave: aMano } = await L.apunta('carla'); await L.quita('carla', null)
  for (const cookie of [null, `sesion=ana.${clave('ana')}`, `sesion=ada.${clave('otra')}`, `sesion=nadie.${clave('nadie')}`, `sesion=carla.${aMano}`]) for (const [metodo, ruta, datos] of [['GET', 'administracion/equipo'], ['GET', 'administracion/equipo?busca=a'], ['GET', 'administracion/registro'], ['GET', 'administracion/concursos'], ['GET', 'administracion/ideas'], ['PUT', 'administracion/equipo', { n: await numero('ana'), rol: 'admin' }]])
    for (const mas of [{}, { origin: 'http://malo' }]) { const r = await pide(cookie, metodo, ruta, datos, mas); assert.deepEqual([r.c, r.vacia], [404, true], `${metodo} ${ruta} ${cookie}`) }
  assert.deepEqual((await L.todas()).map(g => g.r ?? null), [null, 'admin', 'admin', 'moderador', 'moderador', null, null]); assert.equal(JSON.parse(antes).length, JSON.parse(await todo()).length)
  assert.equal((await q.jefa('PUT', 'administracion/equipo', { n: 6, rol: 'admin' }, { origin: 'http://malo' })).c, 403, 'ni el superadmin desde otra web'); assert.deepEqual(Object.keys(RUTAS['administracion/registro']), ['GET'], 'el registro solo se mira')
})

test('los roles los da y los quita solo el superadmin, y nunca a sí mismo', async () => {
  const q = await equipo(), da = async (quien, a, rol) => (await q[quien]('PUT', 'administracion/equipo', { n: await numero(a), rol })).c
  for (const quien of ['ada', 'mara']) for (const [a, rol] of [['ana', 'moderador'], [quien, 'admin'], ['adan', null], ['milo', null], ['jefa', null]]) assert.equal(await da(quien, a, rol), 403, `${quien} a ${a}`)
  assert.equal(await da('jefa', 'jefa', 'admin'), 403); assert.equal(await da('jefa', 'jefa', null), 403); assert.deepEqual((await L.todas()).map(g => g.r ?? null), [null, 'admin', 'admin', 'moderador', 'moderador', null, null])
  for (const [datos, c] of [[{ n: 6, rol: 'superadmin' }, 400], [{ n: 6 }, 400], [{ n: 6, rol: ['admin'] }, 400], [{ n: 99, rol: 'admin' }, 404], [{ n: '6', rol: 'admin' }, 404], [{ n: 2 ** 40, rol: 'admin' }, 404], [{ rol: 'admin', arroba: 'ana' }, 404]]) assert.equal((await q.jefa('PUT', 'administracion/equipo', datos)).c, c, JSON.stringify(datos))
  assert.equal(await da('jefa', 'milo', 'admin'), 200); assert.equal(await da('jefa', 'ada', null), 200); assert.equal((await q.ada('GET', 'administracion/equipo')).c, 404, 'lo pierde en el momento'); assert.equal((await q.milo('GET', 'administracion/registro')).hechos.length > 1, true)
  const { equipo: l } = await q.jefa('GET', 'administracion/equipo'); assert.deepEqual(l.map(g => [g.a, g.rol, !!g.desde]), [['jefa', 'superadmin', false], ['adan', 'admin', true], ['milo', 'admin', true], ['mara', 'moderador', true]])
})

test('solo se le da un rol a quien ha entrado con X y tiene guardada su cuenta', async () => {
  const jefa = await dentro('jefa'); await L.apunta('carla'); await L.entra('dani', null, clave('dani')) // carla no ha entrado, y de dani no se sabe la cuenta
  for (const n of [2, 3]) assert.match((await jefa('PUT', 'administracion/equipo', { n, rol: 'admin' })).dice, /entrar con X/)
  await assert.rejects(sql`update republica.personas set rol = 'admin' where numero = 3`, e => e.code === '23514', 'tampoco lo deja la base'); await assert.rejects(sql`update republica.personas set rol = 'admin' where numero = 1`, e => e.code === '23514'); await assert.rejects(sql`update republica.personas set cuenta = '9', rol = 'jefe' where numero = 3`, e => e.code === '23514')
})

test('sin su cuenta guardada, el número 1 no manda, pero nadie manda sobre él', async () => {
  const jefa = await dentro('jefa', null), ana = await dentro('ana'), id = await idea(jefa); assert.equal((await jefa('GET', 'administracion/equipo')).c, 404); await sql`update republica.personas set rol = 'moderador' where id = 'ana'`
  assert.equal((await ana('DELETE', 'ideas', { id })).c, 404); await dentro('jefa', '1', clave('jefa')); assert.equal((await jefa('GET', 'administracion/equipo')).c, 200, 'al volver a entrar con X')
})

test('buscar a quién dárselo: solo el superadmin, por la arroba o por el número', async () => {
  const q = await equipo(); await L.apunta('a_na'); const halla = async t => (await q.jefa('GET', `administracion/equipo?busca=${encodeURIComponent(t)}`)).gente.map(g => g.a)
  assert.deepEqual(await halla('@Ana'), ['ana']); assert.deepEqual(await halla('6'), ['ana']); assert.deepEqual(await halla('a_'), ['a_na'], 'la raya baja es una letra más'); assert.deepEqual(await halla('%'), []); assert.deepEqual(await halla(''), []); assert.deepEqual((await halla('ada')), ['ada', 'adan'])
  const [g] = (await q.jefa('GET', 'administracion/equipo?busca=a_na')).gente; assert.equal(g.cuenta, false); assert.equal('gente' in await q.ada('GET', 'administracion/equipo?busca=ana'), false)
})

test('retirar: solo lo de quien está por debajo, y queda apuntado', async () => {
  const q = await equipo(), de = {}; for (const a of Object.keys(q)) de[a] = await idea(q[a]); await q.berto('PUT', 'ideas', { id: de.ana, firma: true })
  const ve = async quien => (await q[quien]('GET', 'ideas?mias')).ideas.filter(i => i.modera).map(i => i.a).sort(); assert.deepEqual([await ve('ana'), await ve('mara'), await ve('ada'), await ve('jefa')], [[], ['ana', 'berto'], ['ana', 'berto', 'mara', 'milo'], ['ada', 'adan', 'ana', 'berto', 'mara', 'milo']])
  for (const [quien, a] of [['ana', 'berto'], ['mara', 'milo'], ['mara', 'ada'], ['mara', 'jefa'], ['ada', 'adan'], ['ada', 'jefa']]) assert.equal((await q[quien]('DELETE', 'ideas', { id: de[a] })).c, 404, `${quien} no retira lo de ${a}`)
  const antes = (await hechos(q.jefa)).length; assert.equal((await q.berto('DELETE', 'ideas', { id: de.berto })).c, 200); assert.equal((await hechos(q.jefa)).length, antes, 'retirar lo propio no se apunta')
  assert.equal((await q.mara('DELETE', 'ideas', { id: de.ana })).c, 200); assert.equal((await q.mara('DELETE', 'ideas', { id: de.ana })).c, 404); assert.equal((await q.ada('DELETE', 'ideas', { id: de.mara })).c, 200); assert.equal((await q.jefa('DELETE', 'ideas', { id: de.ada })).c, 200)
  const l = await hechos(q.jefa, '?tipo=retiradas'); assert.deepEqual(l.map(h => [h.quien.a, h.rol, h.que, h.sobre.a, h.texto, h.detalle]), [['jefa', 'superadmin', 'retira-idea', 'ada', TEXTO, { firmas: 0 }], ['ada', 'admin', 'retira-idea', 'mara', TEXTO, { firmas: 0 }], ['mara', 'moderador', 'retira-idea', 'ana', TEXTO, { firmas: 1 }]])
})

test('con un concurso cerrado, solo el superadmin retira una candidatura, y los votos siguen siendo secretos', async t => {
  const { CONCURSOS: [moneda] } = await import('../src/lib/comun/concursos.js'), { hasta } = moneda; t.after(() => { moneda.hasta = hasta }); moneda.hasta = new Date(Date.now() + 864e5).toISOString()
  const q = await equipo(), presenta = async (a, texto) => (await q[a]('POST', 'concursos', { concurso: 'moneda', texto, porque: 'Porque sí.' })).id, duro = await presenta('ana', 'El duro'), token = await presenta('berto', 'El token'); for (const a of ['milo', 'adan']) await q[a]('PUT', 'concursos', { id: duro, voto: true })
  assert.equal((await q.mara('DELETE', 'concursos', { id: token })).c, 200); moneda.hasta = new Date(Date.now() - 1000).toISOString()
  const ve = async quien => !!(await q[quien]('GET', 'concursos?mias')).concursos[0].candidaturas[0].modera; assert.deepEqual([await ve('mara'), await ve('ada'), await ve('jefa')], [false, false, true])
  for (const a of ['mara', 'ada', 'ana']) assert.match((await q[a]('DELETE', 'concursos', { id: duro })).dice, /cerrado/); assert.equal((await q.jefa('DELETE', 'concursos', { id: duro })).c, 200)
  const l = await hechos(q.jefa, '?tipo=retiradas'); assert.deepEqual(l.map(h => [h.que, h.sobre.a, h.texto, h.detalle]), [['retira-candidatura', 'ana', 'El duro\nPorque sí.', { concurso: 'moneda', votos: 2 }], ['retira-candidatura', 'berto', 'El token\nPorque sí.', { concurso: 'moneda', votos: 0 }]]); assert.doesNotMatch(JSON.stringify(l), /milo|adan/, 'quién la votó no sale')
})

test('todo el equipo ve las candidaturas y las ideas, con lo que puede retirar cada cual y sin quién ha votado', async t => {
  const { CONCURSOS: [moneda] } = await import('../src/lib/comun/concursos.js'), { hasta } = moneda; t.after(() => { moneda.hasta = hasta }); moneda.hasta = new Date(Date.now() + 864e5).toISOString()
  const q = await equipo(), de = {}; for (const [a, texto] of [['ana', 'El duro'], ['mara', 'El token'], ['ada', 'La perra']]) { de[a] = (await q[a]('POST', 'concursos', { concurso: 'moneda', texto, porque: 'Porque sí.' })).id; await idea(q[a]) } for (const a of ['milo', 'adan']) await q[a]('PUT', 'concursos', { id: de.ana, voto: true })
  const candidaturas = async quien => { const r = await q[quien]('GET', 'administracion/concursos'); assert.equal(r.c, 200); return r.concursos.find(c => c.id === 'moneda').candidaturas }, ideas = async quien => (await q[quien]('GET', 'administracion/ideas')).ideas
  for (const [quien, puede] of [['milo', ['ana']], ['adan', ['ana', 'mara']], ['jefa', ['ada', 'ana', 'mara']]]) for (const ve of [candidaturas, ideas]) { const l = await ve(quien); assert.deepEqual(l.map(x => x.a).sort(), ['ada', 'ana', 'mara']); assert.deepEqual(l.filter(x => x.modera).map(x => x.a).sort(), puede, quien) }
  const [x] = await candidaturas('jefa'); assert.deepEqual([x.a, x.texto, x.porque, x.votos], ['ana', 'El duro', 'Porque sí.', 2]); assert.doesNotMatch(JSON.stringify(await candidaturas('jefa')), /milo|adan/, 'quién la ha votado no sale')
})

test('quien se queda con la arroba de un admin no se queda con su rol', async () => {
  const q = await equipo(); assert.deepEqual(await L.entra('ada', null, clave('x'), '99'), { igual: true, ajena: true }, 'mientras sea la suya aquí, no entra')
  const sigue = await dentro('ada_2', cuenta('ada'), clave('ada')); assert.equal((await sigue('GET', 'administracion/registro')).c, 200, 'al cambiar de arroba conserva el rol'); assert.equal((await q.ada('GET', 'administracion/registro')).c, 404, 'y con la de antes no se entra')
  const otra = await dentro('ada', '99', clave('x')); assert.equal((await otra('GET', 'administracion/registro')).c, 404); assert.deepEqual((await L.todas()).filter(g => /^ada/.test(g.a) && g.a !== 'adan').map(g => [g.a, g.r]), [['ada_2', 'admin'], ['ada', undefined]])
})

test('quien se va pierde el rol, y al volver es otra persona', async () => {
  const q = await equipo(); assert.equal((await L.quita('ada', clave('ada'))).quitada, true); const otra = await dentro('ada'); assert.equal((await otra('GET', 'administracion/equipo')).c, 404); assert.equal((await q.jefa('GET', 'administracion/equipo')).equipo.some(g => g.a === 'ada'), false)
  assert.equal((await q.jefa('DELETE', 'lista', { arroba: 'jefa' })).quitada, false, 'el superadmin no se quita desde la web'); assert.equal((await q.jefa('GET', 'administracion/equipo')).c, 200); assert.equal((await L.quita('jefa', null)).quitada, true, 'desde el ordenador, sí')
})

test('cada moderador ve en el registro lo suyo, y de quien se va solo queda el número', async () => {
  const q = await equipo(), una = await idea(q.ana, 'La idea de la persona que se va'), otra = await idea(q.berto); await q.mara('DELETE', 'ideas', { id: una }); await q.milo('DELETE', 'ideas', { id: otra })
  assert.deepEqual((await hechos(q.mara)).map(h => h.sobre.a), ['ana']); assert.deepEqual(await hechos(q.mara, '?busca=milo'), []); assert.equal((await hechos(q.ada)).length, 6); assert.deepEqual((await hechos(q.ada, '?busca=an')).map(h => h.sobre.a), ['ana', 'adan'], 'busca por un trozo de la arroba')
  await L.quita('ana', clave('ana')); assert.doesNotMatch(await todo(), /"ana"|persona que se va/); const [h] = await hechos(q.mara); assert.deepEqual([h.sobre, h.texto], [{ n: 6 }, undefined]); assert.equal((await hechos(q.ada, '?busca=6')).length, 1, 'se encuentra por su número')
  await L.quita('mara', clave('mara')); const [suyo] = await hechos(q.ada, '?busca=6'); assert.deepEqual([suyo.quien, suyo.rol], [{ n: 4 }, 'moderador'], 'y de quien lo hizo, igual')
})

test('el registro no se cambia ni se borra, y se lee por partes sin repetir ni saltarse nada', async () => {
  const q = await equipo(); for (const f of [() => sql`update republica.registro set quien = 1`, () => sql`delete from republica.registro`]) await assert.rejects(f, /no se cambia ni se borra/)
  await sql.unsafe(`insert into republica.registro (id, cuando, quien, rol, que, sobre) select lpad(to_hex(n), 12, '0'), now() + (n / 10) * interval '1 minute', 1, 'superadmin', 'da-rol', 6 from generate_series(1, 116) n`)
  const ids = []; for (let mas = true, antes = ''; mas;) { const r = await q.jefa('GET', `administracion/registro${antes && `?antes=${antes}`}`); ids.push(...r.hechos.map(h => h.id)); mas = r.mas; antes = ids.at(-1); assert.ok(r.hechos.length <= 50) }
  assert.deepEqual([ids.length, new Set(ids).size], [120, 120]); assert.deepEqual(await hechos(q.jefa, '?antes=nada'), [], 'con un id que no está, nada')
})

test('si no se puede apuntar, no se hace', async () => {
  const q = await equipo(), id = await idea(q.ana); await sql`alter table republica.registro rename to otra`; try { assert.equal((await q.mara('DELETE', 'ideas', { id })).c, 500); assert.equal((await q.jefa('PUT', 'administracion/equipo', { n: 6, rol: 'admin' })).c, 500) } finally { await sql`alter table republica.otra rename to registro` }
  assert.equal((await q.ana('GET', 'ideas?mias')).ideas.length, 1); assert.equal((await L.todas())[5].r, undefined)
})

test('las copias llevan los roles y el registro, y restaurar no borra lo apuntado después', async () => {
  const q = await equipo(), una = await idea(q.ana), otra = await idea(q.berto); await q.mara('DELETE', 'ideas', { id: una }); const { nombre } = await C.guarda(), buena = await C.vuelca()
  await q.mara('DELETE', 'ideas', { id: otra }); await L.quita('ana', null); await q.jefa('PUT', 'administracion/equipo', { n: 4, rol: null }); assert.ok(C.compara(buena, await C.vuelca(), { conserva: true }).includes('@mara: cambia el rol.')); const antes = (await hechos(q.jefa)).length
  await C.abre(false); await C.restaura(nombre); await C.abre(true); assert.deepEqual(C.compara(buena, await C.vuelca(), { conserva: true }), []); const l = await hechos(q.jefa); assert.equal(l.length, antes); assert.deepEqual(l.filter(h => h.texto).map(h => h.sobre.a), ['berto', 'ana'], 'con lo que decía cada cosa'); assert.equal((await L.todas())[3].r, 'moderador')
  const { registro, ...vieja } = JSON.parse(almacen.lee(nombre)); for (const g of vieja.gente) delete g.r; await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.abre(false); await C.restaura('copias/vieja.json'); await C.abre(true); assert.equal((await hechos(q.jefa)).length, antes, 'una de antes de que lo hubiera no se lo lleva por delante')
  assert.ok(C.compara({ ...buena, registro: [...registro, { ...registro[0], id: 'ffffffffffff' }] }, await C.vuelca(), { conserva: true }).includes('Faltan cosas en el registro.'))
})

test('la cookie del panel la lleva solo el equipo, y solo vale para lo que vale la sesión', async () => {
  const q = await equipo(), puestas = async quien => (await quien('GET', 'lista')).galletas.map(g => /^(\w+)=.*Path=([^;]+)/.exec(g).slice(1).join(' ')); assert.deepEqual(await puestas(q.ana), ['sesion /api']); assert.deepEqual(await puestas(q.mara), ['sesion /api', 'panel /administracion'])
  const { galletas: [, g] } = await q.mara('GET', 'lista'); assert.match(g, /HttpOnly; SameSite=Lax; Secure/); const entra = cookie => E.quien(panel(new Request(WEB, { headers: { cookie } }))); assert.deepEqual([(await entra(g.split(';')[0])).a, (await entra(g.split(';')[0])).rol], ['mara', 'moderador'])
  assert.equal((await q.mara('GET', 'lista')).rol, 'moderador'); assert.equal((await q.ana('GET', 'lista')).rol, null)
  for (const cookie of ['', 'panel=', `panel=ana.${clave('ana')}`, `panel=mara.${clave('otra')}`]) assert.equal(await entra(cookie), null, cookie)
  assert.deepEqual((await q.mara('DELETE', 'lista', { arroba: 'mara', sal: true })).galletas.map(g => /^(\w+)=\.?;.*Max-Age=0/.exec(g)?.[1]), ['sesion', 'panel']); assert.equal(await entra(g.split(';')[0]), null, 'al cerrar la sesión deja de valer')
})
