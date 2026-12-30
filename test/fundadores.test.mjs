// Los fundadores: quién sale, en qué orden y qué pasa si GitHub no contesta
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { vacia } from './base.mjs'
import * as almacen from '../desarrollo/almacen.mjs'
import { pega } from '../desarrollo/pega.mjs'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/concursos.js'), { GET } = await import('../src/app/api/fundadores/route.js'), { IDEA, PRIMERO } = await import('../src/lib/servidor/fundadores.js'), { CONCURSOS } = await import('../src/lib/comun/concursos.js'), [moneda] = CONCURSOS; delete moneda.desde; delete moneda.aplazado // sin aplazar, para que se pueda votar
console.error = () => {}
const dia = n => `2026-12-${n}T10:00:00Z`, deGithub = (login, type = 'User') => ({ login, type, avatar_url: `https://avatars.test/${login}` })
const cambio = (quien, message, n) => ({ author: quien && deGithub(quien, quien.endsWith('[bot]') ? 'Bot' : 'User'), commit: { message, author: { date: dia(n) } } })
const aviso = (quien, provincia, n, mas) => ({ user: deGithub(quien), title: `Provincia: ${provincia}`, state_reason: 'completed', closed_at: dia(n), closed_by: deGithub('zoe'), ...mas })
beforeEach(async () => { almacen.vacia(); await vacia(); pega.github = { commits: [], issues: [] }; for (const c of CONCURSOS) { c.hasta = new Date(Date.now() + 864e5).toISOString(); delete c.gano } })

const pide = async () => { const r = await GET(); return { c: r.status, cache: r.headers.get('cache-control'), ...await r.json() } }
const otros = async () => (await pide()).fundadores.filter(f => f.url !== IDEA.url), salen = async () => (await otros()).map(f => [f.a, f.hizo, f.mas]) // la idea sale siempre, y tiene su prueba

test('salen por orden de llegada, una vez cada persona, con lo primero que hizo', async () => {
  // GitHub da los cambios del último al primero
  pega.github.commits = [cambio('ana', 'Arregla el mapa', 24), cambio('berto', 'Añade Ceuta (#12)\n\nCo-Authored-By: alguien', 22), cambio('ana', 'Abre el repositorio', 20)]; pega.github.issues = [aviso('carla', 'Teruel', 21)]
  assert.deepEqual(await salen(), [['ana', 'Abre el repositorio', 1], ['carla', 'Rebautiza Teruel', 0], ['berto', 'Añade Ceuta', 0]])
  const [ana] = (await pide()).fundadores; assert.deepEqual([ana.url, ana.foto], ['https://github.com/ana', 'https://avatars.test/ana'])
})

test('la idea va en su fecha, y con la foto del mapa solo mientras salga en él', async () => {
  pega.github.commits = [cambio('ana', 'Arregla el mapa', 24), cambio('berto', 'Añade Ceuta', 20)]; const idea = async () => { const l = (await pide()).fundadores; assert.deepEqual(l.map(f => f.a), ['berto', IDEA.a, 'ana']); return l[1] }
  assert.deepEqual(await idea(), { ...IDEA, mas: 0 }, 'sin estar en la lista, sin foto')
  await L.apunta(IDEA.a); assert.match((await idea()).foto, new RegExp(`^/u/${IDEA.a}-[^/?]+/foto$`)); await L.muestra(IDEA.a, null, false); assert.equal((await idea()).foto, undefined)
})

test('quien la empezó va el primero, con su arroba de X y no con la de GitHub', async () => {
  pega.github.commits = [cambio(PRIMERO.github, 'Arregla el mapa', 25), cambio('berto', 'Añade Ceuta', 20), cambio(PRIMERO.github, 'Abre el repositorio', 24)]; const [suyo, ...l] = (await pide()).fundadores
  assert.deepEqual([suyo.a, suyo.url, suyo.hizo, suyo.mas], [PRIMERO.a, PRIMERO.url, 'Abre el repositorio', 1]); assert.deepEqual(l.map(f => f.a), ['berto', IDEA.a])
})

test('no salen los robots, ni un cambio sin cuenta, ni un aviso que no se aceptó', async () => {
  pega.github.commits = [cambio('dependabot[bot]', 'Sube una versión', 20), cambio(null, 'Desde un correo sin cuenta', 20)]
  pega.github.issues = [aviso('ana', 'Soria', 21, { state_reason: 'not_planned' }), aviso('berto', 'Soria', 21, { pull_request: {} }), aviso('carla', 'Soria', 21)]
  assert.deepEqual(await salen(), [['carla', 'Rebautiza Soria', 0]])
})

test('un aviso que cierra quien lo abrió no cuenta, y su texto no sale en la web', async () => {
  pega.github.issues = [aviso('ana', 'Soria', 20, { closed_by: deGithub('ana') }), aviso('berto', 'Soria', 21, { closed_by: null }), aviso('carla', 'compra en mi tienda', 22), aviso('demo_lola', 'Álav.ai', 23)]
  assert.deepEqual(await salen(), [['carla', 'Rebautiza una provincia', 0], ['demo_lola', 'Rebautiza Álava', 0]])
})

test('quien gana un concurso entra cuando se cierra, con el enlace de su DNIA', async () => {
  const clave = a => createHash('md5').update(a).digest('hex'); for (const a of ['jefa', 'ana', 'berto']) await L.entra(a, null, clave(a))
  const { id } = await C.presenta('ana', clave('ana'), { concurso: 'moneda', texto: 'El duro' }, 'local'); await C.vota('berto', clave('berto'), id, true); assert.deepEqual(await salen(), [], 'mientras se vota, no')
  Object.assign(moneda, { desde: new Date(Date.now() + 36e5).toISOString(), aplazado: true }); assert.deepEqual(await salen(), [], 'ni mientras está aplazado'); delete moneda.desde; delete moneda.aplazado
  moneda.hasta = new Date(Date.now() - 1000).toISOString(); const [ana, ...nadie] = await otros(); assert.deepEqual([ana.a, ana.hizo, nadie], ['ana', `${moneda.titulo}: «El duro»`, []]); assert.match(ana.url, /^\/u\/ana-/)
  // Puede haber otra persona con ese nombre en GitHub
  pega.github.commits = [cambio('ana', 'Abre el repositorio', 20)]; assert.equal((await salen()).length, 2)
  moneda.gano = 'El duro'; await L.quita('ana', clave('ana')); assert.deepEqual(await salen(), [['ana', 'Abre el repositorio', 0]], 'quien se va de la lista deja de salir')
})

test('se guarda una hora, y si GitHub no contesta se dice', async () => {
  assert.match((await pide()).cache, /s-maxage=3600/); pega.github = null; assert.deepEqual(await pide(), { c: 500, cache: 'no-store', error: 'leer' })
})
