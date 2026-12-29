// Los fundadores de la República: quien ha dejado algo hecho, en el orden en que llegó. El código y los nombres de las provincias salen de GitHub; los artículos de la Constitución, de los concursos que ya se han cerrado
import { concurso, primera } from '../comun/concursos.js'
import { PROVINCIAS } from '../comun/provincias.js'
import { concursos } from './concursos.js'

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
const de = (u, hizo, t) => u?.type === 'User' ? [{ a: u.login, url: `https://github.com/${u.login}`, foto: u.avatar_url, hizo: corto(hizo), t }] : [] // los robots no fundan nada

// Cualquiera puede cerrar su propio aviso y cambiarle el título cuando quiera. Por eso solo cuenta el que cierra otra persona, que para eso necesita permiso, y del título solo se saca de qué provincia va
const aceptado = n => !n.pull_request && n.state_reason === 'completed' && !!n.closed_by && n.closed_by.login !== n.user?.login
const rebautiza = t => `Rebautiza ${Object.values(PROVINCIAS).find(p => p.slice(0, 2).some(x => t.toLowerCase().includes(x.toLowerCase())))?.[0] ?? 'una provincia'}`

// { a: nombre, url: su perfil, foto, hizo: lo primero que hizo, mas: cuántas cosas más, t: cuándo }
export async function fundadores() {
  const [cambios, nombres, votados] = await Promise.all([github('commits?sha=main'), github('issues?state=closed&labels=provincias'), concursos()])
  const l = [
    ...cambios.flatMap(c => de(c.author, c.commit.message.split('\n')[0].replace(/ \(#\d+\)$/, ''), c.commit.author.date)),
    ...nombres.filter(aceptado).flatMap(n => de(n.user, rebautiza(n.title), n.closed_at)),
    ...votados.filter(v => !v.abierto).flatMap(v => { const c = concurso(v.id), g = primera(c, v.candidaturas); return g?.a ? [{ a: g.a, url: g.ver, hizo: corto(`${c.titulo}: «${g.texto}»`), t: new Date(c.hasta).toISOString() }] : [] }),
  ].toSorted((x, y) => new Date(x.t) - new Date(y.t))
  return [...Map.groupBy(l, x => `${x.foto ? 'github' : 'x'} ${x.a.toLowerCase()}`).values()].map(([x, ...mas]) => ({ ...x, mas: mas.length }))
}
