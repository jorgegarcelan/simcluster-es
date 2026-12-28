import { useEffect, useState } from 'react'

// La foto de alguien, para dibujarla: la que guarda el servidor y, si no la tiene, la de Unavatar. Mientras llega, o si no hay ninguna, undefined
// ver: su enlace. suelta: false para no preguntar a Unavatar, que tiene cupo, cuando son muchas
export function useFoto(a, ver, suelta = true) {
  const [foto, pon] = useState(null), ruta = ver?.split('?')[0]
  useEffect(() => {
    if (!a) return
    let vale = true
    ;(async () => {
      for (const u of [ruta && `${ruta}/foto`, suelta && `https://unavatar.io/x/${a}?fallback=false`]) try {
        const r = u && await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r?.ok) continue
        const imagen = await createImageBitmap(await r.blob()); if (vale) pon({ a, imagen })
        return
      } catch { /* sin cupo o sin red */ }
    })()
    return () => { vale = false }
  }, [a, ruta, suelta])
  return foto && foto.a === a ? foto.imagen : undefined
}
