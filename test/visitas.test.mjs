// Lo que se manda a Vercel al contar una visita
import test from 'node:test'
import assert from 'node:assert/strict'
import { anonima, cual } from '../src/componentes/comun/visitas.js'

const W = 'https://republicadelsimcluster.tech', va = url => anonima({ type: 'pageview', url: W + url })

test('de una visita solo se cuenta la página, y nunca de quién es un pasaporte a quién se cita ni qué postal se abre', () => {
  assert.deepEqual(va('/mapa'), { type: 'pageview', url: `${W}/mapa` }); assert.equal(va('/').url, `${W}/`)
  for (const url of ['/mapa?p=28', '/mapa#ana', '/mapa?de=ana#x=entra']) assert.equal(va(url).url, `${W}/mapa`)
  for (const url of ['/u/ana-0a1b2c3d', '/u/ana%2D0a1b2c3d', '/u/ana-0a1b2c3d/no/existe', '/u/ana?x=1#ana']) assert.equal(va(url).url, `${W}/u/[u]`)
  for (const url of ['/citaciones/ana', '/citaciones/ana?por=demo', '/citaciones/ana/no/existe']) assert.equal(va(url).url, `${W}/citaciones/[a]`); assert.equal(va('/citaciones?a=ana').url, `${W}/citaciones`)
  for (const url of ['/postales/0a1b2c3d4e5f0a1b2c3d4e5f', '/postales/0a1b2c3d4e5f0a1b2c3d4e5f/x?a=1']) assert.equal(va(url).url, `${W}/postales/[id]`); assert.equal(va('/postales?a=ana').url, `${W}/postales`)
  for (const url of ['/administracion', '/administracion/equipo?busca=ana']) assert.equal(va(url), null)
  assert.equal(cual('/u/ana-0a1b2c3d/no/existe'), '/u/[u]'); assert.equal(cual('/ideas'), '/ideas')
})
