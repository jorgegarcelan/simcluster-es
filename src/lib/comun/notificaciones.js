// Lo que le salta a cada persona al entrar: lo suyo, lo que ha cambiado desde la última vez y algo que puede hacer. Sale de lo que ya contestan las rutas. Qué se le ha dicho y cuándo entró por última vez lo recuerda cada navegador, así que no se guarda nada en el servidor
import { sinAbrir } from './buzon.js'
import { concurso, enOrden, queEspera } from './concursos.js'
import { embajada, ruta as rutaDeEmbajada, sitio } from './embajadas.js'
import { cuando, cuentas, FUNDACION, num, numero, tareas } from './panel.js'
import { escribeA } from './postales.js'
import { PROVINCIAS, rutaDe } from './provincias.js'

const PAUSA = 30 * 6e4, DIA = 864e5, CANSA = 5 * DIA, CABEN = 80 // cuánto hay que estar fuera para que sea otra visita, cuánto tarda en volver a proponerse lo mismo y cuántas cosas dichas se recuerdan
const misma = (x, y) => x?.toLowerCase() === y?.toLowerCase(), iso = t => new Date(t).toISOString()

// Lo que se ha estrenado en la web y la gente tiene que saber. Solo le sale a quien ya estaba antes de ese día. Al publicar algo así, añade aquí su renglón, arriba. si: a quién le sirve
export const NOVEDADES = [
  { id: 'despacho', t: '2027-01-01T21:00:00.000Z', titulo: 'Ya tienes despacho', dice: 'Con tu cargo en la puerta y lo que se puede hacer con él.', haz: ['Entrar', '/perfil/despacho'], dibujo: 'cartera', si: g => g.j && g.k && !g.jura },
  { id: 'postales', t: '2027-01-01T11:00:00.000Z', titulo: 'Ya hay correo', dice: 'Puedes mandar una postal a cualquiera que salga en el mapa. Le llega al buzón.', haz: ['Escribir una', '/postales'], dibujo: '/postales', si: g => g.j && g.p },
  { id: 'citaciones', t: '2026-12-30T15:15:00.000Z', titulo: 'Ya se puede citar', dice: 'Una carta oficial para quien falta en el país. La mandas tú por X.', haz: ['Citar a alguien', '/citaciones'], dibujo: '/citaciones' },
]

// ---------- Las visitas
// m: lo que recuerda el navegador, { a: de quién es, u: cuándo se miró la web por última vez, i: cuándo empezó esta visita, d: desde cuándo se cuentan los cambios, v: lo dicho, { id: [su v, cuándo] }, calla }. La primera vez se cuentan desde que llegó al país
export function visita(m, g, ahora = Date.now()) {
  const n = m && misma(m.a, g.a) ? m : { a: g.a, v: {}, ...m?.calla && { calla: true } }
  return n.u && ahora - n.u < PAUSA ? { ...n, u: ahora } : { ...n, u: ahora, i: ahora, d: n.u ? iso(n.u) : g.t ?? iso(FUNDACION), primera: !n.u }
}
// Cuando ya se le ha enseñado una
export const dicha = (m, x, ahora = Date.now()) => ({ ...m, v: Object.fromEntries([...Object.entries(m.v).filter(([id]) => !x.marca.some(([y]) => y === id)), ...x.marca.map(([id, v]) => [id, [v, ahora]])].slice(-CABEN)) })

// ---------- Qué se dice
// g: quién es. r: lo que dan las rutas, con ?mias. cartas y leidas: su buzón. m: lo de visita(). ruta: dónde está, para no mandarle a donde ya está
// Cada una: { id, de: quién lo manda, titulo, cita, dice, filas: [[qué, dónde]], haz: [qué, dónde], marca: lo que con ella queda dicho, [[id, v]], y el dibujo: gente, o dibujo, que es una página del menú, un sobre o la cartera }. Como mucho, una de cada clase
export function notificaciones({ g, r, cartas, leidas = {}, m, ruta = '', ahora = Date.now() }) {
  if (m.calla) return []
  const suya = lasCartas(cartas, leidas, m)
  return [suya, cambios(g, r, m, ahora, suya?.gente), algoQueHacer(g, r, cartas, m, ruta, ahora)].filter(Boolean)
}

// Lo suyo: las cartas que no ha pedido ni ha provocado, de la que más importa a la que menos. Si hay varias, se cuenta la primera
const LLEGAN = ['postal', 'gana', 'votos', 'firmas', 'llegan', 'hito'], clase = c => LLEGAN.indexOf(c.id.split(':')[0])
function lasCartas(cartas, leidas, m) {
  const cerradas = sinAbrir(cartas, leidas), l = cerradas.filter(c => clase(c) >= 0 && m.v[c.id]?.[0] !== c.v).sort((x, y) => clase(x) - clase(y)), [c] = l, mas = cerradas.length - 1
  return c && { id: `carta:${c.id}:${c.v}`, de: c.de, titulo: c.asunto, cita: c.postal ? c.dice[0] : c.cita, dice: [!c.postal && c.dice[0], mas > 0 && `${mas === 1 ? 'Hay otra carta' : `Hay ${num(mas)} cartas más`} en tu buzón.`].filter(Boolean).join(' '), haz: ['Abrir el buzón', '/perfil#buzon'], marca: l.map(c => [c.id, c.v]), ...c.gente ? { gente: c.gente } : { dibujo: c.postal ? '/postales' : 'sobre' } }
}

// Lo que ha pasado en el país mientras no estaba. Cada renglón lleva a lo suyo. contados: la gente que ya sale en su carta
const FILAS = 4
function cambios(g, r, m, ahora, contados = []) {
  const id = `cambios:${m.d}`; if (m.v[id]) return null
  const nuevo = l => (l ?? []).filter(x => x.t && x.t > m.d && !misma(x.a ?? x.abrio, g.a)), pon = (l, una, varias) => l.length ? [l.length === 1 ? una(l[0]) : varias(l)] : [], nombres = l => new Intl.ListFormat('es').format(l)
  const altas = nuevo(r.gente).filter(x => !contados.some(y => misma(x.a, y.a))).reverse(), juran = (r.gente ?? []).filter(x => x.jura?.[1] > m.d && !misma(x.a, g.a)), hoy = `/boletin/${numero(ahora)}`
  const filas = [
    ...(r.concursos ?? []).map(x => ({ ...x, c: concurso(x.id, r.concursos) })).filter(({ c, abierto, espera }) => c?.desde && abierto && !espera && iso(c.desde) > m.d).map(({ c }) => [`Ya se vota: ${c.titulo}`, `/concursos/${c.id}`]),
    ...pon(altas, x => [`@${x.a} llega a ${sitio(x.p, x.e)}`, x.ver], l => [`${num(l.length)} personas más`, '/gente']),
    ...pon(nuevo((r.embajadas ?? []).filter(x => x.abrio)), x => [`Abre la embajada en ${embajada(x.e)}`, rutaDeEmbajada(x.e)], l => [`Abren ${num(l.length)} embajadas`, '/embajadas']),
    ...pon(nuevo(r.estrenos), x => [`Se estrena ${PROVINCIAS[x.p][1]}`, rutaDe(x.p)], l => [l.length < 4 ? `Se estrenan ${nombres(l.map(x => PROVINCIAS[x.p][1]))}` : `Se estrenan ${num(l.length)} provincias`, '/provincias']),
    ...(r.concursos ?? []).flatMap(x => pon(nuevo(x.candidaturas), y => [`@${y.a} se presenta con «${y.texto}»`, `/concursos/${x.id}`], l => [`${num(l.length)} candidaturas más para ${concurso(x.id).titulo.replace(/^\S+/, a => a.toLowerCase())}`, `/concursos/${x.id}`])),
    ...pon(nuevo(r.ideas), x => [`Una idea de @${x.a}`, `/ideas/${x.id}`], l => [`${num(l.length)} ideas nuevas`, '/ideas']),
    ...pon(juran, x => [`@${x.a} jura su cargo`, hoy], l => [`${num(l.length)} personas juran su cargo`, hoy]),
  ].slice(0, FILAS)
  return filas.length ? { id, de: 'Boletín Oficial', titulo: m.primera ? 'Desde que llegaste' : 'Mientras no estabas', dice: cuando(m.d, ahora) === 'Hoy' ? '' : `Desde ${cuando(m.d, ahora) === 'Ayer' ? 'ayer' : `el ${cuando(m.d, ahora)}`}:`, filas, marca: [[id, 1]], ...altas.length ? { gente: altas } : { dibujo: '/boletin' } } : null
}

// Algo que puede hacer: primero, lo que le falta; luego, lo que se ha estrenado, y si no, una propuesta. Una por visita, la misma no vuelve en unos días, y en el panel, ninguna de las tres que ya se ven. Quien acaba de llegar viene de la toma de posesión, que ya se lo ha contado
function algoQueHacer(g, r, cartas, m, ruta, ahora) {
  const alta = g.t ?? iso(FUNDACION); if (ahora - Date.parse(alta) < 2 * PAUSA || Object.entries(m.v).some(([id, [, t]]) => /^(haz|nuevo):/.test(id) && t >= m.i)) return null
  const pon = (si, id, de, titulo, resto) => si ? [{ id: `haz:${id}`, de, titulo, ...resto }] : [], c = cuentas(r, ahora), lo = tareas(g, c, !!g.j), toca = Object.fromEntries(lo.map(x => [x.id, x])), aLaVista = ruta === '/panel' ? lo.slice(0, 3).map(x => x.id) : [], deLa = (id, de, titulo, dibujo) => pon(toca[id], id, de, titulo, toca[id] && { dice: toca[id].dice, haz: [toca[id].verbo, toca[id].ruta], dibujo })
  const ultima = (r.gente ?? []).findLast(x => x.t && !misma(x.a, g.a)), idea = (r.ideas ?? []).filter(i => !i.mia && !i.firmada && !misma(i.a, g.a)).sort((x, y) => y.firmas - x.firmas)[0]
  const primero = enOrden(r.concursos ?? [])[0], viene = primero?.espera && !primero.candidaturas.some(x => x.mia) && concurso(primero.id, r.concursos)
  const l = [
    ...cartas.filter(x => x.pendiente).map(x => ({ id: `haz:${x.id}`, de: x.de, titulo: x.asunto, dice: x.dice[0], haz: x.haz, dibujo: { 'falta:jurar': 'cartera', 'falta:salir': '/mapa', 'falta:empadronarse': '/mapa', 'falta:pais': '/embajadas' }[x.id] ?? (x.id.startsWith('falta:votar') ? '/concursos' : '/que-es') })),
    ...NOVEDADES.filter(x => x.t > alta && x.t <= iso(ahora) && !m.v[`nuevo:${x.id}`] && (!x.si || x.si(g))).map(({ id, t, titulo, dice, haz, dibujo }) => ({ id: `nuevo:${id}`, de: `Novedad del ${new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).format(new Date(t))}`, titulo, dice, haz, dibujo })),
    ...pon(g.j && g.p && ultima && ahora - Date.parse(ultima.t) < 3 * DIA, 'bienvenida', 'Correo de la República', `Da la bienvenida a @${ultima?.a}`, ultima && { dice: `Acaba de llegar a ${sitio(ultima.p, ultima.e)}. Una postal tuya le llega al buzón.`, haz: ['Escribirle', escribeA(ultima.a)], gente: [ultima] }),
    ...pon(g.j && idea, 'firmar', 'Registro de Ideas', '¿Firmas esta idea?', idea && { cita: idea.texto, dice: `La propone @${idea.a}${idea.firmas ? ` y lleva ${idea.firmas === 1 ? 'una firma' : `${num(idea.firmas)} firmas`}` : ''}.`, haz: ['Leerla', `/ideas/${idea.id}`], dibujo: '/ideas', idea }),
    ...pon(g.j && viene, 'preparar', 'Junta Electoral', 'Prepara tu propuesta', viene && { dice: `${viene.titulo}. ${queEspera(viene)}`, haz: ['Ver las bases', `/concursos/${viene.id}`], dibujo: '/concursos' }),
    ...deLa('presentarse', 'Junta Electoral', 'Preséntate al concurso', '/concursos'),
    ...pon(toca.proponer, 'proponer', 'Registro de Ideas', '¿Qué le falta al país?', { dice: 'Lo dices en 280 caracteres, y la gente lo firma.', haz: ['Proponer una idea', '/ideas'], dibujo: '/ideas' }),
    ...deLa('citar', 'Registro Civil', 'Cita a quien falta', '/citaciones'),
    ...deLa('repoblar', 'Instituto de Estadística', toca.repoblar?.titulo, '/mapa'),
  ]
  const x = l.find(x => !(m.v[x.id]?.[1] > ahora - CANSA) && !aLaVista.includes(x.id.split(':').find(y => !/^(haz|falta)$/.test(y))) && x.haz[1].split(/[?#]/)[0] !== ruta); return x ? { ...x, marca: [[x.id, 1]] } : null
}
// A quien llega por un enlace y no sabe qué es esto
export const PARA_NADIE = { id: 'nadie', de: 'Registro Civil', titulo: 'Aquí hay un cargo para ti', dice: 'Sale de tus tuits, y se jura.', haz: ['Ver cómo', '/jura'], dibujo: 'cartera' }
