// La vuelta de X. Si dice quién es, abre la sesión en este navegador. A la página se le cuenta cómo ha ido detrás de #x=, que no llega a ningún registro. Si ha ido bien se vuelve a donde se estaba; si no, a la portada, que es la que dice qué ha pasado
import { randomBytes } from 'node:crypto'
import { esMotivo } from '../../../../lib/comun/citaciones.js'
import { seVuelve } from '../../../../lib/comun/vuelta.js'
import { ponFoto } from '../../../../lib/servidor/foto.js'
import { abre, abrePanel, conBio, sale, sesion, viaje } from '../../../../lib/servidor/galletas.js'
import { arroba, entra, turnoEntra, turnoVuelve } from '../../../../lib/servidor/lista.js'
import { quien } from '../../../../lib/servidor/x.js'

export const maxDuration = 60

export async function GET(pet) {
  const q = new URL(pet.url).searchParams, { estado, secreto, por } = viaje(pet), ip = pet.headers.get('x-real-ip') ?? 'local'
  const casa = (como, ...cookies) => {
    const h = new Headers({ location: `${como === 'bien' && seVuelve(por) ? por : '/'}#x=${como}`, 'cache-control': 'no-store' }); h.append('set-cookie', sale('', pet)); for (const c of cookies) h.append('set-cookie', c)
    return new Response(null, { status: 303, headers: h })
  }
  if (q.get('error')) return casa('cancelado')
  if (!estado || q.get('state') !== estado || !q.get('code')) return casa('perdido') // ha tardado mucho, ha vuelto a otro navegador o no salió de aquí
  try {
    if (!(await turnoVuelve(ip)).bien) return casa('tope')
    const yo = await quien(q.get('code'), secreto, pet, async () => (await turnoEntra(ip)).bien); if (!yo) return casa('tope')
    const { bio, foto, cuenta } = yo, a = arroba(yo.a); if (!a || !cuenta) throw new Error('X no ha dicho qué cuenta es')
    const s = sesion(pet), clave = s.a?.toLowerCase() === a.toLowerCase() ? s.clave : randomBytes(16).toString('hex'), r = await entra(a, ip, clave, cuenta, esMotivo(por) ? por : null)
    if (r.tope) return casa('tope'); if (r.ajena) return casa('ajena'); if (r.vetada) return casa('vetada')
    await ponFoto(r.a, foto); return casa('bien', abre(r.a, clave, pet), abrePanel('', '', pet), conBio(r.a, bio, pet)) // la del panel podía ser de otra cuenta. Si esta tiene un rol, se la pone /api/lista
  } catch (e) { if (e.cerrada) return casa('parada'); console.error('No se ha podido entrar con X:', e.message); return casa('fallo') }
}
