// Para ver la lista y tocarla desde tu ordenador. No se publica.
//   npm run lista                          la lista entera
//   npm run lista -- apunta arroba
//   npm run lista -- quita arroba
//   npm run lista -- cargo arroba "Embajador de Algo" "Por lo que sea"
//   npm run lista -- provincia arroba Madrid
//   npm run lista -- perfil arroba Madrid    la que pone en su perfil de X, hasta que elija
//   npm run lista -- mapa arroba no    le quita del mapa; sin el «no», le devuelve
//   npm run lista -- cuentas           le pregunta a X el número de cuenta de quien entró antes de que se guardara. X cobra por cada una, y hace falta X_BEARER_TOKEN en .env.lista
import { apunta, arroba, muestra, pon, ponCuenta, quita, sinCuenta, situa, todas } from '../src/lib/servidor/lista.js'
import { cuentasDe } from '../src/lib/servidor/x.js'
import { sitio } from '../src/lib/comun/embajadas.js'
import { PROVINCIAS } from '../src/lib/comun/provincias.js'
const [orden, v] = process.argv.slice(2), a = arroba(v)
if (orden === 'cuentas') {
  const l = await sinCuenta(), son = l.length ? await cuentasDe(l) : {}, no = []; for (const q of l) if (son[q.toLowerCase()]) await ponCuenta(q, son[q.toLowerCase()]); else no.push(q)
  console.log(`${l.length - no.length} cuentas puestas.${no.length ? ` X no encuentra ${no.map(q => `@${q}`).join(', ')}: puede que ya no usen esa arroba.` : ''}`)
} else if (orden && !a) console.log('Falta una arroba válida.')
else if (orden === 'mapa') { const si = process.argv[4] !== 'no', r = await muestra(a, null, si); console.log(r.fuera ? `@${a} no está en la lista.` : `@${r.a} ${si ? 'sale' : 'ya no sale'} en el mapa.`) }
else if (orden === 'provincia' || orden === 'perfil') {
  const q = process.argv.slice(4).join(' ').trim().toLowerCase(), p = Object.keys(PROVINCIAS).find(c => c === q || PROVINCIAS[c].some(n => n.toLowerCase() === q)); if (!p) throw new Error('Esa provincia no está. Escríbela con sus tildes, como en el desplegable de la página.')
  const r = await situa(a, null, p, orden === 'perfil' ? 'px' : 'p'); console.log(r.fuera ? `@${a} no está en la lista.` : `@${r.a}: ${PROVINCIAS[p][1]}.`)
}
else if (orden === 'cargo') {
  const k = process.argv.slice(4, 6).map(t => t.trim()).filter(Boolean); if (k.length !== 2) throw new Error('Faltan el cargo y el motivo, cada uno entre comillas.')
  const r = await pon(a, k); console.log(r.fuera ? `@${a} no está en la lista.` : r.otra ? `Ese ya lo tiene @${r.otra}.` : `@${r.a}: ${k[0]}.`)
} else if (orden === 'apunta') { const r = await apunta(a); console.log(r.ya ? `@${r.a} ya iba de número ${r.n}.` : `@${r.a} va de número ${r.n}.`) }
else if (orden === 'quita') console.log((await quita(a, null)).quitada ? `@${a} ya no está.` : `@${a} no estaba.`)
else {
  const l = await todas()
  for (const g of l) console.log(String(g.n).padStart(5), `@${g.a}`.padEnd(18), new Date(g.t).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' }).padEnd(21), `${sitio(g.p ?? g.px, g.e) ?? ''}${!g.p && g.px ? ' (su perfil)' : ''}${g.x ? ' (sin mapa)' : ''}`.padEnd(34), g.j ? 'sellado' : '       ', g.k?.[0] ?? '')
  console.log(`\n${l.length} en la lista.`)
}
