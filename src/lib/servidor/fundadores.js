// Los fundadores de la República: primero quien la empezó y después quien ha dejado algo hecho, en el orden en que llegó. El código y los nombres de las provincias salen de GitHub; los artículos de la Constitución, de los concursos que ya se han cerrado. La idea, que es de antes, va escrita aquí
import { concurso, primera } from '../comun/concursos.js'
import { PROVINCIAS } from '../comun/provincias.js'
import * as base from './base.js'
import { concursos } from './concursos.js'
import { autores } from './participa.js'

const REPO = 'https://api.github.com/repos/jorgegarcelan/simcluster-es', PAGINAS = 10
async function github(ruta) {
  const l = []
  for (let n = 1; n <= PAGINAS; n++) {
    const r = await fetch(`${REPO}/${ruta}&per_page=100&page=${n}`, { headers: { accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`GitHub ha contestado ${r.status}`)
    const suyos = await r.json(); l.push(...suyos); if (suyos.length < 100) break
  }
  return l
}
const corto = t => t.length > 90 ? `${t.slice(0, 89).trimEnd()}…` : t
const de = (u, hizo, t) => u?.type === 'User' ? [{ ...(u.login === PRIMERO.github ? { a: PRIMERO.a, url: PRIMERO.url } : { a: u.login, url: `https://github.com/${u.login}` }), foto: u.avatar_url, hizo: corto(hizo), t }] : [] // los robots no fundan nada

// Cualquiera puede cerrar su propio aviso y cambiarle el título cuando quiera. Por eso solo cuenta el que cierra otra persona, que para eso necesita permiso, y del título solo se saca de qué provincia va
const aceptado = n => !n.pull_request && n.state_reason === 'completed' && !!n.closed_by && n.closed_by.login !== n.user?.login
const rebautiza = t => `Rebautiza ${Object.values(PROVINCIAS).find(p => p.slice(0, 2).some(x => t.toLowerCase().includes(x.toLowerCase())))?.[0] ?? 'una provincia'}`

// Quien la empezó. En GitHub tiene otro nombre, y aquí sale con su arroba de X, que es la que se conoce
export const PRIMERO = { github: 'jorgegarcelan', a: 'jgarcelan', url: 'https://x.com/jgarcelan' }
const esPrimero = x => x.a === PRIMERO.a
// El tuit con el DNI open source del que sale todo esto. La foto, si está en el mapa, es la suya de la lista
export const IDEA = { a: 'alvarombt', url: 'https://x.com/alvarombt/status/2135344853630259272', hizo: 'Publica el DNI open source del que sale la idea', t: '2026-12-22T12:01:00.551Z' }
const fotoDeLaIdea = async () => { const g = autores(await base.lee(sql => sql`select * from republica.gente where id = ${IDEA.a}`)).get(IDEA.a); return g?.ver && `${g.ver.split('?')[0]}/foto` }

// { a: nombre, url: su perfil, foto, hizo: lo primero que hizo, mas: cuántas cosas más, t: cuándo }
export async function fundadores() {
  const [cambios, nombres, votados, foto] = await Promise.all([github('commits?sha=main'), github('issues?state=closed&labels=provincias'), concursos(), fotoDeLaIdea()])
  const l = [
    IDEA,
    ...cambios.flatMap(c => de(c.author, c.commit.message.split('\n')[0].replace(/ \(#\d+\)$/, ''), c.commit.author.date)),
    ...nombres.filter(aceptado).flatMap(n => de(n.user, rebautiza(n.title), n.closed_at)),
    ...votados.filter(v => !v.abierto).flatMap(v => { const c = concurso(v.id, votados), g = primera(c, v.candidaturas); return g?.a ? [{ a: g.a, url: g.ver, hizo: corto(`${c.titulo}: «${g.texto}»`), t: new Date(c.hasta).toISOString() }] : [] }),
  ].toSorted((x, y) => esPrimero(y) - esPrimero(x) || new Date(x.t) - new Date(y.t))
  return [...Map.groupBy(l, x => esPrimero(x) ? 'primero' : `${x.foto ? 'github' : 'x'} ${x.a.toLowerCase()}`).values()].map(([x, ...mas]) => ({ ...x, ...(x === IDEA && foto && { foto }), mas: mas.length }))
}

// Cuántos avisos hay abiertos: la deuda técnica del panel. En GitHub una PR también es un aviso, y aquí no cuenta. Si no contesta, se queda sin definir y el panel no la enseña
export const deuda = async () => { try { return (await github('issues?state=open')).filter(n => !n.pull_request).length } catch (e) { console.error(e) } }
