// La lista en las tablas: lo que pasa cuando varios servidores escriben a la vez, lo que la base no deja hacer, y las copias
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { sql, todo, vacia } from './base.mjs'
import * as almacen from '../desarrollo/almacen.mjs'

const LISTA = '../src/lib/servidor/lista.js', L = await import(LISTA), C = await import('../src/lib/servidor/copia.js'), ruta = await import('../src/app/api/copia/route.js'), web = await import('../src/app/api/lista/route.js')
const servidores = [L, await import(`${LISTA}?otro`)] // cada uno con su conexión
const di = console.log; console.log = () => {}; console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = c => createHash('md5').update(String(c)).digest('hex'), hash = s => createHash('sha256').update(s).digest('hex').slice(0, 32)
const aLaVez = (cuantas, f) => Promise.all(Array.from({ length: cuantas }, (_, i) => f(servidores[i % servidores.length], i)))
const cargo = (que, puesto = 'Notario/a') => [`${puesto} de ${que}`, `Por ${que}`]

test('dos altas a la vez llevan números distintos y seguidos', async () => {
  const r = await aLaVez(2, (S, i) => S.entra(`p${i}`, '9.9.9.9', clave(i))); assert.deepEqual(r.map(x => x.n).sort(), [1, 2])
  const mas = await aLaVez(30, (S, i) => S.entra(`q${i}`, `9.9.9.${i}`, clave(i))); assert.deepEqual(mas.map(x => x.n).sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 3))
  await L.quita('q0', null); const { n } = await L.entra('otra', null, clave('otra')); assert.equal(n, 33, 'el de quien se va no se vuelve a dar')
})

test('la misma persona entrando a la vez en dos navegadores se apunta una vez, y valen los dos', async () => {
  const r = await aLaVez(4, (S, i) => S.entra(i % 2 ? 'Ana' : 'ana', '9.9.9.9', clave(i))); assert.deepEqual(new Set(r.map(x => x.n)), new Set([1])); assert.equal((await L.todas()).length, 1)
  for (let i = 0; i < 4; i++) assert.equal((await L.busca('ana', clave(i)))?.n, 1)
})

test('al cambiar de arroba se va con todo lo suyo, aunque entre a la vez en varios navegadores', async () => {
  await L.entra('ana', null, clave('a'), '7'); await L.entra('berto', null, clave('b'), '8'); await L.nombra('ana', [cargo('Cafés'), cargo('Té')], clave('a')); await L.nombra('berto', [cargo('Sillas')], clave('b'))
  await sql`insert into republica.ideas (id, de, texto) values ('aaaaaaaaaaaa', 'ana', 'Una idea'), ('bbbbbbbbbbbb', 'berto', 'Otra idea')`; await sql`insert into republica.firmas (idea, de) values ('bbbbbbbbbbbb', 'ana')`
  await sql`insert into republica.candidaturas (id, concurso, de, texto) values ('aaaaaaaaaaaa', 'moneda', 'ana', 'El duro'), ('bbbbbbbbbbbb', 'moneda', 'berto', 'El token')`; await sql`insert into republica.votos (concurso, candidatura, de) values ('moneda', 'bbbbbbbbbbbb', 'ana'), ('moneda', 'aaaaaaaaaaaa', 'berto')`
  const antes = await C.vuelca(), r = await aLaVez(4, (S, i) => S.entra('Ana_2', null, clave(i), '7')); assert.deepEqual(r.map(x => [x.a, x.n]), Array(4).fill(['Ana_2', 1])); assert.deepEqual(await L.entra('berto', null, clave('z'), '7'), { igual: true, ajena: true }); assert.deepEqual(await L.entra('ana_2', null, clave('z')), { igual: true, ajena: true }, 'sin el número tampoco')
  const ahora = await C.vuelca(), sin = ({ s, ...g }) => g; assert.deepEqual(ahora.gente.map(sin), antes.gente.map(g => sin(g.a === 'ana' ? { ...g, a: 'Ana_2' } : g))); assert.equal(ahora.gente[0].s.length, 5)
  const otra = l => JSON.parse(JSON.stringify(l).replaceAll('"ana"', '"ana_2"')); assert.deepEqual([ahora.ideas, ahora.candidaturas], [otra(antes.ideas), otra(antes.candidaturas)])
})

test('si dos personas piden el mismo cargo a la vez, solo se lo queda una', async () => {
  await aLaVez(12, (S, i) => S.entra(`p${i}`, null, clave(i)))
  const r = await aLaVez(12, (S, i) => S.nombra(`p${i}`, [cargo('los Cafés', i % 2 ? 'Fiscal' : 'Notario/a'), cargo('Cafés'), cargo('Sillas')], clave(i)))
  assert.equal(r.filter(x => x.k).length + r.filter(x => x.ninguno).length, 12); const dados = (await L.todas()).flatMap(g => [g.k, ...(g.o ?? [])]).filter(Boolean).map(k => k[0].replace(/.* (de|contra) (los )?/, '')); assert.deepEqual(dados.sort(), ['Cafés', 'Sillas'])
})

test('un cargo que no se puede dar no cambia nada', async () => {
  await L.entra('ana', null, clave(1)); await L.entra('berto', null, clave(2)); await L.nombra('ana', [cargo('Cafés'), cargo('Té')], clave(1)); await L.nombra('berto', [cargo('Sillas'), cargo('Mesas')], clave(2)); const antes = await todo()
  assert.deepEqual(await L.nombra('berto', [cargo('Cafés', 'Fiscal'), cargo('Té'), cargo('Sillas', 'Cónsul')], clave(2)), { igual: true, ninguno: true }, 'ni los de otra persona, ni el que ya lleva'); assert.equal(await todo(), antes)
  const r = await L.nombra('berto', [cargo('Mesas'), cargo('Té'), cargo('Mesas', 'Cónsul')], clave(2)); assert.deepEqual([r.k[0], r.otro, r.quedan], ['Notario/a de Mesas', false, 2], 'el que tenía entre las propuestas sí')
  await L.quita('ana', null); assert.equal((await L.nombra('berto', [cargo('Cafés')], clave(2))).k[0], 'Notario/a de Cafés', 'al irse alguien, sus cargos quedan libres')
})

test('los cargos preparados esperan a su dueña y nadie más se los queda', async () => {
  await L.entra('ana', null, clave(1)); await L.entra('berto', null, clave(2)); await L.nombra('berto', [cargo('Té')], clave(2))
  await sql`insert into republica.cargos (de, preparado, orden, cargo, porque, asunto) values ('carla', true, 1, 'Notario/a de Cafés', 'Por Cafés', 'cafes'), ('carla', true, 2, 'Notario/a de Sillas', 'Por Sillas', 'sillas')`
  assert.equal((await L.nombra('ana', [cargo('Cafés')], clave(1))).ninguno, true)
  assert.deepEqual(await L.pon('ana', cargo('Sillas')), { igual: true, otra: 'carla' }); await L.entra('carla', null, clave(3)); const c = await L.busca('carla', clave(3)); assert.deepEqual([c.k[0], c.otro, c.busca], ['Notario/a de Cafés', true, false])
})

test('la base no deja repetir arroba, número ni cargo, se pida como se pida', async () => {
  await L.entra('Ana', null, clave(1)); await L.entra('berto', null, clave(2)); await L.nombra('ana', [cargo('Cafés')], clave(1)); const mal = (codigo, q) => assert.rejects(q, e => e.code === codigo)
  await mal('23505', sql`insert into republica.personas (arroba, numero, clave) values ('ANA', 9, ${clave(9)})`); await mal('23505', sql`insert into republica.personas (arroba, numero, clave) values ('carla', 2, ${clave(9)})`)
  await mal('23P01', sql`insert into republica.cargos (de, orden, cargo, porque, asunto) values ('berto', 1, 'Fiscal contra Cafés', 'x', 'cafes')`); await mal('23P01', sql`insert into republica.cargos (de, preparado, orden, cargo, porque, asunto) values ('nadie', true, 1, 'Fiscal contra Cafés', 'x', 'cafes')`)
  await mal('23503', sql`insert into republica.cargos (de, orden, cargo, porque, asunto) values ('nadie', 1, 'Fiscal contra Té', 'x', 'te')`); await mal('23514', sql`insert into republica.personas (arroba, numero, clave) values ('<b>', 9, ${clave(9)})`)
})

test('todas las tablas tienen RLS y ninguna política', async () => {
  const t = await sql`select c.relname as t, c.relrowsecurity as rls, (select count(*)::int from pg_policy p where p.polrelid = c.oid) as politicas from pg_class c where c.relnamespace = 'republica'::regnamespace and c.relkind = 'r'`; assert.equal(t.length, 21); for (const x of t) assert.deepEqual([x.t, x.rls, x.politicas], [x.t, true, 0])
  const [v] = await sql`select reloptions::text as o from pg_class where oid = 'republica.gente'::regclass`; assert.match(v.o, /security_invoker=true/, 'la vista no se salta el RLS de las tablas')
})

// La web anterior sigue viva mientras se publica la nueva, y se puede volver a ella. Se quita a la vez que las vistas. Las tablas que han llegado después no las conoce, y no llevan vista
const DESPUES = ['registro', 'registro_textos', 'vetos', 'concursos', 'firmas_retiradas', 'embajadas', 'embajadores', 'estrenos', 'citaciones', 'postales', 'encuestas']
test('los nombres de antes siguen valiendo para leer y para escribir', async () => {
  const de = async (esquema, tipos) => (await sql`select relname as n from pg_class where relnamespace = ${esquema}::regnamespace and position(relkind::text in ${tipos}) > 0 order by 1`).map(t => t.n); assert.deepEqual(await de('espera', 'v'), (await de('republica', 'rv')).filter(n => !DESPUES.includes(n))); assert.deepEqual(await de('espera', 'r'), [], 'ahí no hay datos')
  assert.equal((await sql`select 1 from pg_class where relnamespace = 'espera'::regnamespace and reloptions::text !~ 'security_invoker=true'`).length, 0)
  await sql`insert into espera.personas (arroba, numero, clave) values ('Ana', 9, ${clave(1)})`; await sql`insert into espera.sesiones (persona, clave, orden) values ('ana', ${hash(clave(1))}, 1)`; await sql`update espera.personas set sello = 'x', provincia = '28' where id = 'ana'`; await L.entra('berto', null, clave(2))
  assert.equal((await L.busca('ana', clave(1))).p, '28'); assert.deepEqual((await sql`select arroba from espera.gente order by arroba`).map(g => g.arroba), ['Ana', 'berto']); await sql`delete from espera.personas where id = 'ana'`; assert.deepEqual((await L.todas()).map(g => g.a), ['berto']); assert.equal((await sql`select 1 from republica.sesiones`).length, 1, 'y se va con todo lo suyo')
})

test('cinco sesiones por persona aunque se abran a la vez, y se cierra la más antigua', async () => {
  await L.entra('ana', null, clave('vieja')); await aLaVez(8, (S, i) => S.entra('ana', null, clave(i))); const [g] = await L.todas(); assert.equal(g.s.length, 5); assert.equal(await L.busca('ana', clave('vieja')), null)
  const abiertas = (await Promise.all(Array.from({ length: 8 }, (_, i) => L.busca('ana', clave(i))))).filter(Boolean); assert.equal(abiertas.length, 5)
})

test('los topes aguantan aunque lleguen todas a la vez, y al día siguiente se borran con su sal', async () => {
  const r = await aLaVez(40, S => S.turnoEntra('8.8.8.8')); assert.equal(r.filter(x => x.bien).length, 30, 'por conexión'); assert.deepEqual(await L.turnoEntra('8.8.4.4'), { bien: true })
  await sql`insert into republica.topes (dia, que, conexion, veces) select dia, 'cargos', '*', 995 from republica.dias`; const c = await aLaVez(12, (S, i) => S.turno(`7.7.7.${i}`)); assert.equal(c.filter(x => x.bien).length, 5, 'entre todo el mundo')
  const [{ sal }] = await sql`select sal from republica.dias`; await sql`alter table republica.topes drop constraint topes_dia_fkey`; await sql`update republica.dias set dia = dia - 1`; await sql`update republica.topes set dia = dia - 1`; await sql`alter table republica.topes add constraint topes_dia_fkey foreign key (dia) references republica.dias on delete cascade`
  assert.deepEqual(await L.turnoEntra('8.8.8.8'), { bien: true }); assert.ok(!(await todo()).includes(sal)); assert.deepEqual((await sql`select que, veces from republica.topes`).map(t => [t.que, t.veces]), [['entradas', 1], ['entradas', 1]], 'la suya y la de todo el mundo')
})

test('con la lista cerrada se mira, pero no se cambia nada', async () => {
  await L.entra('ana', null, clave(1)); await C.abre(false); const antes = await todo()
  for (const f of [() => L.entra('berto', null, clave(2)), () => L.turnoEntra('8.8.8.8'), () => L.situa('ana', clave(1), '28'), () => L.quita('ana', clave(1)), () => L.nombra('ana', [cargo('Cafés')], clave(1))]) await assert.rejects(f, /cerrada/)
  assert.equal((await L.busca('ana', clave(1))).n, 1); assert.equal((await L.enMapa()).length, 1); assert.equal(await todo(), antes); await C.abre(true); assert.equal((await L.situa('ana', clave(1), '28')).p, '28')
})

// Mientras se restaura una copia, a las tablas les puede faltar gente que ya está dentro
test('con la lista cerrada, a quien falte por copiar no se le cierra la sesión', async () => {
  const vuelve = async c => { const r = await web.GET(new Request('http://localhost/api/lista', { headers: { host: 'localhost', cookie: `sesion=ana.${clave(c)}` } })); return [r.status, r.headers.get('set-cookie')?.split(';')[0]] }
  await C.abre(false); assert.deepEqual(await vuelve(1), [503, undefined], 'aún no está'); await C.abre(true); await L.entra('ana', null, clave(1)); await C.abre(false)
  assert.deepEqual(await vuelve(1), [200, `sesion=ana.${clave(1)}`]); assert.deepEqual(await vuelve(2), [503, undefined], 'está, pero no este navegador'); await C.abre(true); assert.deepEqual(await vuelve(2), [404, 'sesion=.'], 'abierta, sí se le dice')
})

// Una copia con todas las rarezas: sin fecha, sellada con un tuit, con las sesiones cerradas, con cargos preparados de quien está y de quien no
const COPIA = () => ({
  n: 9, hoy: { dia: new Date().toISOString().slice(0, 10), sal: 'sal', altas: { aa: 2 }, entradas: { aa: 3, bb: 1 }, busca: {} }, listos: { leo: [cargo('Cafés'), cargo('los Cafés', 'Fiscal')], nadie: [cargo('Puertas')] },
  gente: [
    { a: 'Ana_1', n: 1, c: hash(clave('ana')), px: '28' },
    { a: 'leo', n: 3, t: '2026-12-27T18:00:00.123Z', c: hash(clave('leo')), k: cargo('Cafés'), o: [cargo('los Cafés', 'Fiscal')], j: '1234567890123456789', s: [hash(clave('leo')), hash(clave('leo2'))], p: '08' },
    { a: 'Eva', n: 7, t: '2026-12-28T09:30:00.000Z', c: hash(clave('eva')), k: cargo('Sillas'), o: [], v: 2, b: 1, p: '00', px: '41', e: 'PT', et: '2026-12-29T09:00:00.000Z', j: 1, s: [5, 4, 3, 2, 1].map(i => hash(clave(`eva${i}`))), x: 1 },
    { a: 'iris', n: 8, t: '2026-12-28T10:00:00.000Z', c: hash(clave('iris')), b: 1, i: '1234567890123456789', j: 1, s: [] },
  ],
})

test('meter una copia en las tablas: no se pierde nada y las sesiones y los enlaces siguen valiendo', async () => {
  await C.abre(false); for (let i = 0; i < 2; i++) { assert.equal(await C.mete(COPIA()), 4); assert.deepEqual(C.compara(COPIA(), await C.vuelca()), []) } // se puede repetir
  await C.abre(true)
  assert.equal((await L.busca('leo', clave('leo2'))).k[0], 'Notario/a de Cafés'); assert.equal((await L.busca('ana_1', clave('ana'))).t, undefined); assert.equal(await L.busca('iris', clave('iris')), null); for (let i = 1; i < 6; i++) assert.equal((await L.busca('eva', clave(`eva${i}`))).n, 7)
  assert.equal((await L.compartida(`leo-${hash(`ver:${hash(clave('leo'))}`).slice(0, 8)}`)).n, 3, 'los enlaces ya publicados'); assert.deepEqual((await L.enMapa()).map(g => g.a), ['Ana_1', 'leo', 'iris']); assert.equal((await L.entra('nueva', null, clave('x'))).n, 10, 'el siguiente número')
  await L.entra('eva', null, clave('eva6')); assert.equal(await L.busca('eva', clave('eva5')), null, 'se cierra la más antigua, que es la primera')
})

test('si algo no cuadra, se dice qué es y las tablas se quedan como estaban', async () => {
  await assert.rejects(C.mete(COPIA()), /abierta/); await L.entra('ya', null, clave(1)); await C.abre(false); const antes = await todo()
  const mal = async (cambia, que) => { const l = COPIA(); cambia(l); await assert.rejects(C.mete(l), e => e.mal.some(m => que.test(m))); assert.equal(await todo(), antes) }
  await mal(l => { l.gente[0].zz = 1 }, /@Ana_1 tiene «zz»/); await mal(l => { l.cosa = 1 }, /«cosa»/); await mal(l => { l.gente[1].a = 'ANA_1' }, /@ANA_1 está dos veces/); await mal(l => { l.gente[1].n = 1 }, /@leo y @Ana_1 tienen el número 1/)
  await mal(l => { l.gente[2].k = cargo('Puertas', 'Fiscal') }, /«Notario\/a de Puertas», de @nadie, se encarga de lo mismo que uno de @eva/); await mal(l => { delete l.gente[0].c }, /@Ana_1 le falta/); await mal(l => { l.n = 5 }, /@Eva tiene el número 7/)
  const l = COPIA(); l.gente[0].p = 'Madrid'; await assert.rejects(C.mete(l)); assert.equal(await todo(), antes, 'lo que no se mira antes, no lo admite la base')
})

test('comparar dice quién falta, quién sobra y en qué cambia, sin enseñar claves', () => {
  const una = COPIA(), otra = COPIA(); otra.gente.shift(); otra.gente[0].p = '28'; otra.gente[0].s.pop(); otra.gente.push({ a: 'nueva', n: 10, c: clave(1) }); otra.n = 10; otra.hoy.altas.aa++; delete otra.listos.nadie; delete otra.gente[1].o; otra.gente[1].t = '2026-12-28T10:30:00+01:00'
  assert.deepEqual(C.compara(una, otra), ['Falta @Ana_1, el número 1.', '@leo: cambia las sesiones, la provincia.', 'Sobra @nueva, el número 10.', 'El último número era 9 y ahora es 10.', 'Cambian los cargos preparados.', 'Cambian los topes de hoy.'])
})

test('la copia de cada noche: solo con su clave, sin nada de la IP, y las viejas se borran', async t => {
  const pide = c => ruta.GET(new Request('https://ejemplo.test/api/copia', { headers: c ? { authorization: `Bearer ${c}` } : {} })); assert.equal((await pide('undefined')).status, 401, 'sin CRON_SECRET no hay copia que valga')
  t.after(() => { delete process.env.CRON_SECRET }); process.env.CRON_SECRET = 'secreta'; assert.deepEqual([(await pide()).status, (await pide('otra')).status], [401, 401]); assert.equal((await pide('secreta')).status, 500, 'una lista vacía no se guarda')
  await L.entra('ana', '8.8.8.8', clave(1)); const [{ sal }] = await sql`select sal from republica.dias`; for (const [n, dias] of [['copias/lista-2020-01-01.json', 15], ['copias/lista-2020-01-02.json', 13], ['foto-ana', 99]]) { await almacen.put(n, '{}'); almacen.envejece(n, dias) }
  const r = await (await pide('secreta')).json(), nombre = `copias/lista-${new Date().toISOString().slice(0, 10)}.json`; assert.deepEqual(r, { nombre, personas: 1, borradas: 1 }); assert.deepEqual((await C.copias()).map(c => c.pathname), ['copias/lista-2020-01-02.json', nombre]); assert.ok(almacen.lee('foto-ana'))
  const copia = almacen.lee(nombre); assert.ok(!copia.includes(sal)); assert.deepEqual(JSON.parse(copia).hoy, { dia: '', sal: '', altas: {} }); assert.equal((await pide('secreta')).status, 200, 'si Vercel la pide dos veces, no pasa nada')
})

test('restaurar una copia', async () => {
  await C.abre(false); await C.mete(COPIA()); await C.abre(true); const { nombre } = await C.guarda(), buena = await C.vuelca(); almacen.envejece(nombre, 20)
  await L.quita('leo', null); await L.situa('eva', null, '28'); await L.entra('tarde', '8.8.8.8', clave('t')); await assert.rejects(C.restaura(nombre), /abierta/); await C.abre(false); const r = await C.restaura(nombre); assert.equal(r.personas, 4)
  const ahora = await C.vuelca(); assert.deepEqual(C.compara(buena, ahora, { conserva: true }), []); assert.equal(ahora.n, 10, 'el número que se dio después no se vuelve a dar'); assert.equal(Object.values(ahora.hoy.altas).reduce((a, b) => a + b), 3, 'los topes de hoy siguen contando')
  assert.deepEqual((await C.trae(r.antes)).lista.gente.map(g => g.a), ['Ana_1', 'Eva', 'iris', 'tarde'], 'lo que había antes de restaurar se guarda'); assert.ok(almacen.lee(nombre), 'y la que se ha usado no se borra, aunque sea vieja'); await C.abre(true); assert.equal((await L.busca('leo', clave('leo'))).n, 3)
  const eva = (await L.todas()).find(g => g.a === 'Eva'); assert.deepEqual([eva.p, eva.e, eva.et], ['00', 'PT', '2026-12-29T09:00:00.000Z'], 'con su país y desde cuándo está, que es lo que dice quién está al frente de la embajada'); assert.ok(!/frente|abrio/.test(almacen.lee(nombre)))
})

test('las copias llevan quién abrió cada embajada, y no se la dan a quien vive allí ahora', async () => {
  const con = () => ({ ...COPIA(), embajadas: [{ e: 'CH', n: 1, t: '2026-12-01T10:00:00.000Z', a: null, f: [] }, { e: 'PT', n: 3, t: '2026-12-02T10:00:00.000Z', a: 'leo', f: [['leo', '2026-12-02T10:00:00.000Z']] }] }), abrieron = async () => (await C.vuelca()).embajadas.map(x => [x.e, x.n, x.a, +new Date(x.t), x.f.map(([a]) => a).join()]), son = [['CH', 1, null, Date.UTC(2026, 11, 1, 10), ''], ['PT', 3, 'leo', Date.UTC(2026, 11, 2, 10), 'leo']]
  await C.abre(false); await C.mete(con()); assert.deepEqual(await abrieron(), son); assert.deepEqual(C.compara(con(), await C.vuelca()), []); await C.abre(true); const { nombre } = await C.guarda(); await L.quita('leo', null); assert.deepEqual((await abrieron())[1].filter((_, i) => i !== 3), ['PT', 3, null, '']); assert.ok(C.compara(con(), await C.vuelca(), { conserva: true }).some(x => x.startsWith('Cambia una embajada:')))
  await C.abre(false); await C.restaura(nombre); assert.deepEqual(await abrieron(), son); await almacen.put('copias/vieja.json', JSON.stringify(COPIA())); await C.restaura('copias/vieja.json'); assert.deepEqual(await abrieron(), son, 'si la copia es de antes, se quedan las que hay')
  await assert.rejects(C.mete({ ...con(), embajadas: [{ e: 'PT', n: 1, t: '2026-12-02T10:00:00.000Z', a: null, f: [['nadie', '2026-12-02T10:00:00.000Z']] }] }), e => /La embajada PT la abrió o la llevó @nadie/.test(e.mal[0]))
})

test('las copias llevan quién estrenó cada provincia, y con las de antes no se inventa', async () => {
  const T = '2026-12-31T10:00:00.000Z', son = [{ p: '08', t: null, a: null }, { p: '28', t: T, a: 'eva' }, { p: '44', t: T, a: null }], con = () => ({ ...COPIA(), estrenos: son }), hay = async () => (await C.vuelca()).estrenos.map(e => ({ ...e, t: e.t && new Date(e.t).toISOString() })), nombre = 'copias/vieja.json'
  await C.abre(false); await C.mete(con()); assert.deepEqual((await hay()).filter(e => son.some(x => x.p === e.p)), son); const buena = await C.vuelca(); assert.deepEqual(C.compara(buena, await C.vuelca()), []); await C.abre(true); const { nombre: copia } = await C.guarda()
  await L.quita('eva', null); assert.deepEqual((await hay()).find(e => e.p === '28'), { p: '28', t: T, a: null }, 'se borra su nombre'); assert.ok(C.compara(buena, await C.vuelca(), { conserva: true }).includes('Cambia qué provincias se han estrenado, quién o cuándo.')); await C.abre(false); await C.restaura(copia); assert.equal((await hay()).find(e => e.p === '28').a, 'eva')
  // Una de antes, con alguien en una provincia que aquí no está estrenada: vuelve sin nombre, y las demás se quedan como están
  const vieja = COPIA(); vieja.gente[0].p = '50'; delete vieja.gente[1].p; vieja.gente[1].px = '22'; await almacen.put(nombre, JSON.stringify(vieja)); await C.restaura(nombre); assert.deepEqual((await hay()).find(e => e.p === '50'), { p: '50', t: null, a: null }); assert.deepEqual((await hay()).find(e => e.p === '22'), { p: '22', t: null, a: null }, 'también donde solo hay alguien por su perfil de X'); assert.equal((await hay()).find(e => e.p === '28').a, 'eva')
  await assert.rejects(C.mete({ ...con(), estrenos: [{ p: '28', t: T, a: 'nadie' }] }), e => /La provincia 28 la estrenó @nadie/.test(e.mal[0]))
})

test('las copias llevan las postales, y con las de antes se quedan las que hay de quien está', async () => {
  const T = '2026-12-31T23:30:00.000Z', una = { id: 'a'.repeat(24), a: 'leo', b: 'eva', p: '08', e: null, m: 'bar', t: T }, otra = { id: 'b'.repeat(24), a: 'eva', b: 'ana_1', p: '00', e: 'PT', m: 'wifi', t: '2026-12-30T10:00:00.000Z' }, hay = async () => (await C.vuelca()).postales.map(x => ({ ...x, t: new Date(x.t).toISOString() }))
  await C.abre(false); await C.mete({ ...COPIA(), postales: [una, otra] }); assert.deepEqual(await hay(), [otra, una]); assert.deepEqual((await sql`select dia::text as d from republica.postales order by cuando`).map(x => x.d), ['2026-12-30', '2027-01-01'], 'el día, el de aquí')
  await C.abre(true); const buena = await C.vuelca(), { nombre } = await C.guarda(); await L.quita('leo', null); assert.deepEqual(await hay(), [otra]); assert.ok(C.compara(buena, await C.vuelca(), { conserva: true }).includes('Cambian las postales.')); await C.abre(false); await C.restaura(nombre); assert.deepEqual(await hay(), [otra, una])
  const vieja = COPIA(); vieja.gente = vieja.gente.filter(g => g.a !== 'leo'); delete vieja.listos.leo; await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.restaura('copias/vieja.json'); assert.deepEqual(await hay(), [otra])
  await assert.rejects(C.mete({ ...COPIA(), postales: [{ ...una, b: 'nadie' }] }), e => /Una postal es de @leo o para @nadie|@nadie, que no está/.test(e.mal[0]))
})

test('una copia de antes de las embajadas se restaura igual, y deja a cada cual en Localhost', async () => {
  const vieja = COPIA(); delete vieja.gente[2].e; delete vieja.gente[2].et; await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.abre(false); await C.mete(COPIA()); assert.equal((await C.restaura('copias/vieja.json')).personas, 4)
  const eva = (await L.todas()).find(g => g.a === 'Eva'); assert.deepEqual([eva.p, eva.e, eva.et], ['00', undefined, undefined]); assert.deepEqual(C.compara(COPIA(), await C.vuelca()), ['@Eva: cambia el país, desde cuándo está en su embajada.'])
})

test('el programa de administración', async () => {
  const dice = async (...args) => { const l = [], { argv } = process; process.argv = ['node', 'base.mjs', ...args]; console.log = console.error = x => l.push(x); try { await import(`../scripts/base.mjs?${Math.random()}`) } finally { process.argv = argv; console.log = console.error = () => {}; process.exitCode = 0 } return l.join('\n') }
  await C.abre(false); await C.mete(COPIA()); await C.abre(true); assert.match(await dice(), /abierta\. Hay 4 personas y el último número es 9\.[^]*ninguna/); const [, copia] = /(copias\/\S+\.json), con 4 personas/.exec(await dice('guarda')); assert.match(await dice(), /Copias:\n  copias\/lista-/)
  await L.quita('leo', null); assert.match(await dice('mira', copia), /hay 4 personas, y en las tablas, 3 personas\.[^]*Falta @leo, el número 3/); assert.match(await dice('restaura', copia), /Ciérrala antes/); await dice('cierra'); assert.match(await dice('restaura', copia), /4 personas en las tablas/); assert.match(await dice('mira', copia), /Son iguales/)
  await dice('abre'); assert.match(await dice(), /abierta\. Hay 4 personas/); assert.match(await dice('mira', 'copias/otra.json'), /No está copias\/otra\.json/); await assert.rejects(dice('mira'), /Di qué copia/); await assert.rejects(dice('restaura'), /Di qué copia/); await assert.rejects(dice('quema'), /No sé qué es/)
})

test('las migraciones: qué hay puesto, qué falta, y lo que ya está puesto no se toca', async t => {
  const dice = async (...args) => { const l = [], { argv } = process; process.argv = ['node', 'migra.mjs', ...args]; console.log = console.error = x => l.push(x); try { await import(`../db/migra.mjs?${Math.random()}`) } finally { process.argv = argv; console.log = console.error = () => {}; process.exitCode = 0 } return l.join('\n') }
  const limpia = () => sql.unsafe('drop schema if exists control cascade; drop schema if exists supabase_migrations cascade'), sinTablas = () => sql.unsafe('drop schema if exists espera cascade; drop schema if exists republica cascade'), total = readdirSync(new URL('../db/migraciones/', import.meta.url)).length
  // La base de las pruebas ya tiene todas las tablas. Se parte de otra vacía: la misma, sin ellas
  await limpia(); await sinTablas(); t.after(async () => { delete process.env.VERCEL_ENV; await limpia() })
  assert.equal((await dice()).match(/pendiente/g).length, total); assert.match(await dice('publica'), /^Falta VERCEL_ENV/); process.env.VERCEL_ENV = 'preview'; assert.match(await dice('publica'), /no se toca ninguna/); delete process.env.VERCEL_ENV; assert.equal((await dice()).match(/pendiente/g).length, total, 'mirar no cambia nada')
  assert.match(await dice('aplica'), /^Aplicadas: 0001 lista_de_espera, 0002/); assert.equal(await dice('aplica'), 'No falta ninguna.'); assert.equal((await dice()).match(/aplicada el/g).length, total)
  // Al publicar
  await sinTablas(); await limpia(); process.env.VERCEL_ENV = 'production'; try { assert.match(await dice('publica'), /^Aplicadas: 0001/) } finally { delete process.env.VERCEL_ENV }
  // Alguien ha cambiado una que ya estaba, o se ha saltado una
  await sql`update control.migraciones set huella = 'otra' where numero = 1`; assert.match(await dice(), /0001 .*MAL: ha cambiado/); assert.match(await dice('aplica'), /No se ha aplicado nada/)
  await sql`delete from control.migraciones where numero = 1`; assert.match(await dice('aplica'), /0001 lista_de_espera: falta, y ya hay otra posterior/)
  // La de verdad: la 0001 está puesta con el nombre de antes
  await limpia(); await sinTablas(); await sql.unsafe(`create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text); insert into supabase_migrations.schema_migrations (version) values ('20261228180000')`)
  await sql.unsafe(readFileSync(new URL('../db/migraciones/0001_lista_de_espera.sql', import.meta.url), 'utf8')); await sql`insert into espera.personas (arroba, numero, clave, provincia, provincia_x) values ('ana', 1, ${clave(1)}, '28', '08'), ('berto', 2, ${clave(2)}, '28', null), ('carla', 3, ${clave(3)}, '00', null), ('dani', 4, ${clave(4)}, null, '41')`
  assert.match(await dice(), /0001 .*aplicada el 28\/12\/2026\n0002 .*pendiente/); assert.match(await dice('aplica'), /^Aplicadas: 0002/); assert.equal((await sql`select 1 from republica.personas`).length, 4, 'la gente sigue'); assert.deepEqual([...await sql`select * from republica.estrenos order by provincia`], ['28', '41'].map(provincia => ({ provincia, estrenada: null, persona: null })), 'donde ya había gente no se sabe quién la estrenó'); assert.equal(await dice('aplica'), 'No falta ninguna.')
  const [c] = await sql`select relrowsecurity as rls from pg_class where oid = 'control.migraciones'::regclass`; assert.equal(c.rls, true); await C.abre(true)
})
