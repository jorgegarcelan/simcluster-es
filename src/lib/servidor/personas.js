// Las personas de la lista, para quien lleva la web: verlas, cambiarles algo, quitarlas y vetar su cuenta. Todo pasa por sobre(), que mira quién manda sobre quién, y queda en el registro
import { manda, puede, QUITAR_AL_DIA, SUPERADMIN } from '../comun/equipo.js'
import { PROVINCIAS } from '../comun/provincias.js'
import { limpia, pega } from '../comun/textoDeIdea.js'
import * as base from './base.js'
import { asunto } from './cargo.js'
import { concursos } from './concursos.js'
import { carne, esNumero, sobre } from './equipo.js'
import { ideas } from './ideas.js'
import { persona, ponCargo, provincia, rango, rolDe, seVa, toca, todas, ver, vive } from './lista.js'
import { id } from './participa.js'
import { apunta } from './registro.js'

// ---------- Verlas. No salen ni el número de su cuenta de X, ni los resúmenes de sus claves, ni a quién ha votado
const resumen = g => ({ ...carne(g), t: g.t, p: vive(g), m: !g.x, j: !!g.j }) // m: sale en el mapa; j: ha entrado con X
// De la última en llegar a la primera, que son las que faltan por mirar
export const personas = async () => (await todas()).map(resumen).reverse()
// Una, con lo que ha hecho. n: su número, como viene en la dirección. toca: si quien mira manda sobre ella
export async function una(yo, n) {
  const [f] = /^\d{1,9}$/.test(n) ? await base.lee(sql => sql`select * from republica.gente where numero = ${+n}`) : []; if (!f) return { persona: null }
  const g = persona(f), suyas = (await concursos(yo.a, yo.rol)).flatMap(c => c.candidaturas.filter(x => x.a === g.a).map(x => ({ ...x, concurso: c.id, abierto: c.abierto })))
  return { persona: { ...resumen(g), porque: g.k?.[1], sesiones: g.s?.length ?? 0, toca: manda(yo.rol, rango(g)) }, ideas: await ideas(yo.a, yo.rol, g.a), candidaturas: suyas }
}

// ---------- Cambiarles algo. Lo de antes y lo de ahora va como texto del registro, para que se borre si esa persona se va
const cambio = (antes, ahora) => `Antes: ${antes}\nAhora: ${ahora}`
const CARGO = { min: 5, max: 80 }, PORQUE = { min: 5, max: 110 }
export function cambiaCargo(a, clave, n, cargo, porque) {
  const k = [limpia(cargo), limpia(porque)], mal = pega(k[0], CARGO), malPorque = pega(k[1], PORQUE)
  if (mal || malPorque) return { mal: mal ? `El cargo no vale. ${mal}` : `El porqué no vale. ${malPorque}` }
  if (!asunto(k[0])) return { mal: 'El cargo no vale. Falta de qué se encarga.' }
  return sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => {
    const [antes] = await sql`select cargo, porque from republica.cargos where persona = ${id(otra.a)} order by orden limit 1`; if (antes?.cargo === k[0] && antes.porque === k[1]) return { igual: true }
    const r = await ponCargo(sql, otra.a, k); if (r.otra) return { igual: true, mal: `De eso ya se encarga @${r.otra}.` }
    await apunta(sql, yo, 'cambia-cargo', n, {}, cambio(antes?.cargo ?? 'sin cargo', k[0])); return {}
  })
}
export const cambiaProvincia = (a, clave, n, v) => provincia(v) ? sobre(a, clave, 'cambiar', n, async (sql, yo) => {
  const [{ antes }] = await sql`select coalesce(provincia, provincia_x) as antes from republica.personas where numero = ${n}`; if (antes === v) return { igual: true }
  await sql`update republica.personas set provincia = ${v} where numero = ${n}`; await apunta(sql, yo, 'cambia-provincia', n, {}, cambio(PROVINCIAS[antes]?.[0] ?? 'sin provincia', PROVINCIAS[v][0])); return {}
}) : { mal: 'Elige una provincia.' }
// Solo sacarla. Si no sale porque lo ha pedido, no la puede volver a poner nadie más
export const sacaDelMapa = (a, clave, n) => sobre(a, clave, 'cambiar', n, async (sql, yo) => {
  if (!(await sql`update republica.personas set en_mapa = false where numero = ${n} and en_mapa returning numero`).length) return { igual: true }
  await apunta(sql, yo, 'saca-mapa', n); return {}
})
export const cierraSesiones = (a, clave, n) => sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => {
  const { length: sesiones } = await sql`delete from republica.sesiones where persona = ${id(otra.a)} returning orden`; if (!sesiones) return { igual: true }
  await apunta(sql, yo, 'cierra-sesiones', n, { sesiones }); return {}
})

// ---------- Quitarlas de la lista, con todo lo suyo. veta: además, su cuenta de X no puede volver a entrar. Si no se sabe cuál es, se veta su arroba, y entra() le pone la cuenta a la primera que llegue con ella
export const quitaA = (a, clave, n, veta) => sobre(a, clave, 'quitar', n, async (sql, yo, otra) => {
  const [{ hoy, ideas, candidaturas }] = await sql`select (select count(*)::int from republica.registro where quien = ${yo.n} and que in ('quita', 'veta') and cuando > now() - interval '1 day') as hoy,
    (select count(*)::int from republica.ideas where de = ${id(otra.a)}) as ideas, (select count(*)::int from republica.candidaturas where de = ${id(otra.a)}) as candidaturas`
  if (hoy >= QUITAR_AL_DIA && !puede(rolDe(yo), 'quitarSinTope')) return { igual: true, tope: true }
  await apunta(sql, yo, veta ? 'veta' : 'quita', n, { ideas, candidaturas, ...(otra.r && { rol: otra.r }) })
  if (veta) await sql`insert into republica.vetos (cuenta, arroba, numero, quien) values (${otra.i}::text, ${otra.i ? null : id(otra.a)}::text, ${n}, ${yo.n}) on conflict do nothing` // si su arroba ya estaba vetada, vale ese veto
  await seVa(sql, otra.a); return { quitada: true }
})
// Las cuentas vetadas. Aquí sí sale el número de la cuenta, o la arroba si aún no se sabe: es lo único que queda para saber de quién era. levanta: si quien mira puede levantarlo. El que pone el superadmin solo lo levanta el superadmin
const levantaria = (yo, v) => v.quien !== SUPERADMIN || yo.n === SUPERADMIN
export const vetos = yo => base.lee(async sql => {
  const gente = new Map((await sql`select * from republica.gente where numero in (select quien from republica.vetos)`).map(persona).map(g => [g.n, { n: g.n, a: g.a, ver: ver(g) }]))
  return (await sql`select * from republica.vetos order by cuando desc, numero desc`).map(v => ({ n: v.numero, ...(v.cuenta ? { cuenta: v.cuenta } : { a: v.arroba }), t: new Date(v.cuando).toISOString(), quien: gente.get(v.quien) ?? { n: v.quien }, levanta: levantaria(yo, v) }))
})
// La cuenta puede volver a entrar, con otro número. Lo que se borró no vuelve. No pasa por sobre() porque esa persona ya no está en la lista
export const levanta = (a, clave, n) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), 'quitar')) return { igual: true, noPuede: true }
  const [v] = esNumero(n) ? await sql`select quien from republica.vetos where numero = ${n} for update` : []; if (!v) return { igual: true, noEsta: true }
  if (!levantaria(yo, v)) return { igual: true, noPuede: true }
  await sql`delete from republica.vetos where numero = ${n}`; await apunta(sql, yo, 'levanta-veto', n); return { levantado: true }
})
