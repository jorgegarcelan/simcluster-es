import { useEffect, useRef } from 'react'
// Pone la clase «visto» en cuanto el elemento entra en la pantalla, y ya no la quita. Lo que queda por encima cuenta como visto, por si se llega de un salto
export function useVisto(abajo = '18%') {
  const ref = useRef(null)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ref.current?.classList.add('visto'); o.disconnect() } }, { rootMargin: `99999px 0px -${abajo} 0px` }); o.observe(ref.current)
    return () => o.disconnect()
  }, [abajo])
  return ref
}
