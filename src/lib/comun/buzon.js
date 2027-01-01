// El buzón de cada persona: lo que le ha pasado en el país, en cartas. No se guarda ninguna: salen de lo que contestan /api/panel, /api/concursos, /api/ideas y /api/postales, y cada navegador recuerda cuáles ha abierto
// De los votos solo se dice cuántos hay. Quién vota a quién no lo sabe ni el buzón
import { cierra, concurso, enFrase, primera } from './concursos.js'
import { embajada, FUERA, ruta, sitio } from './embajadas.js'
import { cuentaDerbi, derbi, diaDe, FUNDACION, num, numero, puesto, tareas } from './panel.js'
import { escribeA, MENSAJES } from './postales.js'
import { PROVINCIAS, rutaDe } from './provincias.js'
import { suyas, visados } from './visados.js'

const misma = (x, y) => x?.toLowerCase() === y?.toLowerCase(), HITOS = [50, 100, 250, 500, 1000, 2500, 5000, 10000], PRISA = 2 * 864e5, LLEGADAS = 8 // los días con llegadas que se cuentan
const lista = l => new Intl.ListFormat('es').format(l), arrobas = (l, max = 6) => lista([...l.slice(0, max).map(g => `@${g.a}`), ...l.length > max ? [`${num(l.length - max)} más`] : []])
const nombre = p => PROVINCIAS[p][1], personas = n => n === 1 ? 'una persona' : `${num(n)} personas`

// Lo que está pendiente sale de las tareas del panel: quién lo manda y, si hace falta, otro asunto
const MANDA = { sellar: ['Registro Civil', 'sello', 'Tu DNIA está sin sellar'], salir: ['Padrón Municipal', 'mapa', 'No sales en el mapa'], empadronarse: ['Padrón Municipal', 'sitio', 'Falta tu provincia'], cargo: ['Oficina de Empleo', 'paro', 'Sigues sin cargo'], jurar: ['Oficina de Protocolo', 'firma', 'Te falta jurar el cargo'], pais: ['Cuerpo Diplomático', 'avion', 'Falta decir en qué país vives'], votar: ['Junta Electoral', 'voto', 'Te falta votar'] }

// g: quién eres, como lo dice /api/lista. c: lo que da cuentas(), con concursos e ideas pedidos con ?mias. concursos: los que contesta /api/concursos. postales: las que te han mandado, que sí se guardan
// Cada carta: { id, v, de, icono, asunto, t, dice, cita, gente, haz, pendiente }. v cambia cuando cambia lo que cuenta, y entonces vuelve a estar sin abrir. t: cuándo pasó, si se sabe. dice: sus párrafos. haz: [qué se puede hacer, dónde]. pendiente: te pide algo, y sigue ahí hasta que lo haces. postal: es una postal, y va sin sobre
export function cartas(g, c, concursos = [], ahora = Date.now(), postales = []) {
  const alta = g.t ?? new Date(FUNDACION).toISOString(), desde = l => l.filter(x => x.t && x.t > alta), yo = x => misma(x.a, g.a), carta = (id, de, icono, asunto, resto) => ({ id, v: 1, de, icono, asunto, ...resto })
  const toca = tareas(g, c, true).filter(x => MANDA[x.id]).map(x => {
    const [de, icono, asunto] = MANDA[x.id], v = x.id === 'votar' && c.concurso
    return carta(`falta:${v ? `votar:${v.id}` : x.id}`, de, icono, asunto, { pendiente: true, dice: [v ? `El concurso para elegir ${enFrase(v)} se cierra el ${cierra(v)}, y no consta tu voto.` : x.dice, v && 'El voto es secreto. También para quien lleva la web.'].filter(Boolean), haz: [x.verbo, x.ruta], ...v && { v: new Date(v.hasta) - ahora < PRISA ? 'prisa' : 1 } })
  })

  // Lo tuyo: tus ideas y tus candidaturas. No se guarda cuándo llega cada firma ni cada voto, así que no llevan fecha
  const ideas = c.ideas ?? [], porFirmas = suyas(ideas, g.a).filter(i => i.firmas).sort((x, y) => y.firmas - x.firmas).map(i => {
    const mejor = ideas.every(x => x.id === i.id || x.firmas < i.firmas)
    return carta(`firmas:${i.id}`, 'Registro de Ideas', 'ideas', i.firmas === 1 ? 'Tu idea tiene una firma' : `Tu idea tiene ${num(i.firmas)} firmas`, { v: i.firmas, unidad: ['firma', 'firmas'], cita: i.texto, dice: [i.ultimas?.length && `${i.firmas === 1 ? 'La firma' : 'Entre las últimas firmas,'} ${arrobas(i.ultimas.slice(0, 3).map(a => ({ a })))}.`, mejor && ideas.length > 1 && 'Es la más firmada del país.'].filter(Boolean), haz: ['Ver las ideas', '/ideas'] })
  })
  const porVotos = [], cerrados = []
  for (const { id, abierto, candidaturas: l } of concursos) {
    const x = concurso(id, concursos), [mia] = suyas(l, g.a), va = x && primera(x, l); if (!x) continue
    if (abierto && mia?.votos) porVotos.push(carta(`votos:${id}`, 'Junta Electoral', 'voto', mia.votos === 1 ? `«${mia.texto}» tiene un voto` : `«${mia.texto}» tiene ${num(mia.votos)} votos`, { v: mia.votos, unidad: ['voto', 'votos'], dice: [`Se presenta para ${enFrase(x)}.`, va?.id === mia.id ? 'Va la primera.' : va && `Va primera «${va.texto}», con ${num(va.votos)}.`].filter(Boolean), haz: ['Ver cómo va', `/concursos/${id}`] }))
    if (!abierto && va && x.hasta > alta) cerrados.push(carta(`gana:${id}`, 'Junta Electoral', 'concursos', va.id && va.id === mia?.id ? `Has ganado con «${va.texto}»` : `Ha ganado «${va.texto}»`, { t: new Date(x.hasta).toISOString(), dice: [`Se cierra el concurso para elegir ${enFrase(x)}.`, va.id === mia?.id ? 'Lo tuyo entra en la Constitución.' : va.a && `Lo presentó @${va.a}.`].filter(Boolean), haz: ['Ver el resultado', `/concursos/${id}`] }))
  }

  // Lo que ha pasado cerca de ti, por días: quien llega a tu provincia o a tu embajada
  const cerca = g.p === FUERA ? g.e && [x => x.p === FUERA && x.e === g.e, `Embajada en ${embajada(g.e)}`, 'avion', `la embajada en ${embajada(g.e)}`, ruta(g.e)] : PROVINCIAS[g.p] && [x => x.p === g.p, `Padrón de ${nombre(g.p)}`, 'sitio', nombre(g.p), rutaDe(g.p)]
  const llegan = !cerca ? [] : [...Map.groupBy(desde(c.gente).filter(x => cerca[0](x) && !yo(x)), x => diaDe(x.t))].slice(-LLEGADAS).map(([dia, l]) => {
    const d = c.por.has(g.p) && derbi(g.p, c.por)
    return carta(`llegan:${g.e ?? g.p}:${dia}`, cerca[1], cerca[2], l.length === 1 ? `@${l[0].a} llega a ${cerca[3]}` : `Llegan ${num(l.length)} personas a ${cerca[3]}`, { v: l.length, t: l.at(-1).t, gente: l, dice: [l.length > 1 && `Son ${arrobas(l)}.`, d && cuentaDerbi(d)].filter(Boolean), haz: [g.p === FUERA ? 'Ver la embajada' : 'Ver la provincia', cerca[4]] })
  })
  const abre = (g.abrio ?? []).map(([e, t]) => carta(`abre:${e}`, 'Cuerpo Diplomático', 'avion', `Abres la embajada en ${embajada(e)}`, { t, dice: ['Se aceptan tus credenciales. Tu arroba queda en la placa de la puerta, aunque después te mudes.'], haz: ['Ver la placa', ruta(e)] }))
  const estrena = c.estrenos.filter(yo).map(({ p, t }) => carta(`estreno:${p}`, `Padrón de ${nombre(p)}`, 'bandera', `Estrenas ${nombre(p)}`, { t, dice: ['Antes de ti no vivía nadie. Queda escrito en su página, también si algún día te vas.'], haz: ['Ver la provincia', rutaDe(p)] }))
  const hitos = HITOS.filter(h => c.gente[h - 1]?.t > alta || c.gente[h - 1] && yo(c.gente[h - 1])).map(h => { const x = c.gente[h - 1]; return carta(`hito:${h}`, 'Instituto de Estadística', 'gente', `Ya somos ${num(h)}`, { t: x.t, gente: [x], dice: [yo(x) ? `La persona número ${num(h)} del país eres tú.` : `Con @${x.a}, el país llega a ${num(h)} personas.`], haz: ['Ver el panel', '/panel'] }) })

  // Las que recibe todo el mundo. De cuándo se le dio el cargo a alguien no se guarda nada: va con el día en que llegó, como en el Boletín
  const nuevas = [
    carta('retrato', 'Gabinete de Prensa', 'personas', 'Tu retrato oficial', { dice: ['Está hecho, con el aro de la República. También hay una cabecera con tu cargo y dónde vives.', 'Son para tu perfil de X. Los guardas y los subes tú.'], haz: ['Ver el retrato', '#retrato'] }),
    g.k && carta('cargo', 'Registro Civil', 'paro', 'Tu nombramiento', { v: g.k[0], t: alta, dice: [`Se te nombra ${g.k[0]}. ${g.k[1]}.`, 'El cargo no tiene sueldo ni horario, y no lo lleva nadie más.'], haz: ['Ver los trámites', '#tramites'] }),
    carta('alta', 'Registro Civil', 'personas', 'Ya constas', { t: alta, dice: [`Te corresponde el DNIA número ${num(g.n)}. Vale hasta que se caiga producción.`, `Tu alta sale en el Boletín Oficial, BOS núm. ${num(numero(new Date(alta)))}.`], haz: ['Leer el BOS', `/boletin/${numero(new Date(alta))}`] }),
  ].filter(Boolean)
  const correo = postales.map(x => carta(`postal:${x.id}`, `Postal de ${sitio(x.p, x.e)}`, 'postales', `Te escribe @${x.de.a}`, { t: x.t, postal: x, dice: [MENSAJES[x.m]], haz: ['Contestar', escribeA(x.de.a)] }))
  const conFecha = [...correo, ...cerrados, ...llegan, ...abre, ...estrena, ...hitos].sort((x, y) => (y.t ?? '') < (x.t ?? '') ? -1 : 1)
  return [...toca, ...porVotos, ...porFirmas, ...conFecha, ...nuevas]
}

// leidas: { id de la carta: su v cuando se abrió }
export const sinAbrir = (l, leidas = {}) => l.filter(x => leidas[x.id] !== x.v)
// Cuánto ha subido una cuenta desde que se leyó: «3 firmas más». Nada si no se había leído o si ha bajado
export const cuantoMas = ({ v, unidad }, antes) => unidad && v > antes ? `${v - antes === 1 ? `${unidad[0] === 'firma' ? 'Una' : 'Un'} ${unidad[0]}` : `${num(v - antes)} ${unidad[1]}`} más desde que lo miraste.` : ''

// ---------- Tus cifras
// Cada una: { id, icono, nombre, vale, nota, parte, haz: [qué, a dónde] }
export function tuyas(g, c, concursos = []) {
  const ideas = suyas(c.ideas, g.a), l = concursos.flatMap(({ candidaturas }) => suyas(candidaturas, g.a)), suma = (l, que) => l.reduce((s, x) => s + x[que], 0), sitio = c.gente.findIndex(x => misma(x.a, g.a)), despues = c.gente.length - 1 - sitio
  const v = visados(g, { concursos, ideas: c.ideas }, true), hechos = v.filter(x => !x.falta).length, d = c.por.has(g.p) && derbi(g.p, c.por), p = PROVINCIAS[g.p] && g.p !== FUERA && g.p, n = numero(new Date(g.t ?? FUNDACION))
  return [
    { id: 'numero', icono: 'personas', nombre: 'Tu número', vale: num(g.n), nota: sitio < 0 ? 'No sales en el mapa' : despues ? `Después ${despues === 1 ? 'ha llegado' : 'han llegado'} ${personas(despues)}` : 'Eres quien ha llegado más tarde', haz: ['Tu alta en el BOS', `/boletin/${n}`] },
    { id: 'visados', icono: 'sello', nombre: 'Visados', vale: num(hechos), unidad: `de ${num(v.length)}`, parte: hechos / v.length, nota: hechos === v.length ? 'Los tienes todos' : v.length - hechos === 1 ? 'Te falta uno' : `Te faltan ${num(v.length - hechos)}`, haz: ['Verlos', '#pasaporte'] },
    { id: 'firmas', icono: 'firma', nombre: 'Firmas', vale: num(suma(ideas, 'firmas')), nota: ideas.length ? `En ${ideas.length === 1 ? 'una idea tuya' : `${num(ideas.length)} ideas tuyas`}` : 'No has propuesto nada todavía', haz: [ideas.length ? 'Ver las ideas' : 'Proponer una', '/ideas'] },
    { id: 'votos', icono: 'voto', nombre: 'Votos', vale: num(suma(l, 'votos')), nota: l.length ? `Para ${l.length === 1 ? `«${l[0].texto}»` : `${num(l.length)} candidaturas tuyas`}` : 'No te has presentado a nada', haz: ['Ver los concursos', '/concursos'] },
    p ? { id: 'provincia', icono: 'sitio', nombre: nombre(p), vale: c.por.has(p) ? `${puesto(p, c.por)}.ª` : '—', nota: d ? cuentaDerbi(d) : 'Es la única con gente', haz: ['Ver la provincia', rutaDe(p)] }
      : { id: 'provincia', icono: 'sitio', nombre: 'Dónde vives', vale: g.e ? embajada(g.e) : '—', nota: g.p === FUERA ? g.e ? g.frente ? 'La embajada la llevas tú' : 'Fuera de España' : 'Fuera, sin decir el país' : 'Sin provincia todavía', haz: g.e ? ['Ver la embajada', ruta(g.e)] : ['Decirlo', '#sitio'] },
  ]
}
