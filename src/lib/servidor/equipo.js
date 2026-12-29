// Quién lleva la web: los roles, quién los da y cómo contestan las rutas de /administracion. Qué puede cada uno está en src/lib/comun/equipo.js
import { DA, manda, puede, SUPERADMIN } from '../comun/equipo.js'
import * as base from './base.js'
import { sesion } from './galletas.js'
import { arroba, busca, persona, rango, rolDe, toca, ver } from './lista.js'
import { atiende, json } from './participa.js'
import { apunta } from './registro.js'

// ---------- Quién entra. Se mira en cada página y en cada ruta. A quien no tiene un rol le contestan como si no existieran
export const quien = async ({ a, clave }) => { const g = a && await busca(a, clave); return g && puede(g.rol, 'entrar') ? { a: g.a, n: g.n, rol: g.rol, ver: g.ver } : null }
const nada = () => new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
const conRol = f => async pet => { let yo; try { yo = await quien(sesion(pet)) } catch (e) { console.error(e); return json(500, { error: 'leer' }) } return yo ? f(yo, pet) : nada() }
// Para mirar. f recibe a quien mira y lo que lleva la dirección
export const mira = f => conRol(async (yo, pet) => { try { const r = await f(yo, Object.fromEntries(new URL(pet.url).searchParams)); return r.noPuede ? json(403, { error: 'rol' }) : json(200, r) } catch (e) { console.error(e); return json(500, { error: 'leer' }) } })
// Para cambiar algo. f recibe la arroba, la clave y lo que se manda
export const hace = f => conRol((_, pet) => atiende(f)(pet))

export const esNumero = n => Number.isInteger(n) && n > 0 && n < 2 ** 31
// Todo lo que se le hace a otra persona desde /administracion pasa por aquí: se mira otra vez el rol, ahora sin que pueda cambiar, y que la otra persona esté por debajo. n: su DNIA, que es lo que no cambia de manos
// Primero se bloquea la fila de quien manda y después la de abajo, así que dos a la vez no se quedan esperando la una a la otra
export const sobre = (a, clave, que, n, f) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), que)) return { igual: true, noPuede: true }
  const [otra] = esNumero(n) ? await sql`select arroba as a, numero as n, rol as r, cuenta as i from republica.personas where numero = ${n} for update` : []; if (!otra) return { igual: true, noEsta: true }
  return manda(rolDe(yo), rango(otra)) ? f(sql, yo, otra) : { igual: true, noPuede: true }
})

// ---------- El equipo
export const carne = g => ({ n: g.n, a: g.a, k: g.k?.[0], ver: ver(g), rol: rango(g) ?? null, cuenta: !!(g.j && g.i) }) // cuenta: si se sabe cuál es la suya de X. Sin ella no se le puede dar un rol, y el veto va con su arroba
// Quién tiene un rol, de más a menos, y desde cuándo
export const equipo = () => base.lee(async sql => (await sql`select g.*, (select max(cuando) from republica.registro where que = 'da-rol' and sobre = g.numero) as desde from republica.gente g where rol is not null or numero = ${SUPERADMIN} order by numero <> ${SUPERADMIN}, rol, numero`)
  .map(f => ({ ...carne(persona(f)), ...(f.desde && f.rol && { desde: new Date(f.desde).toISOString() }) })))
// A quién se le puede dar uno. texto: su arroba, entera o a medias, o su número. Primero, la que es igual
export const halla = texto => base.lee(async sql => {
  const a = arroba(texto)?.toLowerCase(); if (!a) return []
  return (await sql`select * from republica.gente where position(${a} in id) > 0 or numero = ${/^\d{1,9}$/.test(a) ? +a : 0} order by id <> ${a}, position(${a} in id), numero limit 8`).map(f => carne(persona(f)))
})
// rol: uno de DA, o null para quitárselo
export const ponRol = (a, clave, { n, rol }) => rol !== null && !DA.includes(rol) ? { mal: 'Ese rol no existe.' } : sobre(a, clave, 'roles', n, async (sql, yo, otra) => {
  if (rol && !otra.i) return { igual: true, mal: 'Primero tiene que entrar con X, para saber que la cuenta es suya.' }
  if ((otra.r ?? null) === rol) return { igual: true, rol }
  await sql`update republica.personas set rol = ${rol}::text where numero = ${n}`; await apunta(sql, yo, rol ? 'da-rol' : 'quita-rol', n, { ...(otra.r && { antes: otra.r }), ...(rol && { rol }) }); return { rol }
})
