// La base de datos, desde tu ordenador: abrir y cerrar la lista, y las copias. No se publica. Toca la lista real. Las tablas se crean con db/migra.mjs.
//   npm run base                       cómo está todo. No cambia nada
//   npm run base -- mira copia         compara las tablas con esa copia, persona a persona. No cambia nada
//   npm run base -- abre               deja que se apunte gente
//   npm run base -- cierra             se puede mirar, pero no apuntarse ni cambiar nada
//   npm run base -- guarda             hace una copia ahora, además de la de cada noche
//   npm run base -- restaura copia     pone las tablas como estaban en esa copia
// restaura pide que la lista esté cerrada. En .env.lista tienen que estar DATABASE_URL y BLOB_READ_WRITE_TOKEN.
import * as base from '../src/lib/servidor/base.js'
import { abre, compara, copias, guarda, restaura, revisa, trae, vuelca } from '../src/lib/servidor/copia.js'

const [orden = 'estado', copia] = process.argv.slice(2)
const cuantas = n => n === 1 ? '1 persona' : `${n} personas`, lineas = l => l.map(x => `  ${x}`).join('\n')

const falta = que => { if (!copia) throw new Error(`Di qué copia: npm run base -- ${que} copias/lista-2027-01-31.json`) }

const ORDENES = {
  async estado() {
    const [{ abierta, ultimo }] = await base.lee(sql => sql`select abierta, ultimo from republica.estado`), { gente } = await vuelca(), l = await copias()
    console.log(`La lista está ${abierta ? 'abierta' : 'cerrada'}. Hay ${cuantas(gente.length)} y el último número es ${ultimo}.\n\nCopias:\n${lineas(l.map(c => `${c.pathname}  ${c.uploadedAt.toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}`)) || '  ninguna'}`)
  },
  async mira() {
    falta('mira'); const { lista } = await trae(copia), ahora = await vuelca(), mal = revisa(lista), r = compara(lista, ahora, { conserva: true })
    if (mal.length) console.log(`${copia} no se puede meter en las tablas:\n${lineas(mal)}\n`)
    console.log(`En ${copia} hay ${cuantas(lista.gente.length)}, y en las tablas, ${cuantas(ahora.gente.length)}. ${r.length ? `Lo que cambia en las tablas:\n${lineas(r)}` : 'Son iguales.'}`)
  },
  async abre() { await abre(true); console.log('Abierta.') },
  async cierra() { await abre(false); console.log('Cerrada. Se puede mirar, pero no apuntarse ni cambiar nada.') },
  async guarda() { const r = await guarda(); console.log(`${r.nombre}, con ${cuantas(r.personas)}.${r.borradas ? ` Se han borrado ${r.borradas} de hace más de dos semanas.` : ''}`) },
  async restaura() {
    falta('restaura'); const r = await restaura(copia); console.log(`${cuantas(r.personas)} en las tablas, igual que en ${copia}.${r.antes ? ` Lo que había está en ${r.antes}.` : ''} La lista sigue cerrada: ábrela con «npm run base -- abre».`)
  },
}
if (!Object.hasOwn(ORDENES, orden)) throw new Error(`No sé qué es «${orden}». Las órdenes están al principio de scripts/base.mjs.`)
try { await ORDENES[orden]() } catch (e) { if (!e.firme) throw e; console.error(`${e.message}${e.mal ? `\n${lineas(e.mal)}` : ''}`); process.exitCode = 1 }
