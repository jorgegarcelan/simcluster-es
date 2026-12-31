// Las postales: mandarlas, verlas y romperlas. Las manda y las recibe quien ha entrado con X; a quien está en la lista y no ha entrado, le esperan
import { randomBytes } from 'node:crypto'
import { arroba } from '../comun/arroba.js'
import { esMensaje, esPostal } from '../comun/postales.js'
import * as base from './base.js'
import { porDias } from './inicio.js'
import { cabe, persona, ver, vive } from './lista.js'
import { conX, id } from './participa.js'

const VISTAS = 60 // las que caben en un buzón, de las más nuevas

// De quien no sale en el mapa solo se enseña la arroba, como en las ideas
const quien = f => { const g = persona(f); return { a: g.a, ...(!g.x && { ver: ver(g), k: g.k?.[0] }) } }
const vista = f => ({ id: f.id, p: f.provincia, ...(f.pais && { e: f.pais }), m: f.mensaje, t: new Date(f.cuando).toISOString() })

// Las que ha recibido alguien, de la más nueva a la más vieja
export const recibidas = a => base.lee(async sql => (await sql`select p.*, to_jsonb(g) as gente from republica.postales p join republica.gente g on g.id = p.de where p.para = ${id(a)} order by p.cuando desc limit ${VISTAS}`).map(f => ({ ...vista(f), de: quien(f.gente) })))
// Una, por su dirección. donde: dónde vive quien la recibe, si sale en el mapa. Nada si no existe o ya se ha roto
export const una = async cual => {
  const [f] = esPostal(cual) ? await base.lee(sql => sql`select p.*, d.arroba as quien, to_jsonb(g) as gente from republica.postales p join republica.personas d on d.id = p.de join republica.gente g on g.id = p.para where p.id = ${cual}`) : []; if (!f) return null
  const para = persona(f.gente); return { ...vista(f), de: f.quien, para: para.a, ...(!para.x && vive(para) && { donde: [vive(para), para.e ?? null] }) }
}

// A quien no está, o se ha quitado del mapa, no se le puede escribir, y se contesta lo mismo en los dos casos. El tope va por persona y no por conexión, porque hay que haber entrado
export function manda(a, clave, { para: texto, m }) {
  const para = typeof texto === 'string' && arroba(texto); if (!esMensaje(m) || !para) return { mal: 'Falta elegir a quién o qué decirle.' }
  return conX(a, clave, async (sql, sal, g) => {
    if (id(para) === id(a)) return { mal: 'Esa arroba es la tuya. Escribe a otra persona.' }
    if (!vive(g)) return { mal: 'Di antes dónde vives: la postal sale de ahí.' }
    const [otra] = await sql`select id, (select 1 from republica.postales where de = ${id(a)} and para = p.id and dia = (now() at time zone 'Europe/Madrid')::date) as hoy from republica.personas p where id = ${id(para)} and en_mapa`
    if (!otra) return { mal: 'No sale nadie con esa arroba en el mapa.' }
    if (otra.hoy) return { mal: 'Hoy ya le has mandado una. Mañana, otra.' }
    if (!await cabe(sql, sal, 'postales', id(a))) return { igual: true, tope: true }
    const cual = randomBytes(12).toString('hex')
    await sql`insert into republica.postales (id, de, para, provincia, pais, mensaje) values (${cual}, ${id(a)}, ${otra.id}, ${vive(g)}, ${g.e ?? null}::text, ${m})`
    return { id: cual }
  })
}
// La rompe quien la mandó o quien la recibió, y deja de estar para las dos. Para cualquier otra persona, no está
export const rompe = (a, clave, cual) => conX(a, clave, async sql => {
  const l = esPostal(cual) ? await sql`delete from republica.postales where id = ${cual} and ${id(a)} in (de, para) returning id` : []; return l.length ? { rota: true } : { igual: true, noEsta: true }
})

// Para quien lleva la web: cuántas y con qué mensaje. Quién escribe a quién no se enseña a nadie
export async function cuantas() {
  const [{ dias, cifras: { postales } }, mensajes] = await Promise.all([porDias(), base.lee(sql => sql`select mensaje as id, count(*)::int as n from republica.postales group by mensaje`)])
  return { dias, cifras: { postales }, mensajes }
}
