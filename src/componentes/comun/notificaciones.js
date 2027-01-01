// Lo que este navegador recuerda de las notificaciones: cuándo se entró, qué se ha dicho ya y si se han silenciado. Las reglas están en src/lib/comun/notificaciones.js
import { useSyncExternalStore } from 'react'
import { dicha, visita } from '../../lib/comun/notificaciones.js'

const oyen = new Set()
let aparte = null // lo mismo, por si el navegador no deja guardar
export const memoria = () => { try { return JSON.parse(localStorage.notificaciones) } catch { return aparte } }
function guarda(v) { aparte = v; try { localStorage.notificaciones = JSON.stringify(v) } catch { /* se puede seguir */ } for (const f of oyen) f() }

export const entra = g => guarda(visita(memoria(), g))
export const apunta = x => guarda(dicha(memoria(), x))
export const silencia = calla => guarda({ ...memoria(), calla })
export const useCalla = () => useSyncExternalStore(f => { oyen.add(f); return () => oyen.delete(f) }, () => !!memoria()?.calla, () => false)
