// La base de datos de la lista de espera, desde tu ordenador: crear las tablas, traer la lista de Blob, las copias y la marcha atrás. No se publica. Toca la lista real.
//   npm run base                       cómo está todo. No cambia nada
//   npm run base -- mira               compara las tablas con la lista de Blob, persona a persona. No cambia nada
//   npm run base -- mira copia         lo mismo, con una copia
//   npm run base -- tablas             crea las tablas que falten
//   npm run base -- pasa               copia la lista de Blob a las tablas y comprueba que ha quedado igual. Se puede repetir. En Blob no toca nada
//   npm run base -- abre               deja que se apunte gente
//   npm run base -- cierra             se puede mirar, pero no apuntarse ni cambiar nada
//   npm run base -- guarda             hace una copia ahora, además de la de cada noche
//   npm run base -- restaura copia     pone las tablas como estaban en esa copia
//   npm run base -- vuelve             marcha atrás: deja la lista de Blob como están las tablas
// pasa, restaura y vuelve piden que la lista esté cerrada. En .env.lista tienen que estar DATABASE_URL y BLOB_READ_WRITE_TOKEN.
import { readdirSync, readFileSync } from 'node:fs'
import * as base from '../lib/espera/base.js'
import { abre, compara, copias, guarda, LISTA, mete, restaura, revisa, trae, vuelca, vuelve } from '../lib/espera/copia.js'

const [orden = 'estado', copia] = process.argv.slice(2)
const cuantas = n => n === 1 ? '1 persona' : `${n} personas`, lineas = l => l.map(x => `  ${x}`).join('\n')

const ORDENES = {
  async estado() {
    const [{ abierta, ultimo }] = await base.lee(sql => sql`select abierta, ultimo from espera.estado`), { gente } = await vuelca(), l = await copias()
    console.log(`La lista está ${abierta ? 'abierta' : 'cerrada'}. Hay ${cuantas(gente.length)} y el último número es ${ultimo}.\n\nCopias:\n${lineas(l.map(c => `${c.pathname}  ${c.uploadedAt.toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}`)) || '  ninguna'}`)
  },
  async tablas() {
    // Apunta las que ya están donde lo hace la herramienta de Supabase, para que las dos se entiendan
    const donde = new URL('../supabase/migrations/', import.meta.url), nuevas = await base.cambia(async sql => {
      await sql.unsafe('create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text)')
      const ya = new Set((await sql`select version from supabase_migrations.schema_migrations`).map(m => m.version)), r = []
      for (const f of readdirSync(donde).filter(f => f.endsWith('.sql')).sort()) {
        const [, version, nombre] = /^(\d+)_(.+)\.sql$/.exec(f); if (ya.has(version)) continue
        await sql.unsafe(readFileSync(new URL(f, donde), 'utf8')); await sql`insert into supabase_migrations.schema_migrations (version, name) values (${version}, ${nombre})`; r.push(f)
      }
      return r
    })
    console.log(nuevas.length ? `Hecho: ${nuevas.join(', ')}.` : 'Ya estaban todas.')
  },
  async mira() {
    const { lista } = await trae(copia ?? LISTA), ahora = await vuelca(), mal = revisa(lista), r = compara(lista, ahora, { conserva: !!copia })
    if (mal.length) console.log(`${copia ?? 'La lista de Blob'} no se puede meter en las tablas:\n${lineas(mal)}\n`)
    console.log(`En ${copia ?? 'Blob'} hay ${cuantas(lista.gente.length)}, y en las tablas, ${cuantas(ahora.gente.length)}. ${r.length ? `Lo que cambia en las tablas:\n${lineas(r)}` : 'Son iguales.'}`)
  },
  async pasa() { const n = await mete((await trae(LISTA)).lista); console.log(`${cuantas(n)} en las tablas, igual que en Blob. La lista sigue cerrada: ábrela con «npm run base -- abre».`) },
  async abre() { await abre(true); console.log('Abierta.') },
  async cierra() { await abre(false); console.log('Cerrada. Se puede mirar, pero no apuntarse ni cambiar nada.') },
  async guarda() { const r = await guarda(); console.log(`${r.nombre}, con ${cuantas(r.personas)}.${r.borradas ? ` Se han borrado ${r.borradas} de hace más de dos semanas.` : ''}`) },
  async restaura() {
    if (!copia) throw new Error('Di qué copia: npm run base -- restaura copias/lista-2027-01-31.json')
    const r = await restaura(copia); console.log(`${cuantas(r.personas)} en las tablas, igual que en ${copia}.${r.antes ? ` Lo que había está en ${r.antes}.` : ''} La lista sigue cerrada: ábrela con «npm run base -- abre».`)
  },
  async vuelve() { const r = await vuelve(); console.log(`${cuantas(r.personas)} en ${LISTA}, igual que en las tablas. Lo que había está en ${r.antes}. Ya se puede volver a la versión anterior de la web.`) },
}
if (!Object.hasOwn(ORDENES, orden)) throw new Error(`No sé qué es «${orden}». Las órdenes están al principio de scripts/base.mjs.`)
try { await ORDENES[orden]() } catch (e) { if (!e.firme) throw e; console.error(`${e.message}${e.mal ? `\n${lineas(e.mal)}` : ''}`); process.exitCode = 1 }
