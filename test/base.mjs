// La base de datos de las pruebas. Por defecto es la de pega, sin instalar nada. Para pasarlas contra un Postgres de verdad, que es como se ve qué pasa cuando dos servidores escriben a la vez:
//   PRUEBA_BASE=postgres://postgres:clave@localhost:5432/postgres npm test
// Cada fichero de pruebas crea ahí su propia base y la borra al acabar: no toca las que haya
import { after } from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import '../desarrollo/gancho.mjs'
import '../desarrollo/pega.mjs'

const { PRUEBA_BASE } = process.env, { default: postgres } = await import('postgres'), abre = url => postgres(url, { max: 1, onnotice: () => {}, unref_sockets: true })
if (PRUEBA_BASE) {
  const url = new URL(PRUEBA_BASE), nombre = `prueba_${process.pid}`; if (!['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('PRUEBA_BASE tiene que estar en este ordenador')
  const jefe = abre(PRUEBA_BASE); await jefe.unsafe(`create database ${nombre}`); after(async () => { await jefe.unsafe(`drop database ${nombre} with (force)`) })
  url.pathname = nombre; process.env.DATABASE_URL = url.href
} else after((await import('../desarrollo/base.mjs')).cierra)
export const sql = abre(process.env.DATABASE_URL)
const TABLAS = new URL('../db/migraciones/', import.meta.url)
if (PRUEBA_BASE) for (const f of readdirSync(TABLAS).sort()) await sql.unsafe(readFileSync(new URL(f, TABLAS), 'utf8'))

export const vacia = () => sql.unsafe('truncate republica.personas, republica.cargos, republica.dias, republica.registro, republica.vetos, republica.concursos, republica.citaciones, republica.encuestas cascade; update republica.estado set ultimo = 0, abierta = true, encuestas_mirada = null, encuestas_bien = null')
// Todo lo que hay guardado, tal cual, para comprobar lo que no debería estar
export const todo = async () => {
  const tablas = await sql`select table_name as t from information_schema.tables where table_schema = 'republica'`, filas = []
  for (const { t } of tablas) filas.push(t, await sql.unsafe(`select * from republica.${t}`)); return JSON.stringify(filas)
}
