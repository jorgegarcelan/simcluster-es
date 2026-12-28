// La base de datos de la lista de espera, desde tu ordenador: traer la lista de Blob, las copias y la marcha atrás. No se publica. Toca la lista real. Las tablas se crean con db/migra.mjs.
//   npm run base                       cómo está todo. No cambia nada
//   npm run base -- mira               compara las tablas con la lista de Blob, persona a persona. No cambia nada
//   npm run base -- mira copia         lo mismo, con una copia
//   npm run base -- pasa               copia la lista de Blob a las tablas y comprueba que ha quedado igual. Se puede repetir. En Blob no toca nada
//   npm run base -- abre               deja que se apunte gente
//   npm run base -- cierra             se puede mirar, pero no apuntarse ni cambiar nada
//   npm run base -- guarda             hace una copia ahora, además de la de cada noche
//   npm run base -- restaura copia     pone las tablas como estaban en esa copia
//   npm run base -- vuelve             marcha atrás: deja la lista de Blob como están las tablas
//   npm run base -- borra              borra la lista de Blob, que ya no se usa. No se puede deshacer
// pasa, restaura y vuelve piden que la lista esté cerrada. En .env.lista tienen que estar DATABASE_URL y BLOB_READ_WRITE_TOKEN.
import * as base from '../lib/espera/base.js'
import { abre, borra, compara, copias, guarda, LISTA, mete, restaura, revisa, sinQuienSeHaIdo, trae, vuelca, vuelve } from '../lib/espera/copia.js'

const [orden = 'estado', copia] = process.argv.slice(2)
const cuantas = n => n === 1 ? '1 persona' : `${n} personas`, lineas = l => l.map(x => `  ${x}`).join('\n')

const ORDENES = {
  async estado() {
    const [{ abierta, ultimo }] = await base.lee(sql => sql`select abierta, ultimo from espera.estado`), { gente } = await vuelca(), l = await copias()
    console.log(`La lista está ${abierta ? 'abierta' : 'cerrada'}. Hay ${cuantas(gente.length)} y el último número es ${ultimo}.\n\nCopias:\n${lineas(l.map(c => `${c.pathname}  ${c.uploadedAt.toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}`)) || '  ninguna'}`)
  },
  async mira() {
    const { lista: l } = await trae(copia ?? LISTA), lista = copia ? l : sinQuienSeHaIdo(l), ahora = await vuelca(), mal = revisa(lista), r = compara(lista, ahora, { conserva: !!copia })
    if (mal.length) console.log(`${copia ?? 'La lista de Blob'} no se puede meter en las tablas:\n${lineas(mal)}\n`)
    console.log(`En ${copia ?? 'Blob'} hay ${cuantas(lista.gente.length)}, y en las tablas, ${cuantas(ahora.gente.length)}. ${r.length ? `Lo que cambia en las tablas:\n${lineas(r)}` : 'Son iguales.'}`)
  },
  async pasa() { const n = await mete(sinQuienSeHaIdo((await trae(LISTA)).lista)); console.log(`${cuantas(n)} en las tablas, igual que en Blob. La lista sigue cerrada: ábrela con «npm run base -- abre».`) },
  async abre() { await abre(true); console.log('Abierta.') },
  async cierra() { await abre(false); console.log('Cerrada. Se puede mirar, pero no apuntarse ni cambiar nada.') },
  async guarda() { const r = await guarda(); console.log(`${r.nombre}, con ${cuantas(r.personas)}.${r.borradas ? ` Se han borrado ${r.borradas} de hace más de dos semanas.` : ''}`) },
  async restaura() {
    if (!copia) throw new Error('Di qué copia: npm run base -- restaura copias/lista-2027-01-31.json')
    const r = await restaura(copia); console.log(`${cuantas(r.personas)} en las tablas, igual que en ${copia}.${r.antes ? ` Lo que había está en ${r.antes}.` : ''} La lista sigue cerrada: ábrela con «npm run base -- abre».`)
  },
  async vuelve() { const r = await vuelve(); console.log(`${cuantas(r.personas)} en ${LISTA}, igual que en las tablas.${r.antes ? ` Lo que había está en ${r.antes}.` : ''} Ya se puede volver a la versión anterior de la web.`) },
  async borra() { const r = await borra(); console.log(`${LISTA} ya no está en Blob. Tenía ${cuantas(r.personas)}. En las tablas hay ${cuantas(r.quedan)}.`) },
}
if (!Object.hasOwn(ORDENES, orden)) throw new Error(`No sé qué es «${orden}». Las órdenes están al principio de scripts/base.mjs.`)
try { await ORDENES[orden]() } catch (e) { if (!e.firme) throw e; console.error(`${e.message}${e.mal ? `\n${lineas(e.mal)}` : ''}`); process.exitCode = 1 }
