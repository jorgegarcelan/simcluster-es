// El BOS, Boletín Oficial del Simcluster: un número al día, con lo que pasó y es público. No se guarda ninguno: se rehacen con lo que hay ahora, así que quien se va o se quita del mapa sale también de los números de antes
import { enFrase, concurso } from './concursos.js'
import { diaDe, FUNDACION, IDS, numero } from './panel.js'

const DIA = 864e5
export const rutaDelNumero = n => `/boletin/${n}`
export const imagenDelNumero = n => ({ url: `${rutaDelNumero(n)}/portada.png`, alt: `La portada del número ${n} del BOS, el Boletín Oficial del Simcluster` })
// El número que lleva una dirección, o null si no ha salido
export const deLaRuta = (v, ultimo) => /^[1-9]\d{0,5}$/.test(v) && +v <= ultimo ? +v : null
export const fechaDe = n => new Date(FUNDACION + (n - 1) * DIA).toISOString()

// Un número. gente: la del mapa, por orden de llegada. Las demás cosas, como salen de /api/panel, /api/ideas y /api/concursos
// Un cargo sale el día en que llegó su persona, porque de cuándo se le dio no se guarda nada
export function elNumero(n, { gente, embajadas, ideas, concursos }, ahora) {
  const dia = diaDe(fechaDe(n)), suyo = x => diaDe(x.t) === dia, quien = new Map(gente.map(g => [g.a.toLowerCase(), g])), de = ({ a, ver }) => { const g = quien.get(a.toLowerCase()) ?? { a, ver }; return { a: g.a, ver: g.ver } }
  const hasta = gente.filter(g => diaDe(g.t) <= dia), pobladas = new Set(hasta.map(g => g.p)), porOrden = l => l.filter(suyo).sort((x, y) => x.t < y.t ? -1 : 1)
  return {
    n, t: fechaDe(n), abierto: n === numero(ahora), personas: hasta.length, vacias: IDS.filter(p => !pobladas.has(p)).length,
    altas: gente.filter(suyo).map(({ a, ver, p, e, k }) => ({ a, ver, p, e, k })),
    juras: gente.filter(g => g.jura && diaDe(g.jura[1]) === dia).sort((x, y) => x.jura[1] < y.jura[1] ? -1 : 1).map(({ a, ver, k, jura: [f] }) => ({ a, ver, k, f })),
    embajadas: porOrden(embajadas).filter(m => m.abrio).map(m => ({ e: m.e, de: de({ a: m.abrio }) })),
    ideas: porOrden(ideas).map(i => ({ id: i.id, texto: i.texto, articulo: i.articulo, de: de(i) })),
    candidaturas: porOrden(concursos.flatMap(c => c.candidaturas.map(x => ({ ...x, concurso: c.id })))).map(x => ({ id: x.id, texto: x.texto, concurso: x.concurso, para: enFrase(concurso(x.concurso)), de: de(x) })),
  }
}
// En qué número salió cada persona, por su arroba en minúsculas
export const salieron = gente => Object.fromEntries(gente.map(g => [g.a.toLowerCase(), numero(new Date(g.t ?? FUNDACION))]))
// Los que se listan al lado: diez, con el que se está leyendo dentro
export const cercanos = (n, ultimo, cuantos = 10) => { const primero = Math.min(ultimo, Math.max(n + cuantos - 6, cuantos)); return Array.from({ length: Math.min(cuantos, primero) }, (_, i) => primero - i) }
