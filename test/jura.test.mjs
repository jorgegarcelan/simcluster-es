// La toma de posesión: quién puede jurar, qué se guarda, dónde se ve después y qué dicen sus páginas
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createElement } from 'react'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'
import contexto from 'next/dist/shared/lib/app-router-context.shared-runtime.js'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/copia.js'), ruta = await import('../src/app/api/lista/route.js')
const { abreEmbajada, cuentaJura, esFormula, FORMULAS, pasaLaCartera } = await import('../src/lib/comun/jura.js'), { elNumero } = await import('../src/lib/comun/boletin.js'), { numero } = await import('../src/lib/comun/panel.js'), { visados } = await import('../src/lib/comun/visados.js')
const { Boletin } = await import('../src/componentes/boletin/Boletin.jsx'), { Entrega } = await import('../src/componentes/jura/Entrega.jsx'), { Visados } = await import('../src/componentes/perfil/Visados.jsx'), { ACTOS } = await import('../src/componentes/jura/Actos.jsx'), { Jura } = await import('../src/componentes/jura/Jura.jsx'), { Acta } = await import('../src/componentes/perfil/Despacho.jsx')
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex'), dia = (n, h = 12) => new Date(Date.UTC(2026, 11, n, h)).toISOString(), texto = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const pide = async (a, datos, c = clave(a)) => { const r = await ruta.PUT(new Request('https://ejemplo.test/api/lista', { method: 'PUT', headers: { host: 'ejemplo.test', origin: 'https://ejemplo.test', cookie: `sesion=${a}.${c}` }, body: JSON.stringify({ arroba: a, ...datos }) })); return { c: r.status, ...await r.json() } }
const conCargo = async (a, p = '28', e = null) => { await L.entra(a, null, clave(a)); await L.situa(a, clave(a), p, 'p', e); await L.pon(a, [`Notaria de ${a}`, 'Por sus tuits']) }

// ---------- Lo que se guarda
test('se jura con una de las fórmulas, habiendo entrado con X y con cargo', async () => {
  await L.entra('ana', null, clave('ana')); const antes = await todo(); assert.deepEqual(await pide('ana', { jura: 'juro' }), { c: 400, error: 'jura' }, 'sin cargo no hay nada que jurar')
  await L.apunta('leo'); await L.pon('leo', ['Notario de Logs', 'x']); assert.equal((await L.jura('leo', null, 'juro')).falta, true, 'ni sin haber entrado con X'); await L.quita('leo', null)
  await L.pon('ana', ['Notaria de Cafés', 'Por tomar cinco']); for (const mal of ['', 'JURO', 'otra', 'toString', '__proto__', null, true, 1, ['juro'], {}]) { assert.ok(!esFormula(mal)); assert.deepEqual(await pide('ana', { jura: mal }), { c: 400, error: 'formula' }, JSON.stringify(mal)) }
  assert.equal((await pide('ana', { jura: 'juro' }, clave('berto'))).c, 404, 'ni con la sesión de otra persona'); assert.equal((await sql`select jura from republica.personas where id = 'ana'`)[0].jura, null); assert.doesNotMatch(antes, /"jura":"/)
  for (const f of Object.keys(FORMULAS)) { const a = `demo_${f}`; await conCargo(a); const r = await pide(a, { jura: f }); assert.equal(r.c, 200); assert.equal(r.jura[0], f); assert.ok(Math.abs(Date.now() - Date.parse(r.jura[1])) < 6e4) }
})

test('se jura una vez: consta lo primero que se dijo, aunque se pida dos veces a la vez o cambie el cargo, el sitio o la arroba', async () => {
  await L.entra('jefa', null, clave('jefa')); await L.muestra('jefa', null, false) // la primera persona es la superadmin, que no se puede quitar
  await conCargo('ana'); const dos = await Promise.all([pide('ana', { jura: 'sudo' }), pide('ana', { jura: 'sudo' })]), [{ jura }] = dos; assert.equal(jura[0], 'sudo'); assert.deepEqual(dos[1].jura, jura)
  assert.deepEqual((await pide('ana', { jura: 'viernes' })).jura, jura); await L.pon('ana', ['Notaria de Tés', 'x']); await L.situa('ana', clave('ana'), '41'); const g = await L.busca('ana', clave('ana')); assert.deepEqual([g.k[0], g.p, g.jura], ['Notaria de Tés', '41', jura])
  assert.ok((await L.enOrden())[0].jura); await L.muestra('ana', clave('ana'), false); assert.deepEqual(await L.enOrden(), [], 'quien se quita del mapa no sale tampoco por aquí'); await L.quita('ana', clave('ana')); assert.doesNotMatch(await todo(), /sudo/, 'y de quien se va no queda nada')
})

test('la base no guarda una jura sin fecha ni con otra letra', async () => {
  await conCargo('ana'); for (const [f, t] of [['juro', null], [null, dia(30)], ['Juro', dia(30)], ['una frase', dia(30)], ['', dia(30)]]) await assert.rejects(sql`update republica.personas set jura = ${f}::text, jurada = ${t}::timestamptz where id = 'ana'`, e => e.code === '23514', JSON.stringify([f, t]))
})

test('las copias llevan la jura, y una de antes se restaura igual', async () => {
  await conCargo('ana'); const { jura } = await L.jura('ana', null, 'viernes'), buena = await C.vuelca(); assert.deepEqual(buena.gente[0].y, jura)
  await C.abre(false); await C.mete(buena); assert.deepEqual(C.compara(buena, await C.vuelca()), []); const vieja = structuredClone(buena); delete vieja.gente[0].y; assert.ok(C.compara(buena, vieja).length, 'si se pierde, se dice'); await C.mete(vieja); assert.equal((await L.todas())[0].y, undefined)
})

// ---------- Lo que se cuenta
test('la cartera pasa de mano en mano por el orden en que se ha jurado', () => {
  const g = (a, t) => ({ a, k: 'x', ...(t && { jura: ['juro', dia(t)] }) }), gente = [g('ana', 30), g('berto'), g('Carla', 28), g('dani', 29)], de = (quien, l = gente) => { const { de, a } = pasaLaCartera(quien, l); return [de?.a, a?.a] }
  assert.deepEqual(['Carla', 'dani', 'ana'].map(a => de(gente.find(x => x.a === a))), [[undefined, 'dani'], ['Carla', 'ana'], ['dani', undefined]]); assert.deepEqual(de(g('carla', 28)), [undefined, 'dani'], 'nadie se la entrega a sí mismo, lo escriba como lo escriba')
  assert.deepEqual(de(gente[1]), ['ana', undefined], 'a quien no ha jurado se la dará la última persona'); assert.deepEqual(de(gente[0], gente.filter(x => x.a !== 'dani')), ['Carla', undefined], 'si alguien se va, se la dio la anterior'); assert.deepEqual(de(g('sola', 30), []), [undefined, undefined])
})

test('quien vive fuera abre la embajada con el cargo, y el texto para X lo dice solo si la abre', async () => {
  await conCargo('ana', '00', 'PT'); await conCargo('berto', '00', 'PT'); await conCargo('carla'); const dice = async a => { await L.jura(a, null, 'sudo'); return new URL(cuentaJura(await L.busca(a, clave(a)))).searchParams.get('text') }
  assert.match(await dice('ana'), /^He tomado posesión como Notaria de ana en la República del Simcluster y he abierto su embajada en Portugal\.\n\n«sudo prometo»\n\nhttps:\S+\/u\/ana-/); for (const a of ['berto', 'carla']) assert.doesNotMatch(await dice(a), /embajada/); assert.ok(!abreEmbajada({ e: 'PT' }) && !abreEmbajada({ abrio: [['PT', dia(30)]] }))
  const { embajadas: [m] } = await L.enPanel(); assert.deepEqual([m.e, m.n, m.abrio], ['PT', 1, 'ana'])
})

test('sale en el Boletín del día en que se jura, con la fórmula y por orden', () => {
  const g = (a, alta, t, f = 'juro') => ({ a, ver: `/u/${a}-x`, p: '28', k: `Notaria de ${a}`, t: dia(alta), ...(t && { jura: [f, t] }) }), gente = [g('ana', 28, dia(30, 15), 'viernes'), g('berto', 30, dia(30, 9)), g('carla', 28), g('dani', 28, dia(29))], sale = n => elNumero(n, { gente, embajadas: [], ideas: [], concursos: [] }, Date.UTC(2026, 11, 30, 20))
  const hoy = numero(Date.parse(dia(30))); assert.deepEqual(sale(hoy).juras.map(j => [j.a, j.f]), [['berto', 'juro'], ['ana', 'viernes']]); assert.deepEqual(sale(hoy - 1).juras.map(j => j.a), ['dani'])
  const lee = n => texto(pinta(Boletin, { x: sale(n), salio: {}, ultimo: hoy })); assert.match(lee(hoy), /III\. Tomas de posesión @berto toma posesión como Notaria de berto con la fórmula «Juro»\. @ana toma .+«Prometo no desplegar en viernes»/); assert.match(lee(hoy - 1), /I\. Tomas de posesión/, 'un día en que solo se jura también tiene número'); assert.doesNotMatch(lee(hoy - 1), /no pasó nada/)
})

test('el pasaporte lleva su visado, y el hueco solo lo ve quien puede jurar', () => {
  const ana = { a: 'ana', n: 3, p: '28', j: true, k: ['Notaria', 'x'] }, suyo = (g, propio) => visados(g, {}, propio).filter(v => v.que === 'jura'); assert.deepEqual(suyo({ ...ana, jura: ['sudo', dia(30)] }), [{ id: 'jura', que: 'jura', f: 'sudo', t: dia(30) }])
  assert.deepEqual(suyo(ana, true).map(v => [v.falta, v.ruta]), [[true, '/jura']]); assert.deepEqual(suyo(ana), []); for (const falta of [{ j: false }, { k: null }]) assert.deepEqual(suyo({ ...ana, ...falta }, true), [])
  assert.match(texto(pinta(Visados, { a: 'ana', l: suyo({ ...ana, jura: ['sudo', dia(30)] }) })), /Ha tomado posesión «sudo prometo» 30 dic 2026/)
})

// ---------- Las páginas
test('la ceremonia se entiende sin JavaScript y dice qué es esto', () => {
  const rutas = { push() {}, replace() {}, back() {} }, h = pinta(() => createElement(contexto.AppRouterContext.Provider, { value: rutas }, createElement(Jura))); assert.match(h, /<dialog open[^>]*aria-labelledby="jura"/); assert.match(h, /<h1[^>]*id="jura"[^>]*>Toma de posesión/); assert.match(texto(h), /país ficticio/); assert.match(h, /<noscript>.*href="\/api\/x"/)
})

test('la entrega dice en cada momento qué pasa, y si algo falla deja seguir', () => {
  const r = { a: 'ana', k: ['Notaria de Cafés', 'Por tomar cinco'], j: true, sitio: false, ver: '/u/x' }, mira = (mas = {}, l = {}) => pinta(Entrega, { lista: { r: r && { ...r, ...mas }, d: {}, avisos: {}, ...l }, d: {}, formula: 'juro' }), lee = (...x) => texto(mira(...x))
  assert.match(lee({}, { entrando: true }), /Un momento/); assert.match(lee({ k: undefined, busca: true }), /Una IA externa está leyendo tuits públicos tuyos/); assert.match(lee(), /Consta tu jura/); assert.doesNotMatch(lee(), /Abrir la cartera/)
  const sin = mira({ k: undefined, busca: false }, { dicho: {}, abierto: {} }); assert.match(texto(sin), /Falta un tuit tuyo/); assert.match(sin, /<form/, 'sin tuits se pega uno'); assert.match(lee({}, { avisos: { jura: { texto: 'No se ha podido guardar.' } } }), /No ha constado No se ha podido guardar\..*Probar otra vez/)
  const ya = lee({ jura: ['juro', dia(30)], otro: true }); assert.match(ya, /Esta es tu cartera Por tomar cinco\. No la lleva nadie más\./); assert.match(ya, /Abrir la cartera No me veo en ese cargo/)
})

test('lo que se puede hacer sale de lo que hay, y cada cosa lleva a su página', () => {
  const con = (pagina, d) => ACTOS[pagina](d), ideas = l => ({ ideas: { ideas: l } }); assert.match(con('/ideas', ideas([{ firmas: 1 }, { firmas: 0 }]))[1], /^Hay 2\. La primera lleva 1 firma\.$/); assert.match(con('/ideas', ideas([]))[1], /propón la primera/); assert.ok(con('/ideas', {})[1], 'mientras carga también dice algo')
  const concurso = mas => ({ concursos: { concursos: [{ id: 'dnia', abierto: true, desde: dia(20), hasta: '2099-01-01T00:00:00Z', candidaturas: [], ...mas }] } }); for (const d of [{}, concurso(), concurso({ candidaturas: [{ id: 'c1', a: 'berto', texto: 'El mío', votos: 2 }] })]) { const [que, como, a] = con('/concursos', d); assert.ok(['Votar', 'Preparar un diseño'].includes(que)); assert.doesNotMatch(como, /undefined|NaN/); assert.match(a, /^\/concursos/) }
  for (const f of Object.values(ACTOS)) assert.equal(f({}).length, 3)
})

test('el despacho enseña el acta, a boli si se ha jurado y a lápiz si no, y a quien le falta algo le dice qué', () => {
  const ana = { a: 'ana', p: '00', e: 'PT', k: ['Notaria de Cafés', 'x'], j: true, sitio: false, ver: '/u/x', jura: ['imperativo', dia(30)] }, mira = (g, lleno = !!g?.k && !g.sitio) => pinta(Acta, { g, lleno }), amarillos = h => [...h.matchAll(/class="boton"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*class="boton"/g)].map(m => m[1] ?? m[2])
  const ya = mira(ana); assert.match(texto(ya), /En Portugal, el 30 de diciembre de 2026, @ana toma posesión del cargo de Notaria de Cafés .*Prometo, por imperativo legal\./); assert.match(ya, /x\.com\/intent/); assert.doesNotMatch(ya, /lapiz/)
  const falta = mira({ ...ana, jura: null }); assert.match(falta, /lapiz/); assert.match(falta, /href="\/jura"/); assert.doesNotMatch(falta, /x\.com/)
  for (const [g, a] of [[null, '/jura'], [{ ...ana, sitio: true }, '/jura'], [{ ...ana, k: undefined }, '/jura'], [{ ...ana, k: undefined, j: false }, '/perfil#tramites']]) assert.deepEqual(amarillos(mira(g)), [a]) // quien no ha entrado con X no puede jurar, pero sí pegar un tuit suyo
})
