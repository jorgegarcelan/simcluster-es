// Las ideas para el país: verlas, proponer, firmar y retirar
import { sesion } from '../../../lib/servidor/galletas.js'
import { firma, ideas, propone, retira } from '../../../lib/servidor/ideas.js'
import { busca } from '../../../lib/servidor/lista.js'
import { atiende, json, modera, PUBLICA } from '../../../lib/servidor/participa.js'

// Quien ha entrado pide la suya con ?mias, que no se guarda en ningún sitio
export async function GET(pet) {
  try {
    if (!new URL(pet.url).searchParams.has('mias')) return json(200, { ideas: await ideas() }, PUBLICA)
    const { a, clave } = sesion(pet), g = a && await busca(a, clave); return g?.j ? json(200, { yo: g.a, modera: modera(g.n), ideas: await ideas(g.a) }) : json(200, { ideas: await ideas() })
  } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}

const cual = d => String(d.id ?? '')
export const POST = atiende((a, clave, d, ip) => propone(a, clave, d, ip))
export const PUT = atiende((a, clave, d, ip) => firma(a, clave, cual(d), d.firma === true, ip))
export const DELETE = atiende((a, clave, d) => retira(a, clave, cual(d)))
