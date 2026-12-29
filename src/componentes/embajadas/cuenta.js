import { embajada, ruta } from '../../lib/comun/embajadas.js'
import { WEB } from '../../lib/comun/web.js'

const enX = (e, texto) => 'https://x.com/intent/post?' + new URLSearchParams({ text: `${texto}\n\nRepública del Simcluster: ${WEB}${ruta(e)}` })
// Lo que cuenta en X quien ha abierto una embajada, y lo que puede contar cualquiera de ella
export const heAbierto = e => enX(e, `He abierto la embajada de la República en ${embajada(e)}.`)
export const buscaGente = (e, abierta) => enX(e, `La embajada de la República en ${embajada(e)} ${abierta ? 'está abierta' : 'está sin abrir'}. ¿Conoces a alguien que viva allí?`)
