// Qué hay de nuevo en los concursos para quien mira. Sale de lo que contesta /api/concursos y de lo que ese navegador vio la última vez, así que no se guarda nada en el servidor
import { cierra, concurso, primera } from './concursos.js'

const PRISA = 2 * 864e5 // desde dos días antes de cerrarse, se avisa otra vez a quien no ha votado

// concursos: con ?mias, si ha entrado con X. visto: { concurso: lo que devolvió «mirado» la última vez }
// Devuelve [{ id, que, concurso, texto, falta, suyo }]. El id cambia cuando cambia lo que cuenta, y entonces vuelve a contar como nuevo. falta: sigue ahí hasta que se hace. suyo: si va de su candidatura
export function avisos(concursos, { dentro = false, visto = {}, ahora = Date.now() } = {}) {
  return concursos.flatMap(({ id, abierto, espera, candidaturas: l }) => {
    const c = concurso(id, concursos), antes = visto[id], sale = [], di = (que, texto, { falta = false, suyo = false } = {}) => sale.push({ id: `${que}:${id}`, que: que.split('-')[0], concurso: id, texto, falta, suyo }); if (!c) return []
    if (!abierto) { const va = primera(c, l); if (va) di('gana', va.mia ? `Has ganado con «${va.texto}».` : `Ha ganado «${va.texto}».`, { suyo: va.mia }); return sale }

    const mia = l.find(x => x.mia), deOtras = l.filter(x => !x.mia), mas = (mia?.votos ?? 0) - (antes?.votos ?? 0), nuevas = antes?.hasta ? deOtras.filter(x => x.t > antes.hasta).length : 0
    if (mas > 0) di(`votos-${mia.votos}`, `«${mia.texto}» tiene ${mas === 1 ? 'un voto más' : `${mas} votos más`}.`, { suyo: true })
    if (nuevas) di(`nuevas-${ultima(l)}`, nuevas === 1 ? 'Se ha presentado una candidatura más.' : `Se han presentado ${nuevas} candidaturas más.`)
    if (espera) return sale // todavía no hay nada que votar
    if (dentro && deOtras.length) { if (!l.some(x => x.votada)) new Date(c.hasta) - ahora < PRISA ? di('cierra', `Se cierra el ${cierra(c)} y te falta votar.`, { falta: true }) : di('vota', 'Te falta votar.', { falta: true }) }
    else if (!mia) di('abierto', 'Está abierto.', { falta: true })
    return sale
  })
}

const ultima = l => l.map(x => x.t).sort().at(-1) ?? ''
// Lo que hay que recordar de un concurso cuando se acaba de mirar. suyos: sus avisos de ese momento
export const mirado = ({ candidaturas: l }, suyos) => ({ hasta: ultima(l) || new Date(0).toISOString(), votos: l.find(x => x.mia)?.votos ?? 0, ids: suyos.map(x => x.id) })
