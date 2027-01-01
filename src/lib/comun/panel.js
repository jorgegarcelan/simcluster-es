// El estado del país: qué cifras salen en el panel, de dónde sale cada una y qué puede hacer cada cual para moverlas. Se calcula con lo que ya es público, que es lo que contestan /api/panel, /api/concursos, /api/ideas y /api/fundadores. No se guarda nada
// Lo que no ha llegado va sin definir, y entonces lo que depende de ello no sale
import { cierra, concurso, dinero, enFrase, enOrden, esDinero, primera } from './concursos.js'
import { FUERA } from './embajadas.js'
import { GEO } from './geo.js'
import { semilla } from './grabado.js'
import { PROVINCIAS, rutaDe } from './provincias.js'
import { WEB } from './web.js'

export const FUNDACION = Date.UTC(2026, 11, 27, 12) // quien se apuntó ese día no tiene guardada la fecha
export const AVISOS = 'https://github.com/jorgegarcelan/simcluster-es/issues'
const DIA = 864e5, CURVA = 30, HITOS = [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000]
export const IDS = Object.keys(GEO)
const nombre = p => PROVINCIAS[p][1], largo = p => PROVINCIAS[p][0], misma = (x, y) => x?.toLowerCase() === y?.toLowerCase()
const cifra = new Intl.NumberFormat('es', { maximumFractionDigits: 1 }), enMadrid = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }) // en sueco, la fecha es AAAA-MM-DD
export const num = n => cifra.format(n)
export const diaDe = t => enMadrid.format(new Date(t ?? FUNDACION)) // el día de aquí, como AAAA-MM-DD
const enPalabras = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cuando = (t, ahora) => { const d = diaDe(t); return d === diaDe(ahora) ? 'Hoy' : d === diaDe(ahora - DIA) ? 'Ayer' : enPalabras.format(new Date(t)) }
export const parte = (x, total) => total ? x / total : 0
export const pct = (x, total) => `${num(100 * parte(x, total))}\u00a0%`
const mayuscula = t => t[0].toUpperCase() + t.slice(1)
const personas = n => n === 1 ? 'una persona' : `${num(n)} personas`

// Lo que se escribe en X. Quien pulsa lo puede cambiar antes de publicarlo
export const enX = (texto, ruta = '/panel') => 'https://x.com/intent/post?' + new URLSearchParams({ text: `${texto}\n\n${WEB}${ruta}` })

// ---------- El recuento
// gente: quien sale en el mapa, por orden de llegada, con t, cuándo llegó. embajadas: las abiertas. estrenos: las provincias estrenadas, que pueden haberse quedado sin nadie. avisos: cuántos hay abiertos en GitHub
export function cuentas({ gente, embajadas = [], estrenos = [], concursos, ideas, avisos }, ahora = Date.now()) {
  const por = Map.groupBy(gente.filter(g => GEO[g.p]), g => g.p), va = concursos && enOrden(concursos.filter(c => c.abierto && !c.espera))[0], cuantos = f => gente.filter(f).length
  return {
    gente, n: gente.length, por, embajadas, estrenos, estrenadas: new Set(estrenos.map(e => e.p)), ideas, avisos, ahora, conX: cuantos(g => g.j), sinCargo: cuantos(g => !g.k), sinJurar: cuantos(g => g.k && !g.jura), sinSitio: cuantos(g => !g.p), fuera: cuantos(g => g.p === FUERA), sinPais: cuantos(g => g.p === FUERA && !g.e),
    vacias: IDS.filter(p => !por.has(p)), moneda: dinero(concursos),
    ...va && { concurso: { ...concurso(va.id, concursos), candidaturas: va.candidaturas, votos: va.candidaturas.reduce((s, x) => s + x.votos, 0), quedan: Math.max(0, Math.ceil((new Date(concurso(va.id, concursos).hasta) - ahora) / DIA)) } },
  }
}
// Quien vota puede haberse quitado del mapa, y entonces no está en conX
const votantes = c => Math.max(c.conX, c.concurso.votos)

// Cuántos había al acabar cada día, hasta hoy. Lo que no tiene fecha es del primero
export function curva(fechas, ahora) {
  const hoy = enMadrid.format(ahora), dias = []; for (let t = FUNDACION; ; t += DIA) { dias.push(enMadrid.format(t)); if (dias.at(-1) >= hoy) break }
  const suyos = fechas.map(diaDe); return dias.slice(-CURVA).map(d => suyos.filter(x => x <= d).length)
}
// Cuánto han crecido los cargos: lo que miden los diez últimos frente a los de antes. Con pocos no dice nada
export function inflacion(cargos) {
  if (cargos.length < 20) return null
  const media = l => l.reduce((s, k) => s + k.length, 0) / l.length; return media(cargos.slice(-10)) / media(cargos.slice(0, -10)) - 1
}

// ---------- Los indicadores
// Cada uno: { id, icono, nombre, vale, unidad, nota, curva o parte: lo que se dibuja, haz: [qué, a dónde], broma: lo que se añade al contarlo en X }
export function indicadores(c) {
  const { n, gente, por, ideas, avisos, vacias, ahora } = c, de = (x, total = n) => ({ vale: num(100 * parte(x, total)), unidad: '%', parte: parte(x, total) })
  const altas = curva(gente.map(g => g.t), ahora), nuevas = altas.at(-1) - (altas.at(-2) ?? altas.at(-1)), [capital, suyos] = [...por].reduce((m, x) => x[1].length > (m[1]?.length ?? 0) ? x : m, [])
  const sube = inflacion(gente.flatMap(g => g.k ?? [])), edad = Math.round(gente.reduce((s, g) => s + Math.max(0, ahora - new Date(g.t ?? FUNDACION)), 0) / DIA / (n || 1)), sinSellar = n - c.conX
  return [
    { id: 'poblacion', icono: 'gente', nombre: 'Población', vale: num(n), nota: nuevas > 0 ? nuevas === 1 ? 'Una persona más que ayer' : `${num(nuevas)} más que ayer` : n ? 'Las mismas personas que ayer' : 'Todavía no hay nadie', curva: altas, haz: ['Subirla', '#llegar'], broma: 'Caben más.' },
    { id: 'paro', icono: 'paro', nombre: 'Paro', ...de(c.sinCargo), nota: `${c.sinCargo ? mayuscula(personas(c.sinCargo)) : 'Nadie'} sin cargo`, haz: ['Bajarlo', '#empleo'], broma: c.sinCargo ? `${personas(c.sinCargo)} sin cargo, en un país que los regala.` : 'Hay más cargos que trabajo.' },
    ideas && { id: 'pib', icono: 'ideas', nombre: 'PIB', vale: num(ideas.length), nota: 'Producto de Ideas Brutas', curva: curva(ideas.map(i => i.t), ahora), haz: ['Subirlo', '/ideas'], broma: 'Es el Producto de Ideas Brutas, y se sube proponiendo una.' },
    c.concurso && { id: 'participacion', icono: 'voto', nombre: 'Participación', ...de(c.concurso.votos, votantes(c)), nota: `${c.concurso.votos === 1 ? 'Un voto' : `${num(c.concurso.votos)} votos`} de ${num(votantes(c))}`, haz: ['Subirla', `/concursos/${c.concurso.id}`], broma: 'El resto lo está pensando.' },
    { id: 'sumergida', icono: 'sumergida', nombre: 'Economía sumergida', ...de(sinSellar), nota: `${num(sinSellar)} DNIA sin sellar`, haz: ['Aflorarla', '#papeles'], broma: `Hay ${num(sinSellar)} DNIA sin sellar y nadie ha visto nada.` },
    { id: 'vacias', icono: 'sitio', nombre: 'Suelo vacío', vale: num(vacias.length), nota: 'provincias de 52', parte: vacias.length / 52, haz: ['Llenarlo', '#repoblacion'], broma: `${vacias.length ? 'Son las provincias donde no vive nadie. Se aparca muy bien' : 'Hay gente en las 52 provincias'}.` },
    capital && { id: 'centralismo', icono: 'centro', nombre: 'Centralismo', ...de(suyos.length), nota: `vive en ${nombre(capital)}`, haz: ['Repartirlo', '#repoblacion'], broma: `Es la gente que vive en ${nombre(capital)}, que dice que se va el fin de semana.` },
    sube !== null && { id: 'inflacion', icono: 'sube', nombre: 'Inflación', vale: num(100 * sube), unidad: '%', nota: `Los cargos nuevos son más ${sube < 0 ? 'cortos' : 'largos'}`, haz: ['Contribuir', '/perfil'], broma: `Los cargos nuevos son más ${sube < 0 ? 'cortos' : 'largos'} que los de antes.` },
    { id: 'fuga', icono: 'avion', nombre: 'Fuga de cerebros', ...de(c.fuera), nota: `${c.fuera === 1 ? 'Una persona vive' : `${num(c.fuera)} viven`} fuera`, haz: ['Dar embajada', '/embajadas'], broma: 'Se han ido, pero siguen en el timeline.' },
    { id: 'edad', icono: 'dia', nombre: 'Edad media', vale: num(edad), unidad: edad === 1 ? 'día' : 'días', nota: 'desde que llegó cada cual', haz: ['Rejuvenecerla', '#llegar'], broma: 'Un país joven.' },
    avisos !== undefined && { id: 'deuda', icono: 'codigo', nombre: 'Deuda técnica', vale: num(avisos), nota: `${avisos === 1 ? 'aviso abierto' : 'avisos abiertos'} en GitHub`, haz: ['Pagar un plazo', AVISOS], broma: 'Son los avisos abiertos en GitHub. No hay plan de pagos.' },
    { id: 'gobierno', icono: 'gobierno', nombre: 'Gobierno', vale: '0', nota: 'ministros, desde siempre', haz: ['Ver cuándo', '/hoja-de-ruta'], broma: 'Cero ministros, y de momento no se ha notado.' },
  ].filter(Boolean)
}
export const cuentaIndicador = ({ nombre: que, vale, unidad = '', broma }) => enX(`${que} en la República del Simcluster: ${vale}${unidad && `\u00a0${unidad}`}. ${mayuscula(broma)}`)

// ---------- Las provincias
const lejos = (a, b) => Math.hypot(GEO[a].x - GEO[b].x, GEO[a].y - GEO[b].y)
export const porCerca = (p, l) => l.toSorted((x, y) => lejos(p, x) - lejos(p, y))
// La que pilla más cerca de p. Quien vive fuera o no ha dicho dónde no tiene ninguna cerca, y le toca siempre la misma, que sale de su arroba. Así no se empeña todo el mundo en repoblar la misma
export const cerca = (p, l, a = '') => GEO[p] ? porCerca(p, l)[0] : l[semilla(a.toLowerCase()) % (l.length || 1)]
// Con quién se pica una provincia: la que tiene justo por encima o, si va la primera, la que le sigue. Si hay varias iguales, la que esté más cerca. { p, n, puesto, rival, suyos }, o nada si no vive nadie en ella o no hay otra
export function derbi(p, por) {
  const n = por.get(p)?.length, l = [...por].filter(([x]) => x !== p).map(([x, { length }]) => [x, length]); if (!n || !l.length) return null
  const encima = l.filter(([, m]) => m >= n), suyos = encima.length ? Math.min(...encima.map(([, m]) => m)) : Math.max(...l.map(([, m]) => m))
  return { p, n, puesto: puesto(p, por), rival: cerca(p, l.filter(([, m]) => m === suyos).map(([x]) => x)), suyos }
}
export const puesto = (p, por) => 1 + [...por.values()].filter(l => l.length > (por.get(p)?.length ?? 0)).length
export const cuentaDerbi = d => d.suyos > d.n ? `${nombre(d.rival)} va por delante, por ${personas(d.suyos - d.n)}.` : d.suyos < d.n ? `${nombre(d.rival)} viene detrás, a ${personas(d.n - d.suyos)}.` : `${nombre(d.rival)} tiene la misma gente. Hace falta una persona para desempatar.`
// Lo que se cuenta en X de una provincia donde vive alguien. d: su derbi. suya: si quien lo cuenta vive en ella
export const cuentaProvincia = (p, d, suya) => enX(d ? `${nombre(p)} contra ${nombre(d.rival)}: ${num(d.n)} a ${num(d.suyos)}. ${suya ? d.suyos >= d.n ? 'Hace falta gente.' : 'No os confiéis.' : 'Esto se arregla empadronándose.'}` : `En ${nombre(p)} (${largo(p)}) ya hay gente. En el resto del país, no.`, rutaDe(p))
// Quién estrenó la última provincia: { p, g }, o nada si no se sabe. Las que ya tenían gente cuando se empezó a apuntar no llevan fecha
export const estreno = ({ estrenos, gente }) => { const u = estrenos.findLast(e => e.t), g = u?.a && gente.find(x => misma(x.a, u.a)); return g ? { p: u.p, g } : null }

// ---------- Lo que se hace entre todos
export const hito = n => HITOS.find(h => h > n) ?? n + 1
// A quién le toca avisar a cada cual: alguien de su provincia o, si no hay, de cualquier otra. Sale de su arroba, para que no le escriba todo el mundo a la misma persona
export function aQuien(yo, l) {
  const otras = l.filter(g => !misma(g.a, yo.a)), suyas = otras.filter(g => g.p && g.p === yo.p), de = suyas.length ? suyas : otras
  return de[semilla(yo.a.toLowerCase()) % (de.length || 1)]
}

// Lo que alguien puede hacer ahora mismo, primero lo que más falta hace, con la cifra que mueve: cómo está y cómo se queda. g: quién mira, o null si no ha entrado. mias: si concursos e ideas dicen qué es suyo
// Cada una: { id, icono, titulo, dice, cifra, antes, luego, verbo, ruta }
// Lo público se guarda unos segundos, así que puede no contarte todavía: a quien le falta algo se le cuenta siempre, y así ninguna cifra baja de cero
export function tareas(g, c, mias = false) {
  const { n, ideas, vacias, concurso: v } = c, l = v?.candidaturas ?? [], va = v && primera(v, l), otras = l.filter(x => !x.mia), sinSellar = Math.max(1, n - c.conX), sinCargo = Math.max(1, c.sinCargo), ajena = ideas?.find(i => !i.mia && !i.firmada)
  const vacia = vacias.length > 0 && cerca(g?.p, vacias, g?.a), menos = x => [num(x), num(x - 1)], mas = x => [num(x), num(x + 1)], pon = (si, id, icono, titulo, dice, cual, [antes, luego], verbo, ruta) => si ? [{ id, icono, titulo, dice, cifra: cual, antes, luego, verbo, ruta }] : []
  const comoVa = va ? `Va primera «${va.texto}», con ${va.votos === 1 ? 'un voto' : `${num(va.votos)} votos`}.` : 'Nadie ha votado todavía.'
  const repoblar = !vacia ? [] : pon(true, 'repoblar', 'sitio', `Repoblar ${nombre(vacia)}`, `${GEO[g?.p] ? 'Es la que tienes más cerca de las que están vacías.' : 'No vive nadie.'} Basta con que llegue una persona de ${largo(vacia)}.`, 'Suelo vacío', menos(vacias.length), 'Buscar a alguien', buscaGente(vacia, c.estrenadas.has(vacia)))
  if (!g) return [
    ...pon(true, 'entrar', 'gente', 'Entrar en el país', 'Tus tuits deciden tu cargo. Si ya estás en la lista, al entrar sellas tu DNIA.', 'Población', mas(n), 'Entrar con X', '/api/x'),
    ...pon(l.length, 'mirar', 'voto', `Elegir ${v && enFrase(v)}`, comoVa, 'Votos', mas(v?.votos), 'Ver las candidaturas', `/concursos/${v?.id}#papeleta`),
    ...vacias.some(p => !c.estrenadas.has(p)) ? pon(true, 'estrenar', 'sitio', 'Estrenar provincia', 'La estrena la primera persona que llega. Puede que la tuya siga libre.', 'Suelo vacío', menos(vacias.length), 'Ver cuáles', '#repoblacion') : [],
  ]
  const cuenta = g.m !== false // quien no sale en el mapa no entra en las cifras, y no las puede mover
  return [
    ...pon(!g.j, 'sellar', 'sello', 'Entrar con X', 'Tu DNIA está sin sellar.', ...cuenta ? ['Economía sumergida', [pct(sinSellar, n), pct(sinSellar - 1, n)]] : ['', []], 'Entrar con X', '/api/x'),
    ...pon(!cuenta && !g.sitio, 'salir', 'mapa', 'Salir en el mapa', 'Te has quitado, y no cuentas en ninguna cifra.', 'Población', mas(n), 'Volver a salir', '/perfil'),
    ...pon(g.sitio, 'empadronarse', 'sitio', 'Empadronarte', 'Falta que digas en qué provincia vives.', 'Sin empadronar', menos(Math.max(1, c.sinSitio)), 'Decirlo', '/perfil#sitio'),
    ...pon(cuenta && !g.sitio && !g.k, 'cargo', 'paro', 'Conseguir un cargo', 'Sale de tus tuits, y no lo lleva nadie más.', 'Paro', [pct(sinCargo, n), pct(sinCargo - 1, n)], 'Dame un cargo', '/perfil'),
    ...pon(g.j && g.k && !g.sitio && !g.jura, 'jurar', 'firma', 'Jurar el cargo', 'Lo tienes, pero no has tomado posesión.', ...cuenta ? ['Cargos sin jurar', menos(Math.max(1, c.sinJurar))] : ['', []], 'Jurar', '/jura'),
    ...pon(cuenta && g.p === FUERA && !g.e && !g.sitio, 'pais', 'avion', 'Decir en qué país vives', 'Si su embajada no está abierta, la abres tú.', 'Fuera, sin decir dónde', menos(Math.max(1, c.sinPais)), 'Decirlo', '/perfil#sitio'),
    ...pon(mias && otras.length && !l.some(x => x.votada), 'votar', 'voto', `Votar ${v && enFrase(v)}`, `Se cierra el ${v && cierra(v)}. ${comoVa}`, 'Participación', v ? [v.votos, v.votos + 1].map(x => pct(x, Math.max(c.conX, v.votos + 1))) : [], 'Votar', `/concursos/${v?.id}#papeleta`),
    ...pon(true, 'citar', 'gente', 'Citar a alguien', `Eliges el motivo y le llega el papel en X. Faltan ${num(hito(n) - n)} para ser ${num(hito(n))}.`, 'Población', mas(n), 'Citar', '/citaciones'),
    ...pon(mias && ajena, 'firmar', 'firma', 'Firmar una idea', 'Hay una más abajo esperando la tuya.', 'Firmas', mas(ideas?.reduce((s, i) => s + i.firmas, 0)), 'Leerla', '#firma'),
    ...pon(mias && ideas && !ideas.some(i => i.mia), 'proponer', 'ideas', 'Proponer algo', ideas?.length ? `Con una idea más, el PIB crece un ${num(100 / ideas.length)}\u00a0%.` : 'La primera idea del país puede ser tuya.', 'PIB', mas(ideas?.length), 'Proponer', '/ideas'),
    ...repoblar,
    ...pon(mias && v && !l.some(x => x.mia), 'presentarse', v && esDinero(v) ? 'moneda' : 'voto', 'Presentar tu propuesta', `Para ${v && enFrase(v)}. Hay hasta el ${v && cierra(v)}.`, 'Candidaturas', mas(l.length), 'Presentarla', `/concursos/${v?.id}#presentarse`),
  ]
}
// Qué gana al entrar con X quien ya está en la lista: [icono, qué]. Solo lo que hoy es verdad: quien no sale en el mapa no firma la Constitución, y sin un concurso abierto no hay qué votar
export const ganas = (g, { concurso: v }) => [
  ['sello', 'Sellas tu DNIA'],
  g.m !== false && ['firma', 'Firmas la Constitución'],
  v && ['voto', `Votas ${enFrase(v)}`],
  ['ideas', 'Propones ideas y firmas las de otras personas'],
  ['movil', 'Tienes tu DNIA en el móvil y en el ordenador'],
].filter(Boolean)
// ya: si está estrenada y se ha quedado sin nadie
export const buscaGente = (p, ya) => enX(`En ${nombre(p)} (${largo(p)}) no vive nadie ${ya ? 'ahora mismo. Si eres de allí, la repueblas tú.' : 'todavía. Si eres de allí, la estrenas tú.'}`, rutaDe(p))
export const avisaSinSellar = a => enX(`@${a}, tu DNIA de la República del Simcluster está sin sellar. Se sella entrando con X, y ya firmas la Constitución.`)

// ---------- El Boletín Oficial: lo último que ha pasado y es público. De los votos no dice nada
// Cada anuncio: { id, que, t, quien: la persona, y lo que haga falta para contarlo }. Las primeras personas no tienen fecha, así que no salen
export function boletin({ gente, embajadas, ideas }, concursos = [], cuantos = 6) {
  const quien = new Map(gente.map(g => [g.a.toLowerCase(), g])), busca = ({ a, ver }) => quien.get(a.toLowerCase()) ?? { a, ver }
  return [
    ...gente.filter(g => g.t).map(g => ({ id: `alta-${g.a}`, que: 'alta', t: g.t, quien: g })),
    ...embajadas.filter(m => m.abrio).map(m => ({ id: `embajada-${m.e}`, que: 'embajada', t: m.t, quien: busca({ a: m.abrio }), e: m.e })),
    ...concursos.flatMap(({ id, candidaturas }) => candidaturas.map(x => ({ id: x.id, que: 'candidatura', t: x.t, quien: busca(x), concurso: id, texto: x.texto }))),
    ...(ideas ?? []).map(i => ({ id: i.id, que: 'idea', t: i.t, quien: busca(i), articulo: i.articulo, texto: i.texto })),
  ].sort((x, y) => x.t < y.t ? 1 : -1).slice(0, cuantos)
}
export const numero = ahora => Math.max(1, 1 + Math.round((Date.parse(enMadrid.format(ahora)) - Date.parse(enMadrid.format(FUNDACION))) / DIA)) // sale uno al día desde la fundación
