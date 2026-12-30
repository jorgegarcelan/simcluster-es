// Las personas de la lista, para quien lleva la web: verlas, cambiarles algo, quitarlas y vetar su cuenta. Todo pasa por sobre(), que mira quién manda sobre quién, y queda en el registro
import { manda, puede, QUITAR_AL_DIA, SUPERADMIN } from '../comun/equipo.js'
import { domicilio as enTexto } from '../comun/embajadas.js'
import { limpia, pega } from '../comun/textoDeIdea.js'
import * as base from './base.js'
import { asunto, cargosDe, tuitDe } from './cargo.js'
import { concursos } from './concursos.js'
import { carne, esNumero, sobre } from './equipo.js'
import { ideas } from './ideas.js'
import { domicilio, persona, ponCargo, rango, releva, rolDe, seVa, toca, todas, turno, turnoBuscaDelEquipo, ver, vive } from './lista.js'
import { id } from './participa.js'
import { apunta } from './registro.js'
import { tuitsDe } from './tuits.js'

// ---------- Verlas. No salen ni el número de su cuenta de X, ni los resúmenes de sus claves, ni a quién ha votado
const resumen = g => ({ ...carne(g), t: g.t, p: vive(g), e: g.e, m: !g.x, j: !!g.j }) // m: sale en el mapa; j: ha entrado con X
// De la última en llegar a la primera, que son las que faltan por mirar
export const personas = async () => (await todas()).map(resumen).reverse()
// Una, con lo que ha hecho. n: su número, como viene en la dirección. toca: si quien mira manda sobre ella. otras: las otras propuestas de cargo que tiene, para quien se lo puede cambiar. buscados: si no tiene cargo, si ya se han buscado sus tuits
export async function una(yo, n) {
  const [f] = /^\d{1,9}$/.test(n) ? await base.lee(sql => sql`select * from republica.gente where numero = ${+n}`) : []; if (!f) return { persona: null }
  const g = persona(f), suyas = (await concursos(yo.a, yo.rol)).flatMap(c => c.candidaturas.filter(x => x.a === g.a).map(x => ({ ...x, concurso: c.id, abierto: c.abierto })))
  return { persona: { ...resumen(g), porque: g.k?.[1], ...(!g.k && { buscados: !!g.b }), sesiones: g.s?.length ?? 0, toca: manda(yo.rol, rango(g)), ...(puede(yo.rol, 'cambiar') && { otras: g.o ?? [] }) }, ideas: await ideas(yo.a, yo.rol, g.a), candidaturas: suyas }
}

// ---------- Cambiarles algo. Lo de antes y lo de ahora va como texto del registro, para que se borre si esa persona se va
const cambio = (antes, ahora) => `Antes: ${antes}\nAhora: ${ahora}`
// El cargo sale de sus tuits también cuando lo cambia el equipo: o es otra de las propuestas que ya tenía o sale de un tuit suyo. El que llevaba se borra, para que no pueda volver a él. No le gasta ninguna de las veces que puede cambiarlo
const lleva = (sql, a) => sql`select orden, cargo, porque from republica.cargos where persona = ${id(a)} order by orden`
const apuntaCargo = (sql, yo, n, antes, ahora, mas) => apunta(sql, yo, 'cambia-cargo', n, mas, cambio(antes?.cargo ?? 'sin cargo', ahora))
export const eligeCargo = (a, clave, n, propuesta) => sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => {
  const [antes, ...otras] = await lleva(sql, otra.a), nueva = otras.find(c => c.cargo === propuesta); if (!nueva) return { igual: true, ...(antes?.cargo !== propuesta && { mal: 'Esa propuesta ya no está.' }) }
  await sql`delete from republica.cargos where persona = ${id(otra.a)} and orden = ${antes.orden}`; await sql`update republica.cargos set orden = ${antes.orden} where persona = ${id(otra.a)} and orden = ${nueva.orden}`
  await apuntaCargo(sql, yo, n, antes, nueva.cargo); return {}
})
// Leer los tuits y pedir los cargos tarda y cuesta dinero, así que se mira antes si puede, y otra vez al guardarlo. Mientras tanto no se bloquea a nadie
// De un tuit suyo, por su enlace
export async function cargoDeTuit(a, clave, n, enlace, ip) {
  const de = await sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => ({ igual: true, a: otra.a })); if (!de.a) return de
  const t = await tuitDe(enlace, de.a); if (t.error) return { mal: t.error }
  if (!(await turno(ip)).bien) return { tope: true }
  const propuestas = await cargosDe({ tuits: [t.texto] })
  return sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => {
    const [antes] = await lleva(sql, otra.a), [k] = await releva(sql, otra.a, antes?.cargo, propuestas); if (!k) return { igual: true, mal: 'De ese tuit no ha salido ningún cargo que esté libre. Prueba con otro.' }
    await apuntaCargo(sql, yo, n, antes, k[0]); return {}
  })
}
// De los que se encuentren, como cuando los busca ella, pero las veces que haga falta y solo si no tiene cargo. Si no sale ninguno, quedan por buscados
const sinCargo = async (sql, a) => !(await lleva(sql, a)).length, TIENE = { igual: true, mal: 'Ya tiene cargo.' }
export async function buscaCargo(a, clave, n, ip) {
  const de = await sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => await sinCargo(sql, otra.a) ? { igual: true, a: otra.a } : TIENE); if (!de.a) return de
  if (!(await turnoBuscaDelEquipo(ip)).bien) return { tope: true }
  const l = await tuitsDe(de.a), propuestas = l ? await cargosDe(l) : []
  return sobre(a, clave, 'cambiar', n, async (sql, yo, otra) => {
    if (!await sinCargo(sql, otra.a)) return TIENE
    const [k] = await releva(sql, otra.a, null, propuestas); if (k) { await apuntaCargo(sql, yo, n, null, k[0]); return {} }
    await sql`update republica.personas set buscada = true where numero = ${n}`; return { mal: l ? 'Hay tuits suyos, pero no ha salido ningún cargo que esté libre. Prueba otra vez o pega un tuit suyo.' : 'No hemos encontrado tuits suyos. Pega el enlace de uno.' }
  })
}
// A mano, solo el superadmin. Pasa las mismas reglas que los demás, y tampoco se repite
const CARGO = { min: 5, max: 80 }, PORQUE = { min: 5, max: 110 }
export function escribeCargo(a, clave, n, cargo, porque) {
  const k = [limpia(cargo), limpia(porque)], mal = pega(k[0], CARGO), malPorque = pega(k[1], PORQUE)
  if (mal || malPorque) return { mal: mal ? `El cargo no vale. ${mal}` : `El porqué no vale. ${malPorque}` }
  if (!asunto(k[0])) return { mal: 'El cargo no vale. Falta de qué se encarga.' }
  return sobre(a, clave, 'escribirCargo', n, async (sql, yo, otra) => {
    const [antes] = await lleva(sql, otra.a); if (antes?.cargo === k[0] && antes.porque === k[1]) return { igual: true }
    const r = await ponCargo(sql, otra.a, k); if (r.otra) return { igual: true, mal: `De eso ya se encarga @${r.otra}.` }
    await apuntaCargo(sql, yo, n, antes, k[0], { mano: true }); return {}
  })
}
// Con el país, si vive fuera
export function cambiaProvincia(a, clave, n, v, pais) {
  const { mal, 0: p, 1: e } = domicilio(v, pais); if (mal) return { mal: mal === 'pais' ? 'Ese país no está en la lista.' : 'Elige una provincia.' }
  return sobre(a, clave, 'cambiar', n, async (sql, yo) => {
    const [antes] = await sql`select coalesce(provincia, provincia_x) as p, pais as e from republica.personas where numero = ${n}`; if (antes.p === p && antes.e === e) return { igual: true }
    await sql`update republica.personas set provincia = ${p}, pais = ${e}::text where numero = ${n}`; await apunta(sql, yo, 'cambia-provincia', n, {}, cambio(enTexto(antes.p, antes.e) ?? 'sin provincia', enTexto(p, e))); return {}
  })
}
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
