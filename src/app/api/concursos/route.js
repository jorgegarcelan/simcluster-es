// Los concursos: ver las candidaturas, presentarse, votar y retirar la propia
import { concursos, presenta, retira, vota } from '../../../lib/servidor/concursos.js'
import { sesion } from '../../../lib/servidor/galletas.js'
import { busca } from '../../../lib/servidor/lista.js'
import { atiende, json, modera, PUBLICA } from '../../../lib/servidor/participa.js'

// Quien ha entrado pide la suya con ?mias, que no se guarda en ningún sitio
export async function GET(pet) {
  try {
    if (!new URL(pet.url).searchParams.has('mias')) return json(200, { concursos: await concursos() }, PUBLICA)
    const { a, clave } = sesion(pet), g = a && await busca(a, clave); return g?.j ? json(200, { yo: g.a, modera: modera(g.n), concursos: await concursos(g.a) }) : json(200, { concursos: await concursos() })
  } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}

const cual = d => String(d.id ?? '')
export const POST = atiende((a, clave, d, ip) => presenta(a, clave, d, ip))
export const PUT = atiende((a, clave, d, ip) => vota(a, clave, cual(d), d.voto === true, ip))
export const DELETE = atiende((a, clave, d) => retira(a, clave, cual(d)))
