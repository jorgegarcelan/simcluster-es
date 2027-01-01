// Todo lo que pasa con tu DNIA, en la portada y en tu perfil: entrar, poner la provincia, sacar el cargo y quitarse. Los componentes solo pintan lo que sale de aquí
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { WEB } from '../../lib/comun/web.js'
import { fallo } from '../comun/participa.js'
import { mismaArroba, oye, pide, yo } from '../comun/sesion.js'

export const NOTAS = {
  alta: 'De X leemos tu arroba, tu foto, tu bio y el número de tu cuenta, y no podemos publicar nada por ti. Una IA externa lee la bio y tuits públicos tuyos para darte el cargo, y no los guardamos. Sales en el mapa con tu foto y tu cargo, firmas la Constitución y cualquiera puede ver tu DNIA.',
  cargo: 'En X, pulsa compartir en el tuit y copia el enlace. Lo lee una IA externa y no lo guardamos.',
}
const NOLEE = 'No se ha podido leer. Prueba otra vez.', FUERA = 'Se ha cerrado tu sesión en este navegador. Entra otra vez con X.'
// Cómo ha ido la vuelta de X: lo dice /api/x/vuelve
const VUELTAS = {
  cancelado: 'No has entrado. X no nos ha dado permiso.',
  perdido: 'No has entrado. Has tardado más de diez minutos o X te ha devuelto a otro navegador. Prueba otra vez en este.',
  tope: 'Hoy ya ha entrado mucha gente. Prueba mañana.',
  cerrado: 'Ahora mismo no se puede entrar con X. Prueba más tarde.',
  parada: 'Ahora mismo no se puede entrar. Quien lleva la web ha parado los cambios. Prueba más tarde.',
  fallo: 'X no responde. Prueba otra vez dentro de un minuto.',
  ajena: 'No has entrado. Aquí tu arroba es de otra cuenta de X, que la usaba antes. Escribe a @jgarcelan y lo arreglamos.',
  vetada: 'No has entrado. Quien lleva la web ha vetado tu cuenta de X. Si crees que es un error, escribe a @jgarcelan.',
}
// Si los cambios están parados, da igual lo que se estuviera haciendo
const dice = (q, texto) => q.error === 'parada' ? fallo(q) : texto
const FALLOS_CARGO = { cargo: 'De ese tuit no ha salido ningún cargo. Prueba con otro.', tope: 'Hoy ya se han leído muchos tuits. Prueba mañana.' }
const ENFOCA = { sitio: 'donde', cargo: 'tuit', quita: 'seguro', '': 'quitarme' } // a dónde va el foco al abrir cada cosa. Sin nada: se ha dicho que no a quitarse
const PRIMER_DIA = Date.UTC(2026, 11, 27, 12) // quien se apuntó ese día no tiene guardada la fecha

// ajena: el DNIA de otra persona, si se llega desde el enlace de su tuit
export function useLista(ajena) {
  // r: lo último que ha dicho el servidor de ti. Sin r, este navegador no sabe quién eres.
  // { a: arroba, n: número, t: cuándo, k: [cargo, por qué], p: provincia, e: país, si vive fuera y lo ha dicho, frente: si es quien está al frente de la embajada de ese país, abrio: las que ha abierto, [[país, cuándo]…], m: sale en el mapa, j: ha entrado con X, jura: [fórmula, cuándo],
  //   sitio: le falta la provincia, ver: su enlace, otro: hay más propuestas, quedan: tuits que puede pegar, busca: faltan por buscar los suyos }
  const [r, ponR] = useState(null), actual = useRef(null)
  const [otra, ponOtra] = useState(ajena), [conocida, ponConocida] = useState(false) // conocida: miras el DNIA de otra persona y ya tienes el tuyo
  const [borrador, ponBorrador] = useState({}) // lo que enseña el DNIA mientras eliges o esperas: { provincia, pais, cargo }
  const [avisos, ponAvisos] = useState({}), avisa = (donde, texto, mal = false) => ponAvisos(a => ({ ...a, [donde]: texto && { texto, mal } }))
  const [cabeza, ponCabeza] = useState('') // lo que sale en lugar del cargo mientras se busca o si falla
  const [dicho, ponDicho] = useState(null)
  const [entrando, ponEntrando] = useState(false) // acaba de volver de X y falta saber quién es
  const [sabe, ponSabe] = useState(false) // si ya ha contestado el servidor. Hasta entonces la cookie puede no estar
  const [abierto, abre] = useState('') // lo que se ha abierto a mano: el formulario de sitio o de cargo, o la pregunta de quita
  const [golpe, ponGolpe] = useState(0) // cada vez que sube, se estampa el sello
  const [recien, ponRecien] = useState('') // la embajada que se acaba de abrir, por su país
  const [ocupado, ponOcupado] = useState(false), enMarcha = useRef(false)

  // El foco se pone después de pintar, cuando ya existe a dónde llevarlo
  const [foco, enfoca] = useState(null)
  useEffect(() => { if (foco) document.getElementById(foco.id)?.focus({ preventScroll: !foco.baja }) }, [foco])

  // ---------- Cambios de estado
  function lleva(q) { // lo que contesta el servidor se suma a lo que había
    const n = { ...actual.current, ...q }; actual.current = n; yo(n)
    ponR(n); ponBorrador({}); ponCabeza(''); abre(''); ponAvisos({})
  }
  function entra(n, nueva) {
    actual.current = null; lleva(n); ponOtra(null); ponEntrando(false); ponDicho(null)
    if (ajena) history.replaceState(null, '', '/perfil') // el enlace era el suyo
    if (nueva) { ponGolpe(g => g + 1); enfoca({ id: 'puesto', mira: true }) }
  }
  function sale(texto) {
    actual.current = null; yo(null)
    ponR(null); ponBorrador({}); ponDicho(null); ponAvisos({ alta: { texto } }); enfoca({ id: 'entra' })
  }
  // Mientras se espera al servidor no se puede pulsar nada más. Si al volver ya no eres la misma persona, no se hace nada
  async function espera(metodo, datos, luego) {
    const a = actual.current?.a; enMarcha.current = true; ponOcupado(true)
    let q = [false, {}]; try { q = await pide(metodo, { ...(a && { arroba: a }), ...datos }) } catch { /* sin red */ }
    enMarcha.current = false; ponOcupado(false)
    if (actual.current?.a !== a) return
    return q[1].error === 'fuera' ? sale(FUERA) : luego(...q)
  }

  // ---------- Lo que se puede hacer
  // Pide un cargo y lo sella. mientras: lo que pone el DNIA hasta que llega
  const consigue = (que, mientras, bien, mal) => {
    if (mientras) ponBorrador({ cargo: mientras })
    return espera('PUT', que, (ok, q) => {
      if (!ok || !q.k) { ponBorrador({}); return mal(q) }
      lleva({ ...q, busca: false }); ponGolpe(g => g + 1); bien?.()
    })
  }
  function buscaMios() { // al poner la provincia se buscan tuits tuyos; si no sale nada, se pide el enlace de uno
    ponCabeza('Buscando tuits públicos tuyos. Puede tardar medio minuto.')
    return consigue({ busca: true }, 'Buscando tus tuits…', null, q => { lleva({ busca: false }); ponCabeza(dice(q, 'No hemos podido leer tuits tuyos.')) })
  }
  const leeTuit = enlace => {
    avisa('cargo', 'Leyendo el tuit. Tarda unos segundos.')
    return consigue({ enlace }, 'Leyendo tu tuit…', () => enfoca({ id: 'puesto', mira: true }), q => avisa('cargo', q.dice ?? FALLOS_CARGO[q.error] ?? dice(q, NOLEE), true))
  }
  const otroCargo = () => consigue({ otro: true }, '', () => enfoca({ id: 'otro' }), q => avisa('otro', dice(q, 'No se ha podido cambiar. Prueba otra vez.'), true))
  const situa = ({ provincia, pais }) => {
    const antes = actual.current?.abrio ?? []; avisa('sitio')
    return espera('PUT', { provincia, pais }, (ok, q) => {
      if (!ok) return avisa('sitio', { provincia: 'Elige tu provincia.', pais: 'Ese país no está en la lista. Elige otro o déjalo sin decir.' }[q.error] ?? fallo(q), true)
      lleva(q); ponRecien(q.abrio?.some(([e]) => e === q.e) && !antes.some(([e]) => e === q.e) ? q.e : ''); enfoca({ id: 'puesto', mira: true }); if (q.busca) return buscaMios()
    })
  }
  const jura = cual => { avisa('jura'); return espera('PUT', { jura: cual }, (ok, q) => ok ? lleva(q) : avisa('jura', fallo(q), true)) }
  const muestra = mapa => espera('PUT', { mapa }, (ok, q) => ok ? lleva(q) : avisa('mapa', fallo(q), true))
  const quita = () => espera('DELETE', {}, (ok, q) => q.quitada ? sale('Ya no estás en la lista.') : avisa('quita', dice(q, 'No se ha podido quitar. Recarga la página y prueba otra vez.'), true))
  // Abre X con el tuit escrito. El enlace es el de esa persona, así que debajo sale su DNIA sin adjuntar nada
  const cuenta = () => {
    const web = WEB + (r.ver ?? ''), cc = mismaArroba(r.a, 'jgarcelan') ? '' : '\n\ncc @jgarcelan'
    const texto = r.k
      ? `Mi cargo en la República del Simcluster: ${r.k[0]}.\n\nVoy de número ${r.n} en la lista. Saca tu DNIA: ${web}`
      : `Ya tengo mi DNIA de la República del Simcluster y voy de número ${r.n} en la lista.\n\nSaca el tuyo: ${web}`
    const href = 'https://x.com/intent/post?' + new URLSearchParams({ text: texto + cc })
    window.open(href, '_blank', 'noopener'); ponDicho(<a href={href} target="_blank" rel="noopener">Si no se ha abierto X, pulsa aquí</a>)
  }

  // ---------- Al abrir la página: primero, lo que recuerda el navegador; después, lo que dice el servidor
  const vuelta = useRef('') // cómo ha ido lo de X, si se viene de allí
  useLayoutEffect(() => {
    const [, x] = /^#x=(\w+)$/.exec(location.hash) ?? []; if (x) { vuelta.current = x; history.replaceState(null, '', location.pathname) }
    if (vuelta.current === 'bien') { yo(null); return ponEntrando(true) } // lo que recordaba el navegador puede ser de otra cuenta
    const g = yo()
    if (g && ajena && !mismaArroba(ajena.a, g.a)) ponConocida(true)
    else if (g) entra(g)
    if (vuelta.current) { const texto = VUELTAS[vuelta.current] ?? VUELTAS.fallo; if (g) ponDicho(texto); else avisa('alta', texto, true) }
  }, [])
  useEffect(() => {
    let vale = true; const g = yo(), nueva = vuelta.current === 'bien', mal = () => { if (vale && nueva) { ponEntrando(false); avisa('alta', VUELTAS.fallo, true) } }
    // Quien se apuntó antes de que hubiera cookie manda su clave y la recibe ahora
    ;(g?.clave ? pide('PUT', { arroba: g.a }) : pide('GET')).then(([ok, q]) => {
      if (!vale) return
      const a = q.a ?? (ok && g?.clave ? g.a : null), deOtra = ajena && !mismaArroba(ajena.a, a ?? g?.a)
      if (q.error === 'fuera' || (ok && !a)) { // el servidor ya no te conoce
        if (!g) return mal()
        if (deOtra) { yo(null); ponConocida(false) } else sale(FUERA)
        return
      }
      if (!ok) return mal()
      if (enMarcha.current || document.activeElement?.closest('form') || yo()?.a !== g?.a) return
      const n = { ...g, ...q, a }
      if (deOtra) { yo(n); ponConocida(true) } else if (g) lleva(n); else entra(n, nueva)
    }).catch(mal).finally(() => { if (vale) ponSabe(true) })
    return () => { vale = false }
  }, [])

  // La sesión se cierra desde la barra, o en otra pestaña
  useEffect(() => oye(() => { if (yo()) return; ponConocida(false); if (actual.current) sale('Has cerrado la sesión.') }), [])

  // La imagen que enseña X se pide ya, para que esté hecha cuando la necesite
  const ver = r?.ver; useEffect(() => { if (ver) new Image().src = ver.replace('?', '/dnia.png?') }, [ver])

  // Lo que se dibuja en el DNIA
  const d = useMemo(() => {
    const de = r ?? otra; if (!de) return borrador
    return { arroba: de.a, numero: de.n, fecha: +new Date(de.t ?? PRIMER_DIA), cargo: borrador.cargo ?? de.k?.[0], provincia: borrador.provincia ?? de.p, pais: borrador.pais ?? de.e, sellado: de.j, ver: de.ver }
  }, [r, otra, borrador])

  return {
    r, otra, conocida, entrando, sabe, d, golpe, foco, ocupado, avisos, cabeza, dicho, abierto, recien, buscando: !!borrador.cargo,
    escribe: ponBorrador, abre: que => { abre(que); enfoca({ id: ENFOCA[que], baja: true }) },
    buscaMios, leeTuit, otroCargo, situa, jura, muestra, quita, cuenta,
  }
}
