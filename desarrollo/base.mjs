// La base de datos de `npm run dev` y de las pruebas: un Postgres en memoria (PGlite) con las tablas de supabase/migrations. Hace lo justo del paquete postgres. Ver pega.mjs
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist'

async function crea() {
  const db = await PGlite.create({ extensions: { btree_gist } }), donde = join(process.cwd(), 'supabase/migrations')
  for (const f of readdirSync(donde).filter(f => f.endsWith('.sql')).sort()) await db.exec(readFileSync(join(donde, f), 'utf8'))
  await db.exec('update espera.estado set abierta = true'); return db // en producción nace cerrada, hasta que se copia la lista anterior
}
const base = () => globalThis.baseDePega ??= crea() // global: Next.js carga este fichero una vez por cada ruta

// db: la base o una transacción. Devuelve la función con la que se escribe el SQL
class Valor { constructor(v, tipo) { this.v = v; this.tipo = tipo } }
const consulta = db => Object.assign(async (textos, ...v) => {
  const paramTypes = v.map(x => x instanceof Valor ? x.tipo : 0), valores = v.map(x => x instanceof Valor ? x.v : x)
  return (await (await db()).query(textos.reduce((t, x, i) => `${t}$${i}${x}`), valores, { paramTypes })).rows
}, { typed: (v, tipo) => new Valor(v, tipo), unsafe: async t => (await (await db()).exec(t)).at(-1)?.rows })

export default () => Object.assign(consulta(base), { begin: async f => (await base()).transaction(t => f(consulta(() => t))), end: async () => {} })

// Para las pruebas: PGlite deja un reloj de diez segundos en marcha y, si no se cierra, el proceso no acaba hasta que suena. No va en end(), que lib/espera/base.js llama cada vez que cambia de conexión
export const cierra = async () => (await globalThis.baseDePega)?.close()
