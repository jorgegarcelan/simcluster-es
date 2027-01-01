// /concursos/papeleta.png: la imagen que enseña X de los concursos, con el que está abierto. Con ?de=, la de ese, y con &candidatura=, la de quien pide el voto, con su diseño. Con &ajena, la misma sin pedirlo y sin marcar
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { abierto, elAbierto, fechas, laDeX } from '../../../lib/servidor/concursos.js'
import { lee } from '../../../lib/servidor/imagenes.js'
import { papeleta, papeletaDe, responde } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET(req) {
  const q = req && new URL(req.url).searchParams, l = await siLlega(fechas), de = q?.get('de'), suyo = de && l?.find(c => c.id === de && abierto(c)), c = suyo || elAbierto(l), v = c && c.id + c.hasta + c.espera
  const x = suyo && await siLlega(() => laDeX(suyo, q.get('candidatura'))), ajena = !!q?.has('ajena')
  if (x) try { return await responde(`candidatura-${x.id}${ajena ? '-ajena' : ''}`, v, async () => papeletaDe(suyo, x, x.imagenes[0] && Buffer.from(await new Response(await lee(x.imagenes[0])).arrayBuffer()), ajena)) } catch (e) { console.error('Papeleta sin su diseño:', e.message) } // sale la del concurso
  return responde(suyo ? `concursos-${de}` : 'concursos', l && (v || 'ninguno'), () => papeleta(c))
}
