// La conexión con la base de datos, que es un Postgres en Supabase. Solo se usa en el servidor
import postgres from 'postgres'
import { RAICES } from './certificado.js'

// Lo que recomienda Supabase para funciones que se encienden y se apagan: su pooler en modo transacción (puerto 6543), una conexión por servidor y sin sentencias preparadas.
// Ese pooler se cuelga si se le mandan varias consultas seguidas sin esperar respuesta, y para eso está max_pipeline
// Con ssl se comprueban el certificado y el nombre del servidor. Lo que ponga la dirección, como ?sslmode=disable, no lo cambia
const abre = () => {
  const url = process.env.DATABASE_URL; if (!url) throw new Error('Falta DATABASE_URL')
  return postgres(url, { max: 1, prepare: false, fetch_types: false, max_pipeline: 1, ssl: /^(localhost|127\.0\.0\.1)$/.test(new URL(url).hostname) ? false : { ca: RAICES }, connect_timeout: 5, query_timeout: 5, queue_timeout: 10, cancel_timeout: 1, unref_sockets: true, onnotice: () => {} })
}
let sql, usos = 0
// Vercel congela el servidor entre visitas, con el reloj parado: si la conexión se deja abierta para luego, no la cierra nadie. El pooler admite 200, y con 200 servidores congelados no entra nadie más
// Por eso la cierra quien acaba el último, antes de contestar
async function usa(f) {
  usos++; try { return await f(sql ??= abre()) } finally { if (!--usos) { const s = sql; sql = null; await s?.end({ timeout: 0 }).catch(() => {}) } }
}
// Cada valor va con su tipo. Si no, el paquete se lo pregunta antes a la base, y cada consulta son dos viajes en vez de uno. Por eso las fechas llevan ::date
const TIPOS = { string: 25, number: 23, boolean: 16 }
const conTipos = s => Object.assign((textos, ...v) => s(textos, ...v.map(x => typeof x in TIPOS ? s.typed(x, TIPOS[typeof x]) : x)), { unsafe: t => s.unsafe(t) })

// Se intenta tres veces: a veces la base no contesta, y a veces dos personas piden lo mismo a la vez y a una le toca volver a mirar cómo ha quedado. Con firme, el error es nuestro y repetir no lo arregla
const insiste = async (f, vale = () => true) => {
  for (let i = 0; ; i++) try { return await usa(f) } catch (e) {
    if (i === 2 || e.firme || !vale()) throw e
    console.error('La base de datos ha fallado y se repite:', e.code ?? e.message); await new Promise(s => setTimeout(s, Math.random() * 100))
  }
}
export const lee = f => insiste(s => f(conTipos(s)))
// Todo o nada. f recibe el sql de la transacción. Si falla al confirmar no se repite: puede que se haya guardado
export const cambia = f => { let hecha; return insiste(s => { hecha = false; return s.begin(async t => { const r = await f(conTipos(t)); hecha = true; return r }) }, () => !hecha) }
