import { useEffect, useRef, useState } from 'react'

const lee = () => { try { return JSON.parse(localStorage.mirado) } catch { return {} } }

// Lo que ha llegado a cada sección desde la última vez que se miró. Hasta dónde se ha mirado se guarda en este navegador, y de ahí no sale. En uno nuevo se empieza de cero, sin nada por mirar
// llega: cuándo ha llegado lo de cada una, de lo más nuevo a lo más viejo, o nada mientras se carga. aqui: la sección que se ve, que con eso queda mirada
// Devuelve cuántas hay por sección y si algo de esta es nuevo. Lo que lo era al abrirla sigue señalado hasta que se sale
export function useNuevo(llega, aqui) {
  const alAbrir = useRef(null), [antes, ponAntes] = useState(null)
  useEffect(() => {
    if (!llega) return
    const ya = lee(), hasta = s => llega[s][0] ?? new Date().toISOString(), a = alAbrir.current ??= Object.fromEntries(Object.keys(llega).map(s => [s, ya[s] ?? hasta(s)]))
    ponAntes(a); try { localStorage.mirado = JSON.stringify({ ...a, ...ya, ...(llega[aqui]?.length && { [aqui]: llega[aqui][0] }) }) } catch { /* se verá otra vez como nuevo */ }
  }, [llega])
  return { cuantas: s => antes && s !== aqui && llega?.[s] ? llega[s].filter(t => t > antes[s]).length : 0, esNuevo: x => !!antes && x.t > antes[aqui] }
}
