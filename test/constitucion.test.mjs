// Compartir un artículo de la Constitución: qué se cuenta, a dónde lleva y qué enseña X
import test from 'node:test'
import assert from 'node:assert/strict'
import './pinta.mjs'

const { comparte } = await import('../src/componentes/constitucion/comparte.js'), { TEXTOS } = await import('../src/componentes/constitucion/articulos.jsx'), { ARTICULOS } = await import('../src/lib/comun/constitucion.js'), { pesa } = await import('../src/lib/comun/ideas.js')
const pagina = await import('../src/app/constitucion/[articulo]/page.jsx'), cuenta = x => new URL(comparte(x)).searchParams.get('text')

test('cada artículo se comparte con su número, un apartado entero y su propia dirección, y cabe en un tuit', () => {
  for (const x of ARTICULOS) {
    const t = cuenta(x), [dice, enlace] = t.split(/(?=https:)/), { concurso, dice: suyo } = TEXTOS[x.id]; assert.equal(enlace, `https://republicadelsimcluster.tech/constitucion/${x.id}`); assert.ok(pesa(dice) + 23 <= 280, x.id); assert.match(t, new RegExp(`[Aa]rtículo ${x.n}, `)); assert.doesNotMatch(t, /undefined|\[object|@/, x.id)
    const cita = t.match(/«(.+)»/)?.[1]; if (concurso) assert.match(t, /sale de un concurso/); else if (suyo.every(d => d.falta)) assert.match(t, /sigue a lápiz/); else assert.ok(suyo.includes(cita), `${x.id}: no es lo que dice el artículo`)
  }
})

test('la dirección de un artículo dice cuál es, y para Google es la Constitución', async () => {
  assert.deepEqual(pagina.generateStaticParams().map(p => p.articulo), ARTICULOS.map(x => x.id)); assert.equal(pagina.dynamicParams, false, 'uno que no está no tiene página')
  for (const { id, n } of ARTICULOS) { const m = await pagina.generateMetadata({ params: Promise.resolve({ articulo: id }) }); assert.match(m.openGraph.title, new RegExp(`^Artículo ${n}, `)); assert.ok(m.description.length > 10, id); assert.equal(m.openGraph.url, `/constitucion/${id}`); assert.equal(m.alternates.canonical, '/constitucion'); assert.match(m.openGraph.images[0].url, /^\/constitucion\/tapa\.png/) }
})
