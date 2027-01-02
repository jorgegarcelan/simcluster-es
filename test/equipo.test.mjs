// Quién lleva la web: qué puede cada rol, qué se le niega a quien no lo tiene y qué queda apuntado
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { sql, todo, vacia } from './base.mjs'
import * as almacen from '../desarrollo/almacen.mjs'
import { pega } from '../desarrollo/pega.mjs'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/copia.js'), E = await import('../src/lib/servidor/equipo.js'), { DA, manda, puede, QUITAR_AL_DIA, ROLES, secciones } = await import('../src/lib/comun/equipo.js'), { panel } = await import('../src/lib/servidor/galletas.js')
const RUTAS = Object.fromEntries(await Promise.all(['administracion/equipo', 'administracion/personas', 'administracion/registro', 'administracion/concursos', 'administracion/ideas', 'administracion/inicio', 'administracion/pendiente', 'administracion/estado', 'administracion/citaciones', 'administracion/postales', 'ideas', 'concursos', 'lista'].map(async r => [r, await import(`../src/app/api/${r}/route.js`)]))), WEB = 'https://ejemplo.test', TEXTO = 'Que los ministerios publiquen un changelog.'
console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex')
const pide = async (cookie, metodo, ruta, datos, mas = {}) => {
  const r = await RUTAS[ruta.split('?')[0]][metodo](new Request(`${WEB}/api/${ruta}`, { method: metodo, headers: { host: 'ejemplo.test', ...(cookie && { cookie }), ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })), t = await r.text()
  if (metodo !== 'GET') await new Promise(s => setTimeout(s, 2)) // la base de pega cuenta en milisegundos, y dos cosas del registro en el mismo saldrían en cualquier orden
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
  const pueden = que => [undefined, null, 'otro', ...Object.keys(ROLES)].filter(r => puede(r, que)); assert.deepEqual(['entrar', 'retirar', 'cambiar', 'quitar', 'quitarSinTope', 'retirarCerrado', 'concursos', 'recuperar', 'roles', 'registro', 'estado'].map(q => pueden(q).length), [3, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1])
  for (const r of [undefined, ...Object.keys(ROLES)]) assert.equal(manda(r, r), false, 'nadie manda sobre su igual, y menos sobre sí'); assert.equal(manda('moderador', 'admin'), false); assert.equal(manda('admin', 'superadmin'), false); assert.equal(manda('moderador', undefined), true)
})

test('a quien no tiene rol le contestan como si no existiera, también con una sesión de pega o desde otra web', async () => {
  const q = await equipo(), antes = await todo(), { clave: aMano } = await L.apunta('carla'); await L.quita('carla', null)
  for (const cookie of [null, `sesion=ana.${clave('ana')}`, `sesion=ada.${clave('otra')}`, `sesion=nadie.${clave('nadie')}`, `sesion=carla.${aMano}`]) for (const [metodo, ruta, datos] of [['GET', 'administracion/equipo'], ['GET', 'administracion/equipo?busca=a'], ['GET', 'administracion/registro'], ['GET', 'administracion/concursos'], ['GET', 'administracion/ideas'], ['GET', 'administracion/personas'], ['GET', 'administracion/personas?n=1'], ['GET', 'administracion/personas?vetos'], ['GET', 'administracion/inicio'], ['GET', 'administracion/pendiente'], ['GET', 'administracion/citaciones'], ['GET', 'administracion/postales'], ['GET', 'administracion/estado'], ['GET', 'administracion/estado?servicios'], ['PUT', 'administracion/estado', { parados: true }], ['POST', 'administracion/estado', { copia: true }], ['PUT', 'administracion/concursos', { id: 'moneda', cierra: true }], ['PUT', 'administracion/ideas', { retirada: 'aaaaaaaaaaaa' }],
    ['PUT', 'administracion/equipo', { n: await numero('ana'), rol: 'admin' }], ['PUT', 'administracion/personas', { n: await numero('berto'), mapa: false }], ['PUT', 'administracion/personas', { n: 9, veto: false }], ['DELETE', 'administracion/personas', { n: await numero('berto'), veta: true }]])
    for (const mas of [{}, { origin: 'http://malo' }]) { const r = await pide(cookie, metodo, ruta, datos, mas); assert.deepEqual([r.c, r.vacia], [404, true], `${metodo} ${ruta} ${cookie}`) }
  assert.deepEqual((await L.todas()).map(g => g.r ?? null), [null, 'admin', 'admin', 'moderador', 'moderador', null, null]); assert.equal(JSON.parse(antes).length, JSON.parse(await todo()).length)
  assert.equal((await q.jefa('PUT', 'administracion/equipo', { n: 6, rol: 'admin' }, { origin: 'http://malo' })).c, 403, 'ni el superadmin desde otra web'); assert.deepEqual(Object.keys(RUTAS['administracion/registro']), ['GET'], 'el registro solo se mira')
})

test('los roles los da y los quita solo el superadmin, y nunca a sí mismo', async () => {
  const q = await equipo(), da = async (quien, a, rol) => (await q[quien]('PUT', 'administracion/equipo', { n: await numero(a), rol })).c
  for (const quien of ['ada', 'mara']) for (const [a, rol] of [['ana', 'moderador'], [quien, 'admin'], ['adan', null], ['milo', null], ['jefa', null]]) assert.equal(await da(quien, a, rol), 403, `${quien} a ${a}`)
  assert.equal(await da('jefa', 'jefa', 'admin'), 403); assert.equal(await da('jefa', 'jefa', null), 403); assert.deepEqual((await L.todas()).map(g => g.r ?? null), [null, 'admin', 'admin', 'moderador', 'moderador', null, null])
  for (const [datos, c] of [[{ n: 6, rol: 'superadmin' }, 400], [{ n: 6 }, 400], [{ n: 6, rol: ['admin'] }, 400], [{ n: 99, rol: 'admin' }, 404], [{ n: '6', rol: 'admin' }, 404], [{ n: 2 ** 40, rol: 'admin' }, 404], [{ rol: 'admin', arroba: 'ana' }, 404]]) assert.equal((await q.jefa('PUT', 'administracion/equipo', datos)).c, c, JSON.stringify(datos))
  assert.equal(await da('jefa', 'milo', 'admin'), 200); assert.equal(await da('jefa', 'ada', null), 200); assert.equal((await q.ada('GET', 'administracion/equipo')).c, 404, 'lo pierde en el momento'); assert.equal((await q.milo('PUT', 'administracion/personas', { n: 6, mapa: false })).c, 200, 'y quien sube, lo tiene')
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
  const l = await hechos(q.jefa, '?tipo=retiradas'); assert.deepEqual(l.map(h => [h.quien.a, h.rol, h.que, h.sobre.a, h.texto, h.detalle.firmas, h.detalle.idea]), [['jefa', 'superadmin', 'retira-idea', 'ada', TEXTO, 0, de.ada], ['ada', 'admin', 'retira-idea', 'mara', TEXTO, 0, de.mara], ['mara', 'moderador', 'retira-idea', 'ana', TEXTO, 1, de.ana]]); assert.ok(l.every(h => Object.keys(h.detalle).sort().join() === 'cuando,firmas,idea'), 'y nada de quién la había firmado')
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
  const sigue = await dentro('ada_2', cuenta('ada'), clave('ada')); assert.equal((await sigue('GET', 'administracion/equipo')).c, 200, 'al cambiar de arroba conserva el rol'); assert.equal((await q.ada('GET', 'administracion/equipo')).c, 404, 'y con la de antes no se entra')
  const otra = await dentro('ada', '99', clave('x')); assert.equal((await otra('GET', 'administracion/equipo')).c, 404); assert.deepEqual((await L.todas()).filter(g => /^ada/.test(g.a) && g.a !== 'adan').map(g => [g.a, g.r]), [['ada_2', 'admin'], ['ada', undefined]])
})

test('quien se va pierde el rol, y al volver es otra persona', async () => {
  const q = await equipo(); assert.equal((await L.quita('ada', clave('ada'))).quitada, true); const otra = await dentro('ada'); assert.equal((await otra('GET', 'administracion/equipo')).c, 404); assert.equal((await q.jefa('GET', 'administracion/equipo')).equipo.some(g => g.a === 'ada'), false)
  assert.equal((await q.jefa('DELETE', 'lista', { arroba: 'jefa' })).quitada, false, 'el superadmin no se quita desde la web'); assert.equal((await q.jefa('GET', 'administracion/equipo')).c, 200); assert.equal((await L.quita('jefa', null)).quitada, true, 'desde el ordenador, sí')
})

test('el registro solo lo ve el superadmin, y de quien se va solo queda el número', async () => {
  const q = await equipo(), una = await idea(q.ana, 'La idea de la persona que se va'), otra = await idea(q.berto); await q.mara('DELETE', 'ideas', { id: una }); await q.milo('DELETE', 'ideas', { id: otra })
  for (const a of ['mara', 'ada']) for (const de of ['', '?busca=mara', '?sobre=6']) { const r = await q[a]('GET', `administracion/registro${de}`); assert.deepEqual([r.c, r.hechos], [403, undefined], `${a} ${de}`) }
  assert.equal((await hechos(q.jefa)).length, 6); assert.deepEqual((await hechos(q.jefa, '?busca=an')).map(h => h.sobre.a), ['ana', 'adan'], 'busca por un trozo de la arroba')
  await L.quita('ana', clave('ana')); assert.doesNotMatch(await todo(), /"ana"|persona que se va/); const [h] = await hechos(q.jefa, '?busca=mara'); assert.deepEqual([h.sobre, h.texto], [{ n: 6 }, undefined]); assert.equal((await hechos(q.jefa, '?busca=6')).length, 1, 'se encuentra por su número')
  await L.quita('mara', clave('mara')); const [suyo] = await hechos(q.jefa, '?busca=6'); assert.deepEqual([suyo.quien, suyo.rol], [{ n: 4 }, 'moderador'], 'y de quien lo hizo, igual')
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

// ---------- Las personas
const PERSONAS = 'administracion/personas', cargo = (n, cargo = 'Notaria de Cafés', porque = 'Por tomar cinco al día') => ({ n, cargo, porque })
const quienes = async quien => (await quien('GET', PERSONAS)).personas, ficha = async (quien, a) => quien('GET', `${PERSONAS}?n=${await numero(a)}`)

test('todo el equipo ve a las personas y su ficha, sin su cuenta de X, sin claves y sin a quién han votado', async t => {
  const { CONCURSOS: [moneda] } = await import('../src/lib/comun/concursos.js'), { hasta } = moneda; t.after(() => { moneda.hasta = hasta }); moneda.hasta = new Date(Date.now() + 864e5).toISOString()
  const q = await equipo(); await L.situa('ana', null, '28'); await L.pon('ana', ['Notaria de Cafés', 'Por tomar cinco']); await L.muestra('ana', null, false); await L.apunta('carla'); await idea(q.ana); await idea(q.berto)
  const { id: duro } = await q.ana('POST', 'concursos', { concurso: 'moneda', texto: 'El duro', porque: 'Porque sí.' }), { id: token } = await q.berto('POST', 'concursos', { concurso: 'moneda', texto: 'El token' }); await q.ana('PUT', 'concursos', { id: token, voto: true }); await q.berto('PUT', 'concursos', { id: duro, voto: true })
  for (const [quien, toca] of [['mara', false], ['ada', true], ['jefa', true]]) {
    const l = await quienes(q[quien]); assert.deepEqual(l.map(g => g.a), ['carla', 'berto', 'ana', 'milo', 'mara', 'adan', 'ada', 'jefa'], 'primero quien acaba de llegar'); assert.deepEqual([l[0].j, l[0].cuenta, l[1].j, l[7].rol], [false, false, true, 'superadmin'])
    const r = await ficha(q[quien], 'ana'), { persona: g } = r; assert.deepEqual([g.a, g.n, g.k, g.porque, g.p, g.m, g.j, g.sesiones, g.rol], ['ana', 6, 'Notaria de Cafés', 'Por tomar cinco', '28', false, true, 1, null]); assert.deepEqual([r.ideas.map(i => i.a), r.candidaturas.map(c => [c.texto, c.concurso, c.votos, c.abierto])], [['ana'], [['El duro', 'moneda', 1, true]]])
    assert.equal(g.toca, true, 'mandar, manda; que pueda, lo dice el rol'); assert.equal(puede(g.toca && l.find(x => x.a === quien).rol, 'cambiar'), toca)
    const dicho = JSON.stringify([l, r]); for (const a of ['ana', 'berto']) assert.ok(!dicho.includes(cuenta(a)) && !dicho.includes(clave(a)), 'ni su cuenta ni su clave'); assert.doesNotMatch(dicho, new RegExp((await L.todas()).map(g => g.c).join('|'))); assert.doesNotMatch(JSON.stringify(r), /berto|"votada":true/, 'ni a quién ha votado ni quién la ha votado')
  }
  for (const n of ['99', '', 'ana', '-1', '1e9', '99999999999']) assert.deepEqual((await q.jefa('GET', `${PERSONAS}?n=${n}`)).persona, null, n); assert.equal((await ficha(q.ada, 'adan')).persona.toca, false); assert.equal((await ficha(q.jefa, 'jefa')).persona.toca, false)
})

// Un tuit de pega de esa persona. Lo que va detrás de «dice», separado por comas, es de lo que salen los cargos
const tuits = [], tuit = (a, texto) => `https://x.com/${a}/status/${10000 + tuits.push([a, texto])}`
pega.tuit = id => tuits[id - 10001]; pega.cargos = e => { const [, l] = /dice (.+)/.exec(e.tuits[0].texto) ?? []; return l && l.split(', ').map((c, i) => ({ puesto: e.puestos_libres[i], destino: `de ${c}`, porque: 'Por contarlo en un tuit', tuit: 1 })) }
const propuestas = (...l) => l.map(c => [`Notario/a de ${c}`, `Por ${c.toLowerCase()}`])

test('cambiar algo de otra persona: desde admin, solo a quien está por debajo, y queda apuntado', async () => {
  const q = await equipo(), n = {}; for (const a of Object.keys(q)) n[a] = await numero(a); for (const [a, c] of [['ana', 'Cafés'], ['jefa', 'Sillas'], ['adan', 'Cables'], ['ada', 'Teclados'], ['milo', 'Hilos']]) await L.nombra(a, propuestas(c, `${c} Nuevos`), clave(a)); await L.situa('ana', null, '28'); const antes = JSON.stringify(await L.todas())
  const NUEVO = { ana: 'Cafés', jefa: 'Sillas', adan: 'Cables', ada: 'Teclados', milo: 'Hilos' }, TODO = (n, a = 'ana') => [{ n, propuesta: `Notario/a de ${NUEVO[a]} Nuevos` }, { n, provincia: '08' }, { n, mapa: false }, { n, sesiones: false }], cambia = async (quien, d) => (await q[quien]('PUT', PERSONAS, d)).c
  for (const [quien, a] of [['mara', 'ana'], ['mara', 'milo'], ['ada', 'adan'], ['ada', 'ada'], ['ada', 'jefa'], ['jefa', 'jefa']]) for (const d of [...TODO(n[a], a), { n: n[a], enlace: tuit(a, 'hoy dice Otra Cosa') }, cargo(n[a])]) assert.equal(await cambia(quien, d), 403, `${quien} a ${a}: ${Object.keys(d)[1]}`); assert.equal(JSON.stringify(await L.todas()), antes); assert.equal(pega.veces.cargo, 0, 'a quien no puede no se le gasta nada')
  for (const d of TODO(99)) assert.equal(await cambia('jefa', d), 404); for (const d of [{ n: 6 }, { n: 6, mapa: true }, { n: 6, provincia: '99' }, { n: 6, provincia: null }, { n: 6, propuesta: 'Notario/a de Lo Que Sea' }, { n: 6, propuesta: null }]) assert.equal(await cambia('jefa', d), 400, JSON.stringify(d)); assert.equal(JSON.stringify(await L.todas()), antes)
  for (const d of TODO(n.ana)) assert.equal(await cambia('ada', d), 200); const g = (await L.todas())[5]; assert.deepEqual([g.k, g.o, g.v, g.p, g.x, g.s ?? []], [['Notario/a de Cafés Nuevos', 'Por cafés nuevos'], [], undefined, '08', 1, []], 'el que llevaba se borra, y no le gasta un cambio'); assert.equal((await q.ana('GET', 'lista')).c, 404, 'se le ha cerrado la sesión')
  for (const d of TODO(n.ana)) assert.equal(await cambia('ada', d), 200, 'otra vez lo mismo no es un fallo'); const l = await hechos(q.jefa, '?tipo=personas'); assert.deepEqual(l.map(h => [h.quien.a, h.que, h.sobre.a, h.detalle, h.texto]), [['ada', 'cierra-sesiones', 'ana', { sesiones: 1 }, undefined], ['ada', 'saca-mapa', 'ana', {}, undefined], ['ada', 'cambia-provincia', 'ana', {}, 'Antes: Madrid\nAhora: Barcelona'], ['ada', 'cambia-cargo', 'ana', {}, 'Antes: Notario/a de Cafés\nAhora: Notario/a de Cafés Nuevos']], 'y no se apunta dos veces')
  assert.equal((await hechos(q.jefa, `?sobre=${n.ana}`)).length, 4); assert.deepEqual(await hechos(q.jefa, `?sobre=${n.berto}`), []); assert.deepEqual(await hechos(q.jefa, '?sobre=nadie'), [])
  // El país de quien vive fuera va con la provincia
  for (const pais of ['ES', 'pt', ['PT']]) assert.match((await q.ada('PUT', PERSONAS, { n: n.ana, provincia: '00', pais })).dice, /país/); assert.equal(await cambia('ada', { n: n.ana, provincia: '28', pais: 'PT' }), 400); assert.equal(await cambia('mara', { n: n.ana, provincia: '00', pais: 'PT' }), 403)
  for (const pais of ['PT', 'PT', 'MX', '']) assert.equal(await cambia('ada', { n: n.ana, provincia: '00', pais }), 200, pais); assert.deepEqual((await hechos(q.jefa, '?tipo=personas')).slice(0, 3).map(h => h.texto), ['Antes: Fuera de España, en México\nAhora: Vivo fuera de España', 'Antes: Fuera de España, en Portugal\nAhora: Fuera de España, en México', 'Antes: Barcelona\nAhora: Fuera de España, en Portugal'])
  await cambia('ada', { n: n.ana, provincia: '00', pais: 'PT' }); assert.equal((await q.mara('GET', `${PERSONAS}?n=${n.ana}`)).persona.e, 'PT')
  await L.quita('ana', null); assert.doesNotMatch(await todo(), /Barcelona|Portugal|México|PT|Cafés/, 'al irse, no queda dónde vivía ni qué cargo llevaba')
})

test('el cargo que cambia el equipo sale de un tuit de esa persona', async () => {
  const q = await equipo(), n = await numero('ana'), cambia = enlace => q.ada('PUT', PERSONAS, { n, enlace }), de = t => t.split(' de ').pop(), suyo = async () => { const { k, o = [] } = (await L.todas())[5]; return k ? [k, ...o].map(([c]) => de(c)) : [] }; await L.nombra('berto', propuestas('Sillas'), clave('berto')); pega.veces.cargo = 0
  for (const [enlace, dice] of [[tuit('berto', 'hoy dice Cosas'), /@berto, no de @ana/], [tuit('ana', '🚀'), /no hay texto/], [tuit('ana', 'Ya tengo mi DNIA de la República del Simcluster'), /el del DNIA/], ['nada', /Pega el enlace/], [null, /Pega el enlace/]]) { const r = await cambia(enlace); assert.equal(r.c, 400); assert.match(r.dice, dice) } assert.equal(pega.veces.cargo, 0, 'nada de esto cuesta dinero')
  for (const t of ['no sale nada', 'hoy dice Sillas']) assert.match((await cambia(tuit('ana', t))).dice, /ningún cargo que esté libre/); assert.deepEqual(await suyo(), [], 'si el modelo falla o es de otra persona, no se inventa uno')
  assert.equal((await cambia(tuit('ana', 'hoy dice Cafés, Sillas, Bicis'))).c, 200); assert.deepEqual(await suyo(), ['Cafés', 'Bicis']); assert.equal((await ficha(q.ada, 'ana')).persona.otras.length, 1); assert.equal('otras' in (await ficha(q.mara, 'ana')).persona, false)
  assert.equal((await cambia(tuit('ana', 'hoy dice Cafés, Gatos'))).c, 200); assert.deepEqual(await suyo(), ['Gatos'], 'el que llevaba no vuelve a salir'); assert.deepEqual((await hechos(q.jefa, '?tipo=personas')).map(h => h.texto.split('\n').map(de)), [['Cafés', 'Gatos'], ['Antes: sin cargo', 'Cafés']]); assert.equal((await q.ana('GET', 'lista')).quedan, 3, 'a ella le siguen quedando sus tres cambios')
})

test('buscar los tuits de quien no tiene cargo: desde admin, las veces que haga falta y con el tope de siempre', async t => {
  t.after(() => { pega.suyos = () => [] }); const suyos = {}; pega.suyos = a => suyos[a] ?? []; Object.assign(pega.veces, { busca: 0, cargo: 0 })
  const q = await equipo(), n = await numero('ana'), busca = (quien, de = n, ip = '1.1.1.1') => q[quien]('PUT', PERSONAS, { n: de, busca: true }, { 'x-real-ip': ip }), suya = async (quien = 'ada', a = 'ana') => (await ficha(q[quien], a)).persona, cargos = async () => (await hechos(q.jefa, '?tipo=personas')).map(h => [h.quien.a, h.que, h.texto])
  for (const [quien, a] of [['mara', 'ana'], ['ada', 'adan'], ['ada', 'ada'], ['jefa', 'jefa']]) assert.equal((await busca(quien, await numero(a))).c, 403); assert.equal((await busca('ada', 99)).c, 404); assert.equal((await q.ada('PUT', PERSONAS, { n, busca: 'sí' })).c, 400); assert.equal(pega.veces.busca, 0, 'a quien no puede no se le gasta nada')
  assert.equal((await suya()).buscados, false); assert.match((await busca('ada')).dice, /No hemos encontrado tuits suyos/); assert.equal((await suya('mara')).buscados, true); assert.equal(pega.veces.cargo, 0, 'sin tuits no se piden cargos'); assert.equal((await q.ana('GET', 'lista')).busca, false, 'y ya no se buscan solos cuando entre')
  await L.nombra('berto', propuestas('Sillas'), clave('berto')); suyos.ana = [tuit('ana', 'hoy dice Sillas'), tuit('berto', 'hoy dice Lo Ajeno')]; assert.match((await busca('ada')).dice, /ningún cargo que esté libre/); assert.deepEqual(await cargos(), [], 'lo que no cambia nada no se apunta')
  suyos.ana = [tuit('ana', 'hoy dice Sillas, Bicis, Gatos')]; assert.equal((await busca('ada')).c, 200); const g = await suya(); assert.deepEqual([g.k, g.otras.map(([k]) => k.split(' de ').pop()), 'buscados' in g], [g.k, ['Gatos'], false]); assert.match(g.k, /de Bicis$/); assert.deepEqual(await cargos(), [['ada', 'cambia-cargo', `Antes: sin cargo\nAhora: ${g.k}`]])
  const van = pega.veces.busca; assert.match((await busca('jefa')).dice, /Ya tiene cargo/); assert.equal(pega.veces.busca, van, 'a quien ya tiene no se le busca')
  const milo = await numero('milo'), l = []; for (let i = 0; i < 11; i++) l.push((await busca('jefa', milo, '2.2.2.2')).c); assert.deepEqual(l, [...Array(10).fill(400), 429]); assert.equal(pega.veces.busca, van + 10)
})

test('de una ficha se pasa a la siguiente de las que salían en la lista', async () => {
  await import('./pinta.mjs'); const { enDireccion, filtra, halla, vecinas } = await import('../src/componentes/administracion/quienes.js'), ns = l => l.map(g => g?.n)
  const l = [{ n: 9, a: 'lola', p: '00', e: 'PT' }, { n: 7, a: 'pepe', k: 'Notario/a de Cafés', p: '28', m: true, j: true }, { n: 4, a: 'iker', p: '28', j: true }, { n: 1, a: 'marta', k: 'Fiscal de Té', m: true, j: true, rol: 'superadmin' }]
  for (const [f, son] of [[{}, [9, 7, 4, 1]], [{ quienes: 'sincargo' }, [9, 4]], [{ quienes: 'sincargo', provincia: '28' }, [4]], [{ quienes: 'sinx' }, [9]], [{ quienes: 'sinsitio' }, [1]], [{ quienes: 'equipo' }, [1]], [{ quienes: 'nada' }, [9, 7, 4, 1]], [{ busca: ' @pepe ' }, [7]], [{ busca: 'cafes' }, [7]], [{ busca: 'portugal' }, [9]], [{ busca: 'madrid' }, [7, 4]], [{ busca: '4' }, [4]]]) assert.deepEqual(ns(filtra(l, f)), son, JSON.stringify(f))
  assert.deepEqual(ns(halla(l, '')), [9, 7, 4, 1]); for (const [n, dos] of [[9, [undefined, 7]], [7, [9, 4]], [1, [4, undefined]]]) assert.deepEqual(ns(vecinas(l, n)), dos); const sin = filtra(l, { quienes: 'sincargo' }); assert.deepEqual(ns(vecinas(sin, 7)), [9, 4], 'la que ya tiene cargo no está, y se sigue por donde se iba')
  assert.equal(enDireccion({ busca: '', quienes: 'sincargo', provincia: '' }), '?quienes=sincargo'); assert.equal(enDireccion({}), '')
})

test('un cargo a mano solo lo escribe el superadmin', async () => {
  const q = await equipo(), n = await numero('ana'), cambia = async (quien, d) => (await q[quien]('PUT', PERSONAS, d)).c; for (const quien of ['ada', 'mara']) assert.equal(await cambia(quien, cargo(n)), 403)
  assert.equal(await cambia('jefa', cargo(99)), 404); for (const d of [cargo(n, 'No'), cargo(n, 'Notaria de Cafés', ''), cargo(n, 'x'.repeat(81)), cargo(n, 'Fiscal de https://malo.es'), cargo(n, 'Fiscal de @berto'), cargo(n, ['Fiscal de Té'])]) assert.equal(await cambia('jefa', d), 400, JSON.stringify(d)); assert.equal((await L.todas())[5].k, undefined)
  for (let i = 0; i < 2; i++) assert.equal(await cambia('jefa', cargo(n)), 200); assert.deepEqual((await L.todas())[5].k, ['Notaria de Cafés', 'Por tomar cinco al día']); assert.deepEqual((await hechos(q.jefa, '?tipo=personas')).map(h => [h.que, h.detalle, h.texto]), [['cambia-cargo', { mano: true }, 'Antes: sin cargo\nAhora: Notaria de Cafés']])
  assert.match((await q.jefa('PUT', PERSONAS, cargo(await numero('berto'), 'Fiscal contra los Cafés'))).dice, /@ana/, 'y tampoco se repite')
})

test('quitar de la lista se lleva todo lo suyo, y un moderador no puede', async () => {
  const q = await equipo(), n = await numero('ana'); await idea(q.ana, 'La idea de la persona que se va'); for (const [quien, a] of [['mara', 'ana'], ['mara', 'ada'], ['ada', 'adan'], ['ada', 'ada'], ['ada', 'jefa'], ['jefa', 'jefa']]) for (const veta of [false, true]) assert.equal((await q[quien]('DELETE', PERSONAS, { n: await numero(a), veta })).c, 403, `${quien} a ${a}`)
  assert.equal((await L.todas()).length, 7); await almacen.put('foto-ana', 'x'); almacen.rompe(true); assert.equal((await q.ada('DELETE', PERSONAS, { n })).c, 500); almacen.rompe(false); assert.equal(await numero('ana'), n, 'si no se puede borrar su foto, no se va'); assert.equal((await hechos(q.jefa, '?tipo=personas')).length, 0)
  assert.equal((await q.ada('DELETE', PERSONAS, { n })).c, 200); assert.equal((await q.ada('DELETE', PERSONAS, { n })).c, 404); assert.equal(almacen.lee('foto-ana'), undefined); assert.equal((await q.ana('GET', 'lista')).c, 404); assert.doesNotMatch(await todo(), new RegExp(`"ana"|persona que se va|${cuenta('ana')}`))
  assert.equal((await q.ada('DELETE', PERSONAS, { n: await numero('mara') })).c, 200, 'un admin quita a quien modera'); assert.deepEqual((await hechos(q.jefa, '?tipo=personas')).map(h => [h.que, h.sobre, h.detalle]), [['quita', { n: 4 }, { ideas: 0, candidaturas: 0, rol: 'moderador' }], ['quita', { n }, { ideas: 1, candidaturas: 0 }]])
  const vuelve = await dentro('ana'); assert.equal((await vuelve('GET', 'lista')).n, 8, 'puede volver, y es otra persona')
})

test('una cuenta vetada no vuelve a entrar, ni con otra arroba, hasta que se levanta', async () => {
  const q = await equipo(), n = await numero('ana'), entra = (a, i = cuenta('ana')) => L.entra(a, null, clave('nueva'), i); assert.equal((await q.ada('DELETE', PERSONAS, { n, veta: true })).c, 200)
  assert.deepEqual([await entra('ana'), await entra('ana_2')], [{ igual: true, vetada: true }, { igual: true, vetada: true }]); await L.apunta('ana_3'); assert.equal((await entra('ana_3')).vetada, true, 'ni aunque la apunte otra persona'); assert.equal((await q.ana('GET', 'lista')).c, 404); assert.equal((await entra('ana', '77')).n, 9, 'quien se quede con su arroba no tiene la culpa')
  assert.equal('vetos' in await q.mara('GET', `${PERSONAS}?vetos`), false, 'quien modera no ve de qué cuenta era'); assert.deepEqual((await q.adan('GET', `${PERSONAS}?vetos`)).vetos.map(v => [v.n, v.cuenta, v.quien.a, v.levanta]), [[n, cuenta('ana'), 'ada', true]])
  assert.equal((await q.mara('PUT', PERSONAS, { n, veto: false })).c, 403); for (const m of [99, '6', null]) assert.equal((await q.ada('PUT', PERSONAS, { n: m, veto: false })).c, 404); assert.equal((await q.adan('PUT', PERSONAS, { n, veto: false })).c, 200); assert.equal((await entra('ana_4')).n, 10); assert.doesNotMatch(JSON.stringify(await hechos(q.jefa)), new RegExp(cuenta('ana')))
  assert.deepEqual((await hechos(q.jefa, '?tipo=personas')).map(h => [h.que, h.sobre.n]), [['levanta-veto', n], ['veta', n]])
})

test('vetar a alguien justo mientras entra, con su arroba o con otra, lo deja fuera igual', async () => {
  const q = await equipo(); for (let i = 0; i < 8; i++) {
    const a = `v${i}`, i2 = cuenta(a); await dentro(a); const n = await numero(a), entra = [a, `${a}_2`, a].map((x, j) => () => L.entra(x, null, clave(x + j), i2)), veta = () => q.jefa('DELETE', PERSONAS, { n, veta: true }), va = [...entra]; va.splice(i % 4, 0, veta); const r = await Promise.all(va.map(f => f()))
    assert.equal(r[i % 4].c, 200); assert.equal((await L.todas()).some(g => g.i === i2), false); assert.equal((await L.entra(a, null, clave(a), i2)).vetada, true)
  }
  assert.equal((await L.todas()).length, 7)
})

test('el veto que pone el superadmin solo lo levanta el superadmin', async () => {
  const q = await equipo(), n = await numero('ana'); await q.jefa('DELETE', PERSONAS, { n, veta: true }); assert.equal((await q.ada('GET', `${PERSONAS}?vetos`)).vetos[0].levanta, false); assert.equal((await q.ada('PUT', PERSONAS, { n, veto: false })).c, 403); assert.equal((await q.jefa('PUT', PERSONAS, { n, veto: false })).c, 200)
})

test('sin saber su cuenta se veta la arroba, y el veto pasa a la primera cuenta que llega con ella', async () => {
  const q = await equipo(), { n } = await L.apunta('Carla'), entra = (a, i) => L.entra(a, null, clave(a + i), i), vetos = async () => (await q.ada('GET', `${PERSONAS}?vetos`)).vetos.map(({ n, a, cuenta }) => ({ n, a, cuenta }))
  assert.equal((await q.ada('DELETE', PERSONAS, { n, veta: true })).c, 200); assert.equal(await numero('Carla'), undefined); assert.deepEqual(await vetos(), [{ n, a: 'carla', cuenta: undefined }])
  assert.deepEqual(await entra('CARLA', '555'), { igual: true, vetada: true }); assert.deepEqual(await vetos(), [{ n, a: undefined, cuenta: '555' }]); assert.doesNotMatch(await todo(), /carla/i, 'la arroba ya no hace falta, y se borra')
  assert.equal((await entra('carla_2', '555')).vetada, true, 'ni cambiando de arroba'); assert.equal((await entra('carla', '556')).n, 9, 'quien coja después su arroba no tiene la culpa')
  assert.equal((await q.ada('PUT', PERSONAS, { n, veto: false })).c, 200); assert.equal((await entra('carla_2', '555')).n, 10)
})

test('el veto de una arroba no le toca a quien ya estaba en la lista con otra', async () => {
  const q = await equipo(), { n } = await L.apunta('carla'); await q.ada('DELETE', PERSONAS, { n, veta: true })
  assert.equal((await L.entra('carla', null, clave('ana'), cuenta('ana'))).n, 6, 'ana ahora se llama carla'); assert.equal((await L.entra('carla', null, clave('otra'), '555')).ajena, true)
  const { nombre } = await C.guarda(); await C.abre(false); assert.equal((await C.restaura(nombre)).personas, 7, 'y la copia se puede restaurar'); await C.abre(true); assert.equal(await numero('carla'), 6); assert.equal((await q.ada('GET', `${PERSONAS}?vetos`)).vetos[0].a, 'carla')
})

test('dos navegadores a la vez con una arroba vetada se quedan los dos fuera', async () => {
  const q = await equipo(); for (let i = 0; i < 6; i++) {
    const a = `v${i}`, { n } = await L.apunta(a), va = [0, 1, 2].map(j => () => L.entra(a, null, clave(a + j), `90${i}`)); va.splice(i % 4, 0, () => q.jefa('DELETE', PERSONAS, { n, veta: true })); const r = await Promise.all(va.map(f => f()))
    assert.equal(r[i % 4].c, 200); assert.equal((await L.todas()).length, 7); assert.equal((await L.entra(`${a}_2`, null, clave(a), `90${i}`)).vetada, true)
  }
})

// Es lo que pasaría al volver a una versión de la web de antes de los vetos, que apunta a la gente sin mirarlos
test('la base tampoco deja pasar a una cuenta vetada, aunque la web no lo mire', async () => {
  const q = await equipo(), { n } = await L.apunta('carla'), apunta = (arroba, n, i) => sql`insert into republica.personas (arroba, numero, clave, sello, cuenta) values (${arroba}, ${n}, ${clave('x')}, 'x', ${i})`; await L.apunta('dora'); for (const m of [6, n]) await q.jefa('DELETE', PERSONAS, { n: m, veta: true })
  for (const [a, i] of [['ana', cuenta('ana')], ['ana_2', cuenta('ana')], ['Carla', '555']]) await assert.rejects(apunta(a, 90, i), /vetada/, `${a}, ${i}`); await assert.rejects(sql`update republica.personas set cuenta = ${cuenta('ana')} where id = 'dora'`, /vetada/)
  await apunta('ana', 90, '77'); await sql`update republica.personas set cuenta = '78' where id = 'dora'`; assert.deepEqual((await L.todas()).slice(-2).map(g => [g.a, g.i]), [['dora', '78'], ['ana', '77']], 'a los demás, sí')
})

test('cada admin quita o veta a diez personas al día como mucho; el superadmin, a las que haga falta', async () => {
  const q = await equipo(), va = []; for (let i = 0; i < 24; i++) { await dentro(`p${i}`); va.push(await numero(`p${i}`)) } const quita = async (quien, veta) => (await q[quien]('DELETE', PERSONAS, { n: va.pop(), veta })).c
  for (let i = 0; i < QUITAR_AL_DIA; i++) assert.equal(await quita('ada', i % 2 === 0), 200); const quedan = (await L.todas()).length; assert.deepEqual([await quita('ada', false), await quita('ada', true)], [429, 429]); assert.equal((await L.todas()).length, quedan)
  assert.equal(await quita('adan', false), 200, 'la cuenta es de cada cual'); for (let i = 0; i < QUITAR_AL_DIA + 1; i++) assert.equal(await quita('jefa', false), 200)
  await sql.unsafe("alter table republica.registro disable trigger user; update republica.registro set cuando = cuando - interval '25 hours'; alter table republica.registro enable trigger user"); await dentro('otra'); assert.equal((await q.ada('DELETE', PERSONAS, { n: await numero('otra') })).c, 200, 'al día siguiente se puede')
})

test('restaurar una copia no devuelve a quien se ha vetado ni quita su veto, y tampoco pone uno que se ha levantado', async () => {
  const q = await equipo(), de = await numero('berto'); await idea(q.ana); const suya = await idea(q.berto); await q.ana('PUT', 'ideas', { id: suya, firma: true }); await q.jefa('DELETE', PERSONAS, { n: await numero('milo'), veta: true }); const { nombre } = await C.guarda(), restaura = async () => { await C.abre(false); const r = await C.restaura(nombre); await C.abre(true); return r.personas }
  const vetados = async () => (await sql`select numero as n from republica.vetos order by numero`).map(v => v.n); await q.jefa('DELETE', PERSONAS, { n: 6, veta: true }); assert.deepEqual(await vetados(), [5, 6]); assert.equal(await restaura(), 5); assert.deepEqual(await vetados(), [5, 6]); assert.equal(await numero('ana'), undefined)
  const { ideas } = await q.jefa('GET', 'administracion/ideas'); assert.deepEqual(ideas.map(i => [i.n, i.firmas]), [[de, 0]], 'ni con sus ideas ni con sus firmas'); assert.equal((await L.entra('ana', null, clave('ana'), cuenta('ana'))).vetada, true)
  await q.jefa('PUT', PERSONAS, { n: 5, veto: false }); assert.ok(C.compara(JSON.parse(almacen.lee(nombre)), await C.vuelca(), { conserva: true }).includes('Falta el veto del número 5.')); await restaura(); assert.deepEqual(await vetados(), [6]); await q.jefa('PUT', PERSONAS, { n: 6, veto: false }); assert.equal(await restaura(), 6); assert.equal(await numero('ana'), 6)
  await q.jefa('DELETE', PERSONAS, { n: 6, veta: true }); const { nombre: otra } = await C.guarda('otra'), lista = JSON.parse(almacen.lee(otra)); assert.deepEqual(lista.vetos.map(v => [v.i, v.n, v.q]), [[cuenta('ana'), 6, 1]]); await vacia(); await C.abre(false); await C.restaura(otra); await C.abre(true); assert.deepEqual(await vetados(), [6], 'si se pierde la base, los vetos vuelven con la copia')
})

test('los vetos de una arroba también van en las copias, y no se deshacen si ya se sabe la cuenta', async () => {
  const q = await equipo(), { n } = await L.apunta('carla'), vetos = async () => (await sql`select numero as n, arroba as a, cuenta as i from republica.vetos`).map(v => ({ ...v })), restaura = async nombre => { await C.abre(false); const r = await C.restaura(nombre); await C.abre(true); return r.personas }
  const { nombre: antes } = await C.guarda('antes'); await q.jefa('DELETE', PERSONAS, { n, veta: true }); const { nombre: despues } = await C.guarda('despues'); assert.equal(await restaura(antes), 7, 'no vuelve con la copia de antes'); assert.deepEqual(await vetos(), [{ n, a: 'carla', i: null }])
  assert.equal((await L.entra('carla', null, clave('carla'), '555')).vetada, true); for (const c of [antes, despues]) { assert.equal(await restaura(c), 7); assert.deepEqual(await vetos(), [{ n, a: null, i: '555' }]) }
  await vacia(); await restaura(despues); assert.deepEqual(await vetos(), [{ n, a: 'carla', i: null }])
})

// ---------- El inicio y el estado
const ESTADO = 'administracion/estado', suma = l => l.reduce((s, x) => s + x, 0)

test('«La web», con el registro y el estado, es solo del superadmin, y también hacer una copia y parar los cambios', async () => {
  const q = await equipo(), rutas = rol => secciones(rol).flatMap(([, l]) => l.map(([ruta]) => ruta)); assert.deepEqual(['moderador', 'admin'].map(rutas), Array(2).fill(['', 'personas', 'equipo', 'concursos', 'ideas', 'citaciones', 'postales'])); assert.deepEqual(rutas('superadmin').slice(-3), ['barometro', 'registro', 'estado']); assert.deepEqual(secciones(undefined), []); assert.ok(!secciones('admin').some(([grupo]) => grupo === 'La web'), 'ni el nombre del grupo')
  for (const de of ['', '?servicios']) assert.deepEqual(await Promise.all(['mara', 'ada', 'jefa'].map(async a => (await q[a]('GET', ESTADO + de)).c)), [403, 403, 200], de)
  for (const a of ['mara', 'ada']) for (const [metodo, datos] of [['PUT', { parados: true }], ['PUT', { parados: false }], ['POST', { copia: true }]]) assert.equal((await q[a](metodo, ESTADO, datos)).c, 403, `${a} ${metodo}`)
  assert.equal(await L.estaCerrada(), false); assert.deepEqual(await C.copias(), []); assert.equal((await q.jefa('PUT', ESTADO, { parados: true }, { origin: 'http://malo' })).c, 403); for (const parados of [undefined, 1, 'true', null]) assert.equal((await q.jefa('PUT', ESTADO, { parados })).c, 400)
  assert.equal(await L.estaCerrada(), false); assert.ok(!(await hechos(q.jefa)).some(h => /cambios|copia/.test(h.que)))
})

test('con los cambios parados se mira todo y no cambia nada nadie, tampoco el equipo, hasta que los reanuda el superadmin', async () => {
  const q = await equipo(), id = await idea(q.ana); assert.equal((await q.jefa('PUT', ESTADO, { parados: true })).c, 200); const antes = await todo()
  for (const [a, metodo, ruta, datos] of [['berto', 'PUT', 'ideas', { id, firma: true }], ['ana', 'DELETE', 'ideas', { id }], ['berto', 'POST', 'ideas', { texto: 'Otra cosa distinta.' }], ['ana', 'PUT', 'lista', { arroba: 'ana', provincia: '28' }], ['ana', 'DELETE', 'lista', { arroba: 'ana' }], ['mara', 'DELETE', 'ideas', { id }], ['ada', 'PUT', PERSONAS, { n: 6, mapa: false }], ['jefa', 'DELETE', PERSONAS, { n: 6 }], ['jefa', 'PUT', 'administracion/equipo', { n: 6, rol: 'moderador' }]])
    { const r = await q[a](metodo, ruta, datos); assert.deepEqual([r.c, r.error], [503, 'parada'], `${a} ${metodo} ${ruta}`) }
  await assert.rejects(L.entra('nueva', null, clave('nueva'), '77'), e => e.cerrada === true); assert.equal(await todo(), antes)
  for (const [a, ruta] of [['ana', 'lista'], ['ana', 'ideas'], ['mara', 'administracion/ideas'], ['mara', 'administracion/inicio'], ['jefa', ESTADO]]) assert.equal((await q[a]('GET', ruta)).c, 200, `${a} mira ${ruta}`)
  assert.equal((await q.mara('GET', 'administracion/inicio')).parados, true); assert.ok((await q.jefa('GET', ESTADO)).parados.t); assert.equal((await q.ada('PUT', ESTADO, { parados: false })).c, 403)
  assert.equal((await q.jefa('PUT', ESTADO, { parados: true })).c, 200, 'otra vez no pasa nada'); assert.equal((await q.jefa('PUT', ESTADO, { parados: false })).c, 200); assert.equal((await q.berto('PUT', 'ideas', { id, firma: true })).c, 200); assert.equal((await q.jefa('GET', ESTADO)).parados, null)
  assert.deepEqual((await hechos(q.jefa, '?tipo=web')).map(h => [h.que, h.quien.a, h.sobre]), [['reanuda-cambios', 'jefa', undefined], ['para-cambios', 'jefa', undefined]])
  await C.abre(false); assert.deepEqual((await q.jefa('GET', ESTADO)).parados, {}, 'si se ha cerrado desde el ordenador, no se sabe cuándo'); await C.abre(true)
})

test('con los cambios parados se puede cerrar la sesión de un navegador', async () => {
  const q = await equipo(); await q.jefa('PUT', ESTADO, { parados: true }); const r = await q.ana('DELETE', 'lista', { arroba: 'ana', sal: true }); assert.equal(r.c, 200); assert.ok(r.galletas.some(g => g.startsWith('sesion=.'))); await C.abre(true); assert.equal((await q.ana('GET', 'lista')).c, 404); assert.ok(await numero('ana'), 'sigue en la lista')
})

test('la copia al momento no tapa la de esa noche, vale también con los cambios parados y queda apuntada', async () => {
  const q = await equipo(), { nombre: noche } = await C.guarda(), buena = almacen.lee(noche); await L.quita('berto', null); assert.equal((await q.jefa('GET', ESTADO)).copias.falta, false); await q.jefa('PUT', ESTADO, { parados: true })
  const r = await q.jefa('POST', ESTADO, { copia: true }); assert.deepEqual([r.c, r.personas], [200, 6]); const l = (await C.copias()).map(c => c.pathname), otra = l.find(n => n !== noche); assert.equal(l.length, 2); assert.match(otra, /^copias\/a-mano-/); assert.equal(almacen.lee(noche), buena); assert.equal(JSON.parse(almacen.lee(otra)).gente.length, 6)
  const { copias } = await q.jefa('GET', ESTADO); assert.deepEqual([copias.cuantas, copias.mano, copias.falta], [2, true, false]); almacen.envejece(noche, 2); assert.equal((await q.jefa('GET', ESTADO)).copias.falta, true, 'una a mano no quita que falte la de la noche')
  assert.deepEqual((await hechos(q.jefa, '?tipo=web')).map(h => [h.que, h.detalle]), [['hace-copia', { personas: 6 }], ['para-cambios', {}]]); await C.restaura(otra); assert.equal((await L.todas()).length, 6, 'se restaura igual que las otras')
})

test('los topes del día dicen cuánto se ha gastado, y nada de quién', async () => {
  const q = await equipo(); await idea(q.ana); await idea(q.berto, 'Otra cosa distinta.'); const r = await q.jefa('GET', ESTADO); assert.deepEqual(r.topes.map(t => t.que), ['busca', 'cargos', 'entradas', 'ideas', 'candidaturas', 'postales']); assert.deepEqual(r.topes.find(t => t.que === 'ideas'), { que: 'ideas', van: 2, de: 300 })
  assert.ok(!/conexion|sal"/.test(JSON.stringify(r)))
})

test('los servicios de fuera: responden, no responden o no aceptan la clave, y nunca se enseña ninguna', async t => {
  const q = await equipo(), antes = { ...process.env }, como = async () => { const r = await q.jefa('GET', `${ESTADO}?servicios`); assert.ok(!JSON.stringify(r).includes('de-pega')); return Object.fromEntries(r.servicios.map(s => [s.id, s.como])) }
  t.after(() => { pega.ia = 200; pega.sinRed = false; for (const c of ['OPENAI_API_KEY', 'X_CLIENT_ID', 'X_CLIENT_SECRET']) if (antes[c] === undefined) delete process.env[c]; else process.env[c] = antes[c] })
  for (const c of ['OPENAI_API_KEY', 'X_CLIENT_ID', 'X_CLIENT_SECRET']) delete process.env[c]; assert.deepEqual(await como(), { base: 'bien', almacen: 'bien', x: 'sinClave', ia: 'sinClave' })
  for (const c of ['OPENAI_API_KEY', 'X_CLIENT_ID', 'X_CLIENT_SECRET']) process.env[c] = 'de-pega'; const { x: entradas, cargo } = pega.veces; assert.deepEqual(await como(), { base: 'bien', almacen: 'bien', x: 'bien', ia: 'bien' }); assert.deepEqual([pega.veces.x, pega.veces.cargo], [entradas, cargo], 'mirarlo no gasta')
  pega.ia = 401; assert.equal((await como()).ia, 'clave'); pega.ia = 503; pega.sinRed = true; const mal = await como(); assert.deepEqual([mal.ia, mal.x, mal.base], ['mal', 'mal', 'bien'])
})

test('el inicio cuenta lo de cada día y de los votos solo dice cuántos hay', async () => {
  const q = await equipo(), id = await idea(q.ana), vieja = await idea(q.berto, 'Otra cosa distinta.'); await q.berto('PUT', 'ideas', { id, firma: true }); await q.mara('PUT', 'ideas', { id, firma: true })
  await sql`insert into republica.candidaturas (id, concurso, de, texto) values ('aaaaaaaaaaaa', 'moneda', 'ana', 'El duro')`; for (const de of ['berto', 'milo']) await sql`insert into republica.votos (concurso, candidatura, de) values ('moneda', 'aaaaaaaaaaaa', ${de})`
  await sql`update republica.ideas set cuando = now() - interval '3 days' where id = ${vieja}`; await sql`update republica.personas set alta = null where id = 'jefa'`; await sql`update republica.personas set alta = now() - interval '60 days' where id = 'ada'`
  const r = await q.mara('GET', 'administracion/inicio'), c = r.cifras; assert.equal(r.dias.length, 30); assert.equal(r.dias.at(-1), new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }).format(new Date())); assert.deepEqual(Object.entries(c).map(([que, { total, dias }]) => [que, total, dias.length, suma(dias)]), [['altas', 7, 30, 5], ['ideas', 2, 30, 2], ['firmas', 2, 30, 2], ['candidaturas', 1, 30, 1], ['votos', 2, 30, 2], ['citas', 0, 30, 0], ['entran', 0, 30, 0], ['postales', 0, 30, 0]])
  assert.equal(suma(c.ideas.dias.slice(-2)), 1); assert.deepEqual([r.parados, r.ultimo.length], [false, 8]); assert.ok(!r.ultimo.some(h => /vot/.test(h.que))); assert.ok(!/clave|cuenta/.test(JSON.stringify(r)))
  assert.ok(r.ultimo.every((h, i) => !i || h.t <= r.ultimo[i - 1].t), 'de lo más nuevo a lo más viejo'); assert.ok(r.ultimo.some(h => h.que === 'se-presenta' && h.detalle.con === 'El duro' && h.quien.a === 'ana'))
  await q.mara('DELETE', 'ideas', { id }); for (const a of ['mara', 'ada']) assert.ok((await q[a]('GET', 'administracion/inicio')).ultimo.every(h => ['se-apunta', 'propone', 'se-presenta'].includes(h.que)), 'lo del equipo, solo a quien ve el registro')
  const d = await q.jefa('GET', 'administracion/inicio'); assert.equal(d.ultimo[0].que, 'retira-idea'); assert.equal('texto' in d.ultimo[0], false); assert.deepEqual([d.cifras.ideas.total, d.cifras.firmas.total], [1, 0])
})

test('el inicio dice cuánta gente ha llegado a cada paso, y de participar solo cuánta', async () => {
  const q = await equipo(), camino = async quien => (await quien('GET', 'administracion/inicio')).camino; await L.apunta('carla'); await L.situa('ana', null, '28'); await L.situa('carla', null, '28', 'px'); await L.pon('ana', ['Notaria de Cafés', 'Por tomar cinco']); assert.deepEqual(await camino(q.mara), { hay: 8, sitio: 2, cargo: 1, x: 7, jura: 0, participa: 0 }); await L.jura('ana', null, 'juro')
  const id = await idea(q.ana); await q.berto('PUT', 'ideas', { id, firma: true }); await sql`insert into republica.candidaturas (id, concurso, de, texto) values ('aaaaaaaaaaaa', 'moneda', 'ana', 'El duro')`; for (const de of ['berto', 'milo']) await sql`insert into republica.votos (concurso, candidatura, de) values ('moneda', 'aaaaaaaaaaaa', ${de})`
  for (const a of ['mara', 'jefa']) assert.deepEqual(await camino(q[a]), { hay: 8, sitio: 2, cargo: 1, x: 7, jura: 1, participa: 3 }, 'cada persona, una vez, haga lo que haga, y sin decir quién')
})

test('lo que espera: lo que ha llegado, sin lo de quien mira, y lo que hay que hacer, solo a quien puede', async t => {
  const { CONCURSOS: [moneda] } = await import('../src/lib/comun/concursos.js'), { hasta } = moneda, pon = dias => { moneda.hasta = new Date(Date.now() + dias * 864e5).toISOString() }; t.after(() => { moneda.hasta = hasta }); pon(10)
  const q = await equipo(), espera = async a => { const { c, vacia, galletas, ...r } = await q[a]('GET', 'administracion/pendiente'); assert.equal(c, 200); return r }; await idea(q.ana); await idea(q.mara, 'Otra cosa distinta.'); await L.pon('ana', ['Notaria de Cafés', 'Por tomar cinco'])
  await sql`insert into republica.candidaturas (id, concurso, de, texto) values ('aaaaaaaaaaaa', 'moneda', 'ana', 'El duro')`; await sql`update republica.personas set alta = now() - interval '60 days' where id = 'ada'`; await sql`update republica.personas set alta = null where id = 'jefa'`
  const cuantas = r => Object.entries(r.llega).map(([que, l]) => [que, l.length]); assert.deepEqual(cuantas(await espera('mara')), [['personas', 4], ['concursos', 1], ['ideas', 1]], 'ni lo suyo ni lo de hace más de un mes'); assert.deepEqual(cuantas(await espera('jefa')), [['personas', 5], ['concursos', 1], ['ideas', 2]])
  const { llega } = await espera('jefa'); assert.deepEqual(llega.ideas, llega.ideas.toSorted().reverse(), 'de lo más nuevo a lo más viejo'); const { ideas } = await q.jefa('GET', 'administracion/ideas'); assert.deepEqual(llega.ideas, ideas.map(i => i.t).toSorted().reverse(), 'la misma hora que lleva cada una, para poder compararlas')
  const hacer = async () => Object.fromEntries(await Promise.all(['mara', 'ada', 'jefa'].map(async a => { const { llega, ...r } = await espera(a); return [a, r] }))); assert.deepEqual(await hacer(), { mara: { acaban: [] }, ada: { acaban: [], sinCargo: 6 }, jefa: { acaban: [], sinCargo: 6, apuntar: [] } })
  pon(2); assert.deepEqual((await espera('mara')).acaban, [{ id: 'moneda', hasta: moneda.hasta }]); pon(-1); assert.deepEqual((await espera('jefa')).apuntar, [], 'sin votos no ha ganado nadie')
  await sql`insert into republica.votos (concurso, candidatura, de) values ('moneda', 'aaaaaaaaaaaa', 'berto')`; assert.deepEqual((await hacer()), { mara: { acaban: [] }, ada: { acaban: [], sinCargo: 6 }, jefa: { acaban: [], sinCargo: 6, apuntar: ['moneda'] } })
  assert.equal((await q.jefa('PUT', 'administracion/concursos', { id: 'moneda', gana: 'aaaaaaaaaaaa' })).c, 200); assert.deepEqual((await espera('jefa')).apuntar, [])
})

test('todo el equipo ve cuántas citaciones se hacen, con qué motivo y cuánta gente entra, y nada de quién', async () => {
  const q = await equipo(); await sql`insert into republica.citaciones (dia, motivo, citas, entran) values ((now() at time zone 'Europe/Madrid')::date, 'viernes', 4, 1), ((now() at time zone 'Europe/Madrid')::date - 2, 'viernes', 1, 0), ((now() at time zone 'Europe/Madrid')::date - 2, 'demo', 2, 2), ((now() at time zone 'Europe/Madrid')::date - 40, 'demo', 3, 0)`
  for (const a of ['mara', 'ada', 'jefa']) {
    const r = await q[a]('GET', 'administracion/citaciones'); assert.deepEqual(Object.keys(r).sort(), ['c', 'cifras', 'dias', 'galletas', 'motivos', 'vacia']); assert.deepEqual(r.motivos.sort((x, y) => x.id < y.id ? -1 : 1), [{ id: 'demo', citas: 5, entran: 2 }, { id: 'viernes', citas: 5, entran: 1 }])
    assert.deepEqual([r.cifras.citas.total, r.cifras.citas.dias.slice(-3), suma(r.cifras.citas.dias), r.cifras.entran.total, r.cifras.entran.dias.slice(-3)], [10, [3, 0, 4], 7, 3, [2, 0, 1]], 'lo de hace más de un mes, solo en el total')
  }
  assert.deepEqual((await q.mara('GET', 'administracion/inicio')).cifras.citas.dias.slice(-3), [3, 0, 4])
})

test('todo el equipo ve cuántas postales hay y con qué mensaje, y nada de quién escribe a quién', async () => {
  const q = await equipo(), pon = (n, de, para, m, dias) => sql`insert into republica.postales (id, de, para, provincia, mensaje, cuando, dia) values (${String(n).repeat(24)}, ${de}, ${para}, '28', ${m}, now() - ${dias} * interval '1 day', ((now() - ${dias} * interval '1 day') at time zone 'Europe/Madrid')::date)`
  await pon(1, 'ana', 'berto', 'bar', 0); await pon(2, 'berto', 'ana', 'bar', 0); await pon(3, 'ana', 'berto', 'wifi', 40)
  for (const a of ['mara', 'ada', 'jefa']) { const r = await q[a]('GET', 'administracion/postales'); assert.deepEqual(Object.keys(r).sort(), ['c', 'cifras', 'dias', 'galletas', 'mensajes', 'vacia']); assert.deepEqual(r.mensajes.sort((x, y) => y.n - x.n), [{ id: 'bar', n: 2 }, { id: 'wifi', n: 1 }]); assert.deepEqual([r.cifras.postales.total, suma(r.cifras.postales.dias)], [3, 2]); assert.doesNotMatch(JSON.stringify(r), /ana|berto|111/) }
})

test('con la web vacía el inicio y el estado también salen', async () => {
  const jefa = await dentro('jefa'), r = await jefa('GET', 'administracion/inicio'); assert.deepEqual(Object.values(r.cifras).map(c => c.total), [1, 0, 0, 0, 0, 0, 0, 0]); assert.deepEqual(r.ultimo.map(h => h.que), ['se-apunta']); const e = await jefa('GET', ESTADO); assert.deepEqual(e.copias, { cuantas: 0, falta: true }); assert.equal(e.parados, null)
})

// ---------- Llevar los concursos
const CONCURSO = 'administracion/concursos', { CONCURSOS, primera, concurso } = await import('../src/lib/comun/concursos.js'), [moneda] = CONCURSOS, DEL_CODIGO = moneda.hasta
CONCURSOS.splice(1); delete moneda.desde; delete moneda.aplazado // solo el de la moneda, y sin aplazar, para que no dependa de cuáles haya abiertos ese día
const enMadrid = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'medium' }), dentroDe = dias => enMadrid.format(Date.now() + dias * 864e5).slice(0, 10)
const lleva = async (quien, datos, mas) => { const r = await quien('PUT', CONCURSO, { id: 'moneda', ...datos }, mas); return [r.c, r.dice ?? r.error] }, como = async () => (await pide(null, 'GET', 'concursos')).concursos[0], enLaBase = async () => (await sql`select id, gano from republica.concursos`).map(c => ({ ...c }))
// Ana presenta «El duro», y Berto, «El token», que lleva un voto más
async function conVotos(q) {
  moneda.hasta = new Date(Date.now() + 5 * 864e5).toISOString(); const duro = (await q.ana('POST', 'concursos', { concurso: 'moneda', texto: 'El duro' })).id, token = (await q.berto('POST', 'concursos', { concurso: 'moneda', texto: 'El token' })).id
  for (const [a, id] of [['milo', token], ['mara', token], ['ada', duro]]) assert.equal((await q[a]('PUT', 'concursos', { id, voto: true })).c, 200); return { duro, token }
}
test.afterEach(() => { moneda.hasta = DEL_CODIGO })

test('llevar un concurso es solo del superadmin, y desde esta web', async () => {
  const q = await equipo(), { token } = await conVotos(q), antes = await todo(), cosas = [{ hasta: dentroDe(20) }, { cierra: true }, { gana: token }, { gana: null }]
  for (const a of ['mara', 'ada']) for (const d of cosas) assert.deepEqual(await lleva(q[a], d), [403, 'rol'], `${a} ${JSON.stringify(d)}`)
  for (const d of cosas) { assert.equal((await lleva(q.ana, d))[0], 404); assert.equal((await lleva(q.jefa, d, { origin: 'http://malo' }))[0], 403) }
  assert.equal(await todo(), antes); assert.equal((await como()).abierto, true); assert.deepEqual(await enLaBase(), [])
})

test('cambiar la fecha: cierra al acabar el día en la península, y vale en toda la web', async () => {
  const q = await equipo(); await conVotos(q); assert.equal((await como()).hasta, moneda.hasta, 'sin tocarla, la del código'); const antes = moneda.hasta
  for (const hasta of ['', null, 7, '2027-02-30', '2027-1-1', '20/01/2027', `${dentroDe(3)}T10:00`, ['2027-01-20']]) assert.deepEqual(await lleva(q.jefa, { hasta }), [400, 'Elige un día.'], JSON.stringify(hasta))
  assert.match((await lleva(q.jefa, { hasta: dentroDe(-1) }))[1], /ya ha pasado/); assert.match((await lleva(q.jefa, { hasta: dentroDe(400) }))[1], /un año/); assert.equal((await q.jefa('PUT', CONCURSO, { id: 'nada', hasta: dentroDe(3) })).c, 404); assert.equal((await lleva(q.jefa, {}))[0], 400); assert.deepEqual(await enLaBase(), [])
  for (const dias of [0, 20, 100, 200, 300]) { const dia = dentroDe(dias); assert.equal((await lleva(q.jefa, { hasta: dia }))[0], 200); const c = await como(); assert.equal(enMadrid.format(new Date(c.hasta)), `${dia} 23:59:59`, 'también con el cambio de hora'); assert.equal(c.abierto, true) }
  const n = (await hechos(q.jefa)).length; assert.equal((await lleva(q.jefa, { hasta: dentroDe(300) }))[0], 200); const l = await hechos(q.jefa, '?tipo=concursos'); assert.equal((await hechos(q.jefa)).length, n, 'la misma no se apunta'); assert.equal(l.length, 5); assert.ok(l.every(h => h.que === 'cambia-fecha' && !h.sobre)); assert.equal(l.at(-1).detalle.antes, antes); assert.equal(l[0].detalle.antes, l[1].detalle.hasta)
  assert.equal((await q.mara('GET', 'administracion/inicio')).vota, (await como()).hasta)
})

test('cerrarlo antes de tiempo y volver a abrirlo', async () => {
  const q = await equipo(), { duro, token } = await conVotos(q); assert.equal((await lleva(q.jefa, { cierra: true }))[0], 200); assert.equal((await como()).abierto, false); assert.equal((await q.ada('GET', 'administracion/inicio')).vota, undefined)
  for (const r of [await q.berto('PUT', 'concursos', { id: duro, voto: true }), await q.jefa('POST', 'concursos', { concurso: 'moneda', texto: 'La perra' }), await q.ana('DELETE', 'concursos', { id: duro })]) assert.deepEqual([r.c, r.dice], [400, 'Este concurso ya está cerrado.'])
  assert.equal((await lleva(q.jefa, { cierra: true }))[0], 200, 'otra vez no pasa nada'); await lleva(q.jefa, { gana: token }); assert.equal((await como()).gano, 'El token')
  assert.equal((await lleva(q.jefa, { hasta: dentroDe(2) }))[0], 200); const c = await como(); assert.deepEqual([c.abierto, c.gano], [true, undefined], 'al abrirlo ya no ha ganado nadie'); assert.equal((await q.berto('PUT', 'concursos', { id: duro, voto: true })).c, 200)
  assert.deepEqual((await hechos(q.jefa, '?tipo=concursos')).map(h => h.que), ['reabre-concurso', 'apunta-ganador', 'cierra-concurso'])
})

test('uno aplazado no se cierra ni se le apunta nada antes de que vuelva, y su fecha tiene que ser de después', async () => {
  const q = await equipo(), { token } = await conVotos(q); Object.assign(moneda, { desde: `${dentroDe(10)}T00:00:00+01:00`, aplazado: true, hasta: new Date(Date.now() + 30 * 864e5).toISOString() })
  try {
    assert.match((await lleva(q.jefa, { hasta: dentroDe(5) }))[1], /^No puede ser antes del /); assert.match((await lleva(q.jefa, { cierra: true }))[1], /Todavía no se vota/); assert.equal((await lleva(q.jefa, { gana: token }))[0], 400); assert.deepEqual(await enLaBase(), [])
    assert.equal((await lleva(q.jefa, { hasta: dentroDe(20) }))[0], 200); const c = await como(); assert.deepEqual([enMadrid.format(new Date(c.hasta)), c.abierto, c.espera, c.candidaturas[0].votos], [`${dentroDe(20)} 23:59:59`, true, true, 2]); assert.equal((await q.mara('GET', 'administracion/inicio')).vota, undefined, 'en el inicio no sale como abierto')
  } finally { delete moneda.desde; delete moneda.aplazado }
})

test('solo se apunta como ganadora la más votada y con el concurso cerrado, y ya no cambia aunque se vaya gente', async () => {
  const q = await equipo(), { duro, token } = await conVotos(q); assert.deepEqual(await lleva(q.jefa, { gana: token }), [400, 'El concurso sigue abierto.']); await lleva(q.jefa, { cierra: true })
  for (const gana of [duro, 'nada', '', 7, true, [token]]) assert.match((await lleva(q.jefa, { gana }))[1], /no es la más votada/, JSON.stringify(gana)); assert.equal((await como()).gano, undefined)
  assert.equal((await lleva(q.jefa, { gana: token }))[0], 200); assert.match((await lleva(q.jefa, { gana: token }))[1], /Ya hay una apuntada/); const gana = async () => { const c = await como(); return primera(concurso('moneda', [c]), c.candidaturas) }
  for (const a of ['mara', 'milo']) await L.quita(a, null); assert.deepEqual((await como()).candidaturas.map(x => [x.texto, x.votos]), [['El duro', 1], ['El token', 0]]); assert.equal((await gana()).a, 'berto', 'ya no es la más votada, pero ha ganado')
  const [h] = await hechos(q.jefa, '?tipo=concursos'); assert.deepEqual([h.que, h.sobre.a, h.texto, h.detalle], ['apunta-ganador', 'berto', 'El token', { concurso: 'moneda', votos: 2 }])
  await L.quita('berto', null); assert.deepEqual(await gana(), { texto: 'El token' }); assert.ok(!(await todo()).includes('berto')); const [sinTexto] = await hechos(q.jefa, '?tipo=concursos'); assert.deepEqual([sinTexto.sobre.a, sinTexto.texto], [undefined, undefined])
  assert.equal((await lleva(q.jefa, { gana: null }))[0], 200); assert.equal((await gana()).texto, 'El duro'); assert.equal((await lleva(q.jefa, { gana: null }))[0], 200); assert.deepEqual((await hechos(q.jefa, '?tipo=concursos')).map(h => h.que), ['quita-ganador', 'apunta-ganador', 'cierra-concurso'])
})

test('con empate gana la que se presentó antes, y sin votos no se apunta nada', async () => {
  const q = await equipo(), { duro, token } = await conVotos(q); await q.jefa('PUT', 'concursos', { id: duro, voto: true }); await sql`update republica.candidaturas set cuando = cuando - interval '1 hour' where id = ${duro}`; await lleva(q.jefa, { cierra: true })
  assert.equal((await lleva(q.jefa, { gana: token }))[0], 400); assert.equal((await lleva(q.jefa, { gana: duro }))[0], 200); await lleva(q.jefa, { gana: null }); await sql`delete from republica.votos`; assert.equal((await lleva(q.jefa, { gana: duro }))[0], 400)
})

test('si se retira la candidatura que había ganado, deja de estar apuntada', async () => {
  const q = await equipo(), { duro, token } = await conVotos(q); await lleva(q.jefa, { cierra: true }); await lleva(q.jefa, { gana: token }); assert.equal((await q.jefa('DELETE', 'concursos', { id: duro })).c, 200); assert.equal((await como()).gano, 'El token', 'retirar otra no la quita')
  assert.equal((await q.ada('DELETE', 'concursos', { id: token })).c, 400); assert.equal((await q.jefa('DELETE', 'concursos', { id: token })).c, 200); assert.equal((await como()).gano, undefined); const [h, otra] = await hechos(q.jefa, '?tipo=retiradas'); assert.deepEqual([h.detalle.gano, otra.detalle.gano], [true, undefined])
})

test('la fecha y el ganador no dicen quién ha votado, y con los cambios parados no se tocan', async () => {
  const q = await equipo(), { token } = await conVotos(q); await lleva(q.jefa, { cierra: true }); await lleva(q.jefa, { gana: token }); const [c] = (await q.jefa('GET', CONCURSO)).concursos; assert.deepEqual(Object.keys(c).sort(), ['abierto', 'candidaturas', 'gano', 'hasta', 'id']); assert.ok(!/milo|mara/.test(JSON.stringify([c, await hechos(q.jefa, '?tipo=concursos')])))
  await q.jefa('PUT', ESTADO, { parados: true }); for (const d of [{ hasta: dentroDe(3) }, { gana: null }]) assert.deepEqual(await lleva(q.jefa, d), [503, 'parada']); assert.equal((await como()).gano, 'El token'); await C.abre(true)
})

test('la fecha y el ganador van en las copias, y una copia de antes no los toca', async () => {
  const q = await equipo(), { token } = await conVotos(q); await lleva(q.jefa, { cierra: true }); await lleva(q.jefa, { gana: token }); const { nombre } = await C.guarda(), buena = await C.vuelca(), hasta = (await como()).hasta; assert.deepEqual(buena.concursos.map(c => [c.c, c.g]), [['moneda', 'El token']])
  await lleva(q.jefa, { hasta: dentroDe(9) }); const dice = 'Cambia cuándo se cierra un concurso o qué ha ganado.', compara = async () => C.compara(buena, await C.vuelca(), { conserva: true }); assert.ok((await compara()).includes(dice)); await C.abre(false); await C.restaura(nombre); assert.ok(!(await compara()).includes(dice)); const c = await como(); assert.deepEqual([c.abierto, c.gano, c.hasta], [false, 'El token', hasta])
  const { concursos, ...vieja } = JSON.parse(almacen.lee(nombre)); await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.restaura('copias/vieja.json'); assert.equal((await como()).gano, 'El token'); await C.abre(true)
})

// ---------- Volver a publicar una idea que ha retirado el equipo
const IDEAS = 'administracion/ideas', { ARTICULOS } = await import('../src/lib/comun/constitucion.js'), retiradas = async q => (await hechos(q.jefa, '?tipo=retiradas')).filter(h => h.que === 'retira-idea'), publicas = async () => (await pide(null, 'GET', 'ideas')).ideas
const recupera = async (quien, retirada, mas) => { const r = await quien('PUT', IDEAS, { retirada }, mas); return [r.c, r.dice ?? r.error] }
// Una idea de Ana, firmada por Berto y Milo, que retira Mara. Devuelve su id y lo que se ha apuntado
async function retirada(q, datos = {}) {
  const { id } = await q.ana('POST', 'ideas', { texto: TEXTO, ...datos }); for (const a of ['berto', 'milo']) assert.equal((await q[a]('PUT', 'ideas', { id, firma: true })).c, 200)
  const antes = await publicas(); assert.equal((await q.mara('DELETE', 'ideas', { id })).c, 200); const [h] = await retiradas(q); return { id, h, antes }
}

test('volver a publicar una idea es solo del superadmin, y desde esta web', async () => {
  const q = await equipo(), { h } = await retirada(q), antes = await todo(); for (const a of ['mara', 'ada']) assert.deepEqual(await recupera(q[a], h.id), [403, 'rol'], a)
  assert.equal((await recupera(q.ana, h.id))[0], 404); assert.equal((await recupera(q.jefa, h.id, { origin: 'http://malo' }))[0], 403); for (const mala of ['nada', '', null, undefined, 7, [h.id, 'x'], (await hechos(q.jefa, '?tipo=roles'))[0].id]) assert.equal((await recupera(q.jefa, mala))[0], 404, JSON.stringify(mala))
  assert.equal(await todo(), antes); assert.deepEqual(await publicas(), [])
})

test('una idea retirada vuelve igual que estaba, con sus firmas, y solo una vez', async () => {
  const q = await equipo(), { id, h, antes } = await retirada(q, { etapa: 'constituyente' }); assert.deepEqual(await publicas(), []); assert.equal(h.vuelve, 2); assert.equal(antes[0].etapa, 'constituyente')
  assert.deepEqual(await recupera(q.jefa, h.id), [200, undefined]); assert.deepEqual(await publicas(), antes); assert.equal((await q.berto('PUT', 'ideas', { id, firma: false })).c, 200, 'quien la firmó puede quitar su firma'); assert.equal((await sql`select 1 from republica.firmas_retiradas`).length, 0)
  const [vuelta, era] = await hechos(q.jefa, '?tipo=retiradas'); assert.deepEqual([vuelta.que, vuelta.quien.a, vuelta.sobre.a, vuelta.texto, vuelta.detalle], ['recupera-idea', 'jefa', 'ana', TEXTO, { retirada: h.id, firmas: 2 }]); assert.deepEqual([era.vuelve, vuelta.vuelve], [undefined, undefined])
  assert.equal((await recupera(q.jefa, h.id))[0], 404); assert.equal((await publicas()).length, 1)
  await q.ana('DELETE', 'ideas', { id }); assert.equal((await recupera(q.jefa, h.id))[0], 404, 'si la retira quien la propuso, no se puede deshacer'); assert.ok((await retiradas(q)).every(x => x.vuelve === undefined))
})

test('si se vuelve a retirar, se puede volver a publicar desde lo último', async () => {
  const q = await equipo(), { id, h } = await retirada(q, { articulo: 'nuevo' }); await recupera(q.jefa, h.id); assert.equal((await q.ada('DELETE', 'ideas', { id })).c, 200); const [ahora, antes] = await retiradas(q); assert.deepEqual([ahora.vuelve, antes.vuelve], [2, undefined])
  assert.equal((await recupera(q.jefa, ahora.id))[0], 200); const [i] = await publicas(); assert.deepEqual([i.id, i.articulo, i.etapa, i.firmas], [id, 'nuevo', 'constituyente', 2], 'una enmienda sigue siendo una enmienda')
})

test('si ya está publicada, o su artículo ya no se enmienda, no vuelve', async () => {
  const q = await equipo(), { h } = await retirada(q); await idea(q.ana); assert.equal((await retiradas(q))[0].vuelve, undefined); assert.deepEqual(await recupera(q.jefa, h.id), [400, 'Ya está publicada.']); assert.equal((await publicas()).length, 1)
  await sql`insert into republica.registro (id, quien, rol, que, sobre, detalle) values ('bbbbbbbbbbbb', 1, 'superadmin', 'retira-idea', 7, jsonb_build_object('firmas', 0, 'articulo', ${ARTICULOS.find(x => x.fijo).id}::text))`; await sql`insert into republica.registro_textos (registro, de, texto) values ('bbbbbbbbbbbb', 'berto', 'Otra bandera.')`
  assert.match((await recupera(q.jefa, 'bbbbbbbbbbbb'))[1], /no se puede enmendar/); assert.equal((await publicas()).length, 1)
})

test('quien se va de la lista no vuelve con la idea: ni su firma ni lo que propuso', async () => {
  const q = await equipo(), { h } = await retirada(q); await L.quita('milo', null); assert.equal((await retiradas(q))[0].vuelve, 1); assert.equal((await recupera(q.jefa, h.id))[0], 200); assert.deepEqual((await publicas()).map(i => [i.firmas, i.ultimas]), [[1, ['berto']]])
  await q.mara('DELETE', 'ideas', { id: h.detalle.idea }); const [otra] = await retiradas(q); await L.quita('ana', null); assert.equal((await retiradas(q))[0].vuelve, undefined); assert.equal((await recupera(q.jefa, otra.id))[0], 404); assert.ok(!(await todo()).includes(TEXTO))
})

test('las que se retiraron antes de que se pudiera vuelven con lo que se sabe', async () => {
  const q = await equipo(); await sql`insert into republica.registro (id, cuando, quien, rol, que, sobre, detalle) values ('bbbbbbbbbbbb', now() - interval '3 days', 2, 'admin', 'retira-idea', 6, '{"firmas":4}'::jsonb)`; await sql`insert into republica.registro_textos (registro, de, texto) values ('bbbbbbbbbbbb', 'ana', ${TEXTO})`
  const [h] = await retiradas(q); assert.deepEqual([h.vuelve, h.detalle.firmas], [0, 4]); assert.equal((await recupera(q.jefa, h.id))[0], 200); const [i] = await publicas(); assert.deepEqual([i.a, i.texto, i.etapa, i.firmas, i.t], ['ana', TEXTO, null, 0, h.t])
})

test('quién había firmado se borra a las dos semanas con la copia de la noche, y la idea aún puede volver', async () => {
  const q = await equipo(), { h } = await retirada(q), quedan = async () => (await sql`select 1 from republica.firmas_retiradas`).length, envejece = dias => sql.unsafe(`alter table republica.registro disable trigger user; update republica.registro set cuando = cuando - interval '${dias} days'; alter table republica.registro enable trigger user`)
  await envejece(13); await C.guarda(); assert.equal(await quedan(), 2); await envejece(2); await C.guardaAMano(); assert.equal(await quedan(), 2, 'la que se hace a mano no borra nada'); const { nombre } = await C.guarda(); assert.equal(await quedan(), 0); assert.ok(!('firmas_retiradas' in JSON.parse(almacen.lee(nombre))))
  assert.equal((await retiradas(q))[0].vuelve, 0); assert.equal((await recupera(q.jefa, h.id))[0], 200); assert.equal((await publicas())[0].firmas, 0)
})

test('con los cambios parados no vuelve ninguna', async () => {
  const q = await equipo(), { h } = await retirada(q); await q.jefa('PUT', ESTADO, { parados: true }); assert.deepEqual(await recupera(q.jefa, h.id), [503, 'parada']); await C.abre(true); assert.deepEqual(await publicas(), [])
})
