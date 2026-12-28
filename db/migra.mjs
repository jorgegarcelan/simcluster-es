// El control de las migraciones: cuáles están puestas en la base de datos y cuáles faltan. Toca la base de verdad.
//   npm run migraciones                cómo está cada una. No cambia nada
//   npm run migraciones -- aplica      pone las que falten, en orden. O todas o ninguna
// No hace falta hacerlo a mano: al publicar lo hace Vercel, con «publica», que está en vercel.json. Si una falla, no se publica y la web sigue como estaba
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import * as base from '../src/lib/servidor/base.js'

const DONDE = new URL('./migraciones/', import.meta.url), orden = process.argv[2] ?? 'estado'
const PRIMERA = '20261228180000' // con este nombre se puso la 0001, antes de que se numeraran
const cuatro = n => String(n).padStart(4, '0'), firme = mensaje => Object.assign(new Error(mensaje), { firme: true })

const ficheros = () => readdirSync(DONDE).filter(f => f.endsWith('.sql')).sort().map((f, i) => {
  const [, numero, nombre] = /^(\d{4})_([a-z0-9_]+)\.sql$/.exec(f) ?? []; if (+numero !== i + 1) throw firme(`${f} tendría que llamarse ${cuatro(i + 1)}_algo.sql: van numeradas y sin huecos.`)
  const texto = readFileSync(new URL(f, DONDE), 'utf8'); return { numero: +numero, nombre, texto, huella: createHash('sha256').update(texto).digest('hex').slice(0, 16) }
})

// Las que hay puestas, por su número. De cada una se guarda una huella del fichero, para saber si alguien lo ha cambiado después
async function puestas(sql) {
  const [hay] = await sql`select to_regclass('control.migraciones') is not null as control, to_regclass('supabase_migrations.schema_migrations') is not null as antes`
  const r = new Map(hay.control ? (await sql`select numero, nombre, huella, aplicada from control.migraciones`).map(m => [m.numero, m]) : [])
  if (!r.size && hay.antes && (await sql`select 1 from supabase_migrations.schema_migrations where version = ${PRIMERA}`).length) { const { numero, nombre, huella } = ficheros()[0]; r.set(1, { numero, nombre, huella, aplicada: new Date('2026-12-28T18:00:00Z'), porApuntar: true }) }
  return r
}
async function mira(sql) {
  const ya = await puestas(sql), l = ficheros(), ultima = Math.max(0, ...ya.keys())
  return [...l.map(f => { const p = ya.get(f.numero); ya.delete(f.numero); return { ...f, puesta: p, mal: p && p.huella !== f.huella ? 'ha cambiado después de aplicarla' : !p && f.numero < ultima ? 'falta, y ya hay otra posterior puesta' : null } }), ...[...ya.values()].map(p => ({ ...p, puesta: p, sinFichero: true }))]
}

const aplica = () => base.cambia(async sql => {
  await sql`select pg_advisory_xact_lock(4175)` // si se publica dos veces a la vez, la segunda espera
  const l = await mira(sql), mal = l.filter(m => m.mal); if (mal.length) throw firme(`No se ha aplicado nada:\n${mal.map(m => `  ${cuatro(m.numero)} ${m.nombre}: ${m.mal}`).join('\n')}\nLas que ya están puestas no se tocan. Para cambiar algo, añade otra.`)
  await sql.unsafe('create schema if not exists control; create table if not exists control.migraciones (numero integer primary key, nombre text not null, huella text not null, aplicada timestamptz not null default now()); alter table control.migraciones enable row level security')
  const apunta = ({ numero, nombre, huella }, cuando = new Date()) => sql`insert into control.migraciones (numero, nombre, huella, aplicada) values (${numero}, ${nombre}, ${huella}, ${cuando.toISOString()}::timestamptz)`
  for (const m of l) if (m.puesta?.porApuntar) await apunta(m, m.puesta.aplicada)
  const nuevas = l.filter(m => !m.puesta); for (const m of nuevas) { await sql.unsafe(m.texto); await apunta(m) }
  return nuevas
})

const ORDENES = {
  async estado() {
    const l = await base.lee(mira), dia = d => new Date(d).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' })
    console.log(l.map(m => `${cuatro(m.numero)}  ${m.nombre.padEnd(24)}  ${m.mal ? `MAL: ${m.mal}` : m.puesta ? `aplicada el ${dia(m.puesta.aplicada)}${m.sinFichero ? ', pero aquí no está su fichero' : ''}` : 'pendiente'}`).join('\n'))
  },
  async aplica() { const l = await aplica(); console.log(l.length ? `Aplicadas: ${l.map(m => `${cuatro(m.numero)} ${m.nombre}`).join(', ')}.` : 'No falta ninguna.') },
  // Sin VERCEL_ENV no se sabe si es la web publicada. Mejor que falle a que salga sin sus tablas
  async publica() { const { VERCEL_ENV } = process.env; if (!VERCEL_ENV) throw firme('Falta VERCEL_ENV. En Vercel, en los ajustes del proyecto, activa «Automatically expose System Environment Variables».'); if (VERCEL_ENV !== 'production') return console.log('No es la web publicada: no se toca ninguna base de datos.'); await ORDENES.aplica() },
}
try { if (!Object.hasOwn(ORDENES, orden)) throw firme(`No sé qué es «${orden}». Las órdenes están al principio de db/migra.mjs.`); await ORDENES[orden]() } catch (e) { if (!e.firme) throw e; console.error(e.message); process.exitCode = 1 }
