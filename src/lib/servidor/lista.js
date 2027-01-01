// La lista: la única puerta a las tablas de Postgres, junto con ideas.js, concursos.js y postales.js, que pasan por aquí para cambiar algo. Qué guarda cada una está en db/migraciones
import { createHash, randomBytes } from 'node:crypto'
import { del } from '@vercel/blob'
import { SUPERADMIN } from '../comun/equipo.js'
import { EMBAJADAS, FUERA } from '../comun/embajadas.js'
import { PROVINCIAS } from '../comun/provincias.js'
import * as base from './base.js'
import { asunto } from './cargo.js'
import { ficheros } from './imagenes.js'

// Al día, desde una misma conexión y entre todo el mundo. Todo esto cuesta dinero: lo que más, buscar tuits; lo que menos, el cargo de un enlace
const TOPES = { altas: [20, Infinity], busca: [10, 100], cargos: [20, 1000], vueltas: [30, Infinity], entradas: [30, 1000], ideas: [10, 300], firmas: [300, Infinity], candidaturas: [20, 500], votos: [300, Infinity], citas: [50, Infinity], postales: [10, 1000] }
const CAMBIOS = 3 // veces que cada persona puede cambiar de cargo pegando otro tuit
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 32)

export { arroba } from '../comun/arroba.js'

export const provincia = v => typeof v === 'string' && Object.hasOwn(PROVINCIAS, v) ? v : null
// El país es de quien vive fuera, y no hace falta decirlo. Devuelve [la provincia, el país o null], o qué es lo que está mal
export const domicilio = (p, e) => !provincia(p) ? { mal: 'provincia' } : !e ? [p, null] : p === FUERA && typeof e === 'string' && Object.hasOwn(EMBAJADAS, e) ? [p, e] : { mal: 'pais' }

// ---------- Cada persona, con las letras que se usan aquí, en las copias y en lista.mjs
// a: arroba; n: número; t: cuándo se apuntó; c: el resumen de la clave con la que se apuntó; k: el cargo, [cuál, por qué]; o: las otras propuestas; v: las veces que ha pegado otro tuit; b: si ya se han buscado los suyos; p: la provincia que ha elegido, por su código; px: la que pone en su perfil de X, hasta que elija; e: la embajada, que es el país donde vive si es fuera de España y lo ha dicho, por su código; et: desde cuándo; frente: si es quien está al frente de ella, que no va en las copias porque se calcula; abrio: las embajadas que ha abierto, [[cuál, cuándo]…], que en las copias van aparte; i: el número que da X a su cuenta, que no cambia aunque cambie de arroba; j: si ha demostrado que la cuenta es suya, 1 si entró con X o el número del tuit con el que selló el DNIA, que es como se hacía antes; s: los navegadores donde ha entrado; x: si se ha quitado del mapa; r: si es admin o moderador; y: la jura del cargo, [fórmula, cuándo]
export const persona = f => ({
  a: f.arroba, n: f.numero, ...(f.alta && { t: new Date(f.alta).toISOString() }), c: f.clave,
  ...(f.cargos.length && { k: f.cargos[0], o: f.cargos.slice(1) }), ...(f.cambios && { v: f.cambios }), ...(f.buscada && { b: 1 }),
  ...(f.provincia && { p: f.provincia }), ...(f.provincia_x && { px: f.provincia_x }), ...(f.pais && { e: f.pais, et: new Date(f.pais_desde).toISOString() }), ...(f.al_frente && { frente: true }), ...(f.abrio.length && { abrio: f.abrio }), ...(f.cuenta && { i: f.cuenta }), ...(f.sello && { j: f.sello === 'x' ? 1 : f.sello, s: f.sesiones }), ...(!f.en_mapa && { x: 1 }), ...(f.rol && { r: f.rol }), ...(f.jura && { y: [f.jura, new Date(f.jurada).toISOString()] }),
})
// El rol que hay que respetarle a alguien, y el que puede usar. Para usarlo tiene que haber entrado con X y tener guardada su cuenta: sin ella, quien se quedara con su arroba entraría con su rol
export const rango = g => g.n === SUPERADMIN ? 'superadmin' : g.r
export const rolDe = g => g.j && g.i ? rango(g) : undefined
const id = a => a.toLowerCase(), hoy = () => new Date().toISOString().slice(0, 10)
const suya = async (sql, a) => { const [f] = await sql`select * from republica.gente where id = ${id(a)}`; return f && persona(f) }
export const todas = async () => (await base.lee(sql => sql`select * from republica.gente order by numero`)).map(persona)

// Todo lo que cambia algo pasa por aquí. f recibe a esa persona, si está en la lista, y mientras dura nadie más la cambia. Con la lista cerrada se puede mirar, pero no cambiar nada:
// quien la cierra espera a que acaben los cambios a medias, y para eso es el «for key share». Cada consulta es un viaje a la base, así que se piden las menos posibles
// aunque: que valga también con ella cerrada. Es para abrirla otra vez, hacer una copia y cerrar la sesión propia
const cerrada = () => Object.assign(new Error('La lista está cerrada'), { firme: true, cerrada: true })
const cambia = (a, f, aunque) => base.cambia(async sql => {
  const [e] = await sql`select abierta, (select sal from republica.dias where dia = ${hoy()}::date) as sal, (select 1 from republica.personas where id = ${a ? id(a) : ''} for update) as esta from republica.estado for key share`
  if (!e.abierta && !aunque) throw cerrada()
  return f(sql, e.esta && await suya(sql, a), e.sal)
})

// Lleva la cuenta del día de una conexión. La IP no se guarda: solo su hash con una sal que cambia cada día. En la conexión «*» va la cuenta de todo el mundo
export async function cabe(sql, sal, que, ip) {
  const [una, total] = TOPES[que], hay = total !== Infinity, dia = hoy()
  if (!sal) { await sql`delete from republica.dias where dia < ${dia}::date`; [{ sal }] = await sql`insert into republica.dias (dia, sal) values (${dia}::date, ${randomBytes(16).toString('hex')}) on conflict (dia) do update set dia = excluded.dia returning sal` }
  const [r] = await sql`with suya as (insert into republica.topes (dia, que, conexion, veces) values (${dia}::date, ${que}, ${hash(sal + ip)}, 1) on conflict (dia, que, conexion) do update set veces = topes.veces + 1 where topes.veces < ${una} returning 1),
    todas as (insert into republica.topes (dia, que, conexion, veces) select ${dia}::date, ${que}, '*', 1 from suya where ${hay} on conflict (dia, que, conexion) do update set veces = topes.veces + 1 where topes.veces < ${hay ? total : 0} returning 1)
    select exists (select from suya) and (not ${hay} or exists (select from todas)) as cabe`
  return r.cabe
}
// Cuánto se ha gastado hoy de los topes que son para todo el mundo: [{ que, van, de }]. El día es el de UTC, como al contarlos
export const topesDeHoy = () => base.lee(async sql => {
  const l = await sql`select que, veces from republica.topes where dia = ${hoy()}::date and conexion = '*'`
  return Object.entries(TOPES).filter(([, [, de]]) => de !== Infinity).map(([que, [, de]]) => ({ que, van: l.find(t => t.que === que)?.veces ?? 0, de }))
})

// clave: la de la sesión del navegador, que la guarda en una cookie. Con ella se le reconoce al volver. Si tenía cargos preparados, se los queda
const alta = async (sql, a, clave, conX, cuenta = null) => (await sql`with e as (update republica.estado set ultimo = ultimo + 1 returning ultimo),
  p as (insert into republica.personas (arroba, numero, alta, clave, sello, cuenta) select ${a}, ultimo, ${new Date().toISOString()}::timestamptz, ${hash(clave)}, case when ${conX} then 'x' end, ${cuenta}::text from e returning numero),
  s as (insert into republica.sesiones (persona, clave, orden) select ${id(a)}, ${hash(clave)}, 1 where ${conX}),
  c as (insert into republica.cargos (de, orden, cargo, porque, asunto) select de, orden, cargo, porque, asunto from republica.cargos where de = ${id(a)} and preparado)
  select numero from p`)[0].numero
// Hasta que entra con X, es de quien la apuntó. Después, solo de los navegadores donde ha entrado
const esSuya = (g, clave) => typeof clave === 'string' && (g.j ? g.s.includes(hash(clave)) : g.c === hash(clave))
const borra = l => del(l, { abortSignal: AbortSignal.timeout(5000) }).catch(cause => { throw Object.assign(new Error('No se han podido borrar la foto y sus imágenes', { cause }), { firme: true }) })
// Ha cambiado de arroba en X, y aquí se le cambia también, con todo lo suyo. La foto va por arroba: se borra la de antes, y al acabar de entrar se guarda otra vez
const muda = async (sql, antes, a) => {
  const l = await sql`delete from republica.cargos where de = ${id(antes)} returning preparado, orden, cargo, porque, asunto`
  await sql`update republica.personas set arroba = ${a} where id = ${id(antes)}`
  await sql`insert into republica.cargos (de, orden, cargo, porque, asunto) select ${id(a)}, * from jsonb_to_recordset(${JSON.stringify(l.filter(c => !c.preparado))}::jsonb) as x (orden int, cargo text, porque text, asunto text)`
  await borra([`foto-${id(antes)}`])
}
// De las citaciones solo se cuenta cuántas, por día y por motivo. que: citas o entran
const suma = (sql, por, que) => sql`insert into republica.citaciones (dia, motivo, citas, entran) values ((now() at time zone 'Europe/Madrid')::date, ${por}, ${+(que === 'citas')}, ${+(que === 'entran')})
  on conflict (dia, motivo) do update set citas = citaciones.citas + excluded.citas, entran = citaciones.entran + excluded.entran`
// Alguien ha pulsado «Citar en X». El tope es para que nadie infle la cuenta
export const citada = (por, ip) => cambia(null, async (sql, _, sal) => { if (!await cabe(sql, sal, 'citas', ip)) return { igual: true, tope: true }; await suma(sql, por, 'citas'); return {} })
// X ha dicho que la cuenta es suya. Quién es lo dice cuenta, el número que le da X, y no la arroba, que se puede dejar y la puede coger otra persona. Si no estaba en la lista, se apunta; si la había apuntado otra persona, esa persona la pierde.
// ajena: aquí esa arroba es de otra cuenta, y no se entra. Valen cinco navegadores: de los que hubiera se quedan los cuatro últimos
// vetada: el equipo ha vetado esa cuenta. Se mira después de esperar a su fila, por si la están vetando ahora mismo. Si el veto iba con la arroba, porque no se sabía cuál era su cuenta, pasa a la cuenta que llega con ella, menos si ya estaba en la lista: entonces es otra persona
// por: el motivo de la citación, si viene de una. Solo cuenta la primera vez que entra
export const entra = (a, ip, clave, cuenta = null, por = null) => cambia(a, async (sql, g, sal) => {
  const [suyo] = cuenta && g?.i !== cuenta ? await sql`select arroba from republica.personas where cuenta = ${cuenta} for update` : []
  if (cuenta && !suyo && !g?.i) await sql`update republica.vetos set cuenta = ${cuenta}, arroba = null where arroba = ${id(a)} and not exists (select 1 from republica.vetos where cuenta = ${cuenta})`
  if (cuenta && (await sql`select 1 from republica.vetos where cuenta = ${cuenta}`).length) return { igual: true, vetada: true }
  if (g?.i !== cuenta) {
    if (g && (g.i || suyo)) return { igual: true, ajena: true }
    if (suyo) { await muda(sql, suyo.arroba, a); g = await suya(sql, a) }
  }
  if (!g && ip && !await cabe(sql, sal, 'altas', ip)) return { igual: true, tope: true }
  if (por && !g?.j) await suma(sql, por, 'entran')
  if (!g) return { a, n: await alta(sql, a, clave, true, cuenta) }
  if (g.j && esSuya(g, clave)) { if (g.i || !cuenta) return { igual: true, a: g.a, n: g.n }; await sql`update republica.personas set cuenta = ${cuenta} where id = ${id(a)}`; return { a: g.a, n: g.n } }
  await sql`with p as (update republica.personas set sello = coalesce(sello, 'x'), cuenta = coalesce(cuenta, ${cuenta}::text) where id = ${id(a)} and (sello is null or cuenta is null)),
    v as (delete from republica.sesiones where persona = ${id(a)} and clave in (select clave from republica.sesiones where persona = ${id(a)} order by orden desc offset 4))
    insert into republica.sesiones (persona, clave, orden) select ${id(a)}, ${hash(clave)}, coalesce(max(orden), 0) + 1 from republica.sesiones where persona = ${id(a)}`
  return { a: g.a, n: g.n }
})
// Al cerrar la sesión se libera el sitio de ese navegador. Si no, cerrar y volver a entrar acabaría echando a los demás, y volver a entrar cuesta dinero
export const cierra = (a, clave) => toca(a, clave, async (sql, g) => { if (!g.j) return { igual: true }; await sql`delete from republica.sesiones where persona = ${id(a)} and clave = ${hash(clave)}`; return {} }, true)
const gasta = (que, ip) => cambia(null, async (sql, _, sal) => await cabe(sql, sal, que, ip) ? { bien: true } : { igual: true, bien: false })
// Volver de X es gratis y se puede hacer con un código inventado: solo cuenta para esa conexión. Preguntar qué cuenta es se paga, y cuenta para todo el mundo
export const turnoVuelve = ip => gasta('vueltas', ip)
export const turnoEntra = ip => gasta('entradas', ip)
// A mano, sin pasar por X. Solo desde lista.mjs
export const apunta = (a, clave = randomBytes(16).toString('hex')) => cambia(a, async (sql, ya) => ya ? { igual: true, ya: true, a: ya.a, n: ya.n } : { a, n: await alta(sql, a, clave, false), clave })

// Quienes entraron antes de que se guardara el número de su cuenta, y ponérselo. Solo desde lista.mjs
export const sinCuenta = async () => (await todas()).filter(g => g.j && !g.i).map(g => g.a)
export const ponCuenta = (a, cuenta) => toca(a, null, async (sql, g) => { if (g.i) return { igual: true }; await sql`update republica.personas set cuenta = ${cuenta} where id = ${id(a)}`; return { a: g.a } })

// ---------- Los cargos. Nadie lleva el de otra persona, ni con otro puesto delante
// Lo que ve cada cual de lo suyo. sitio: si le falta la provincia; otro: si hay más propuestas; quedan: cuántas veces puede pegar otro tuit; busca: si aún no se han buscado los suyos; rol: el que tenga, para enseñarle /administracion
export const vive = g => g.p ?? g.px
// Su enlace para compartir. El código sale de la clave, para que no baste con saber la arroba; v cambia con el cargo, la provincia, el país y el sello, para que X no enseñe la tarjeta vieja
const codigo = g => hash(`ver:${g.c}`).slice(0, 8)
export const ver = g => `/u/${g.a}-${codigo(g)}?v=${hash(`${g.k?.[0] ?? ''}|${vive(g) ?? ''}|3${g.j ? '|j' : ''}${g.e ? `|${g.e}` : ''}`).slice(0, 4)}`
export async function compartida(u) { // u: arroba-código
  const [, a, c] = /^(\w{1,15})-([0-9a-f]{8})$/.exec(u) ?? []; if (!a) return null
  const g = await base.lee(sql => suya(sql, a)); return g && codigo(g) === c ? { a: g.a, n: g.n, t: g.t, k: g.k, p: vive(g), ...(g.e && { e: g.e, frente: !!g.frente }), ...(g.abrio && !g.x && { abrio: g.abrio }), j: !!g.j, ...(g.y && { jura: g.y }), ver: ver(g) } : null // de quien se ha quitado del mapa no se cuenta dónde ha vivido
}
const vista = g => ({ k: g.k, p: vive(g), e: g.e ?? null, frente: !!g.frente, abrio: g.abrio ?? [], m: !g.x, j: !!g.j, jura: g.y ?? null, sitio: !g.p, ver: ver(g), otro: !!g.o?.length, quedan: CAMBIOS - (g.v ?? 0), busca: !g.k && !g.b, rol: rolDe(g) ?? null })
// Lo que se cambia desde la página pasa por aquí: solo toca lo suyo
export const toca = (a, clave, f, aunque) => cambia(a, (sql, g, sal) => g && (clave === null || esSuya(g, clave)) ? f(sql, g, sal) : { igual: true, fuera: true }, aunque)
export const estaCerrada = () => base.lee(async sql => !(await sql`select abierta from republica.estado`)[0].abierta)
// Con la lista cerrada no se dice que alguien no está: puede que falte por copiar, y al saberlo la web le cerraría la sesión
export const busca = (a, clave) => base.lee(async sql => {
  const g = await suya(sql, a); if (g && esSuya(g, clave)) return { a: g.a, n: g.n, t: g.t, ...vista(g) }
  const [{ abierta }] = await sql`select abierta from republica.estado`; if (!abierta) throw cerrada(); return null
})
export const turno = ip => gasta('cargos', ip)
export const turnoBuscaDelEquipo = ip => gasta('busca', ip) // el mismo tope, pero sin mirar si ya se habían buscado
export const turnoBusca = (a, clave, ip) => toca(a, clave, async (sql, g, sal) => { if (!vista(g).busca || !await cabe(sql, sal, 'busca', ip)) return { igual: true, bien: false }; await sql`update republica.personas set buscada = true where id = ${id(a)}`; return { bien: true } }) // una vez por persona, salga o no

// Pone cargos detrás de los que ya tuviera. Los que son de otra persona no entran: no los deja pasar la base, ni aunque se pidan a la vez. Devuelve los que han entrado
const pone = async (sql, a, cargos) => (await sql`insert into republica.cargos (de, orden, cargo, porque, asunto)
  select ${id(a)}, i + (select coalesce(max(orden), 0) from republica.cargos where de = ${id(a)} and not preparado), c->>0, c->>1, c->>2 from jsonb_array_elements(${JSON.stringify(cargos.map(([k, q]) => [k, q, asunto(k)]))}::jsonb) with ordinality x (c, i)
  on conflict do nothing returning orden, cargo, porque`).sort((x, y) => x.orden - y.orden)
// Cambia los que tuviera por estas propuestas, menos las que son de otra persona y la que ya lleva. Devuelve las que han entrado. Si no entra ninguna, se queda como estaba
export const releva = async (sql, a, lleva, propuestas) => {
  const dados = new Set(lleva && [asunto(lleva)]), libres = await pone(sql, a, propuestas.filter(p => { const de = asunto(p[0]); return !dados.has(de) && dados.add(de) }))
  if (libres.length) await sql`delete from republica.cargos where persona = ${id(a)} and orden < ${libres[0].orden}`; return libres.map(l => [l.cargo, l.porque])
}
export const nombra = (a, propuestas, clave) => toca(a, clave, async (sql, g) => {
  if (g.k && vista(g).quedan < 1) return { igual: true, ...vista(g) }
  const [k, ...o] = await releva(sql, a, g.k?.[0], propuestas), v = (g.v ?? 0) + (g.k ? 1 : 0); if (!k) return { igual: true, ninguno: true }
  await sql`update republica.personas set cambios = ${v} where id = ${id(a)}`; return vista({ ...g, k, o, v })
})
// El que lleva pasa a ser el último
export const rota = (a, clave) => toca(a, clave, async (sql, g) => {
  if (!g.o?.length) return { igual: true, ...vista(g) }
  await sql`update republica.cargos c set orden = hasta + 1 from (select min(orden) as desde, max(orden) as hasta from republica.cargos where persona = ${id(a)}) m where persona = ${id(a)} and orden = desde`; const [k, ...o] = g.o; return vista({ ...g, k, o: [...o, g.k] })
})
// La provincia: desde la página, con su clave; desde lista.mjs, sin ella (clave === null). campo: px es la de su perfil de X. pais: el de quien vive fuera, si lo dice. Al acabar se vuelve a leer, porque quién abre una embajada y quién está al frente lo sabe la base
export const situa = (a, clave, prov, campo = 'p', pais = null) => toca(a, clave, async (sql, g) => {
  await (campo === 'px' ? sql`update republica.personas set provincia_x = ${prov} where id = ${id(a)}` : sql`update republica.personas set provincia = ${prov}, pais = ${pais}::text where id = ${id(a)}`); return { a: g.a, ...vista(await suya(sql, a)) }
})
// La toma de posesión: quien ha entrado con X y tiene cargo, y una sola vez. Lo que consta es lo primero que dijo, aunque después cambie de cargo
export const jura = (a, clave, cual) => toca(a, clave, async (sql, g) => {
  if (!g.j || !g.k) return { igual: true, falta: true }; if (g.y) return { igual: true, a: g.a, ...vista(g) }
  const [{ jurada }] = await sql`update republica.personas set jura = ${cual}, jurada = now() where id = ${id(a)} returning jurada`; return { a: g.a, ...vista({ ...g, y: [cual, new Date(jurada).toISOString()] }) }
})
export const muestra = (a, clave, si) => toca(a, clave, async (sql, g) => { await sql`update republica.personas set en_mapa = ${!!si} where id = ${id(a)}`; return { a: g.a, ...vista(await suya(sql, a)) } })
const publica = g => ({ a: g.a, p: vive(g), k: g.k?.[0], ver: ver(g), ...(g.e && { e: g.e }), ...(g.j && { j: true }) }) // j: ha entrado con X, y por eso firma la Constitución
export const enMapa = async () => (await todas()).filter(g => !g.x).map(publica)
// Las embajadas abiertas, por su número, o solo la del país e. Quien no sale en el mapa no llega a salir de la base, y de que falta alguien no se dice nada
// Cada una: { e: país, n: número, t: cuándo se abrió, abrio: quién, o null, frente: el embajador o la embajadora de ahora, con t, desde cuándo, o null, gente: quienes viven allí, por orden de llegada, antes: quienes han estado al frente, con t, por orden }
export const embajadas = async (e = null) => {
  const [{ l, gente }] = await base.lee(sql => sql`with l as (select pais, numero, abierta, persona, (select coalesce(jsonb_agg(jsonb_build_array(f.persona, f.desde) order by f.desde), '[]') from republica.embajadores f where f.pais = m.pais) as frentes from republica.embajadas m where ${e}::text is null or pais = ${e}::text)
    select (select coalesce(jsonb_agg(l order by numero), '[]') from l) as l,
      (select coalesce(jsonb_agg(to_jsonb(g) order by pais_desde, numero), '[]') from republica.gente g where en_mapa and (pais in (select pais from l) or id in (select persona from l union select f.persona from republica.embajadores f join l using (pais)))) as gente`)
  const todos = gente.map(persona), quien = new Map(todos.map(g => [id(g.a), g])), fecha = t => new Date(t).toISOString()
  return l.map(m => {
    const suya = todos.filter(g => g.e === m.pais), antes = m.frentes.filter(([a]) => quien.has(a)).map(([a, t]) => ({ ...publica(quien.get(a)), t: fecha(t) })), frente = suya.find(g => g.frente), abrio = quien.get(m.persona)
    return { e: m.pais, n: m.numero, t: fecha(m.abierta), abrio: abrio ? publica(abrio) : null, frente: frente ? { ...publica(frente), t: antes.findLast(x => x.a === frente.a)?.t ?? frente.et } : null, gente: suya.map(publica), antes }
  })
}
// La gente del mapa, por orden de llegada, con cuándo llegó y, si ha tomado posesión, su jura
export const enOrden = async () => (await todas()).filter(g => !g.x).map(g => ({ ...publica(g), ...(g.t && { t: g.t }), ...(g.y && { jura: g.y }) }))
// Las provincias estrenadas, por orden: [{ p, t: cuándo, a: quién }]. Las primeras no llevan fecha ni nombre, porque ya tenían gente cuando se empezó a apuntar. Tampoco lleva nombre la de quien no sale en el mapa o se ha ido
export const estrenos = async () => (await base.lee(sql => sql`select e.provincia as p, e.estrenada as t, g.arroba as a from republica.estrenos e left join republica.personas g on g.id = e.persona and g.en_mapa order by e.estrenada nulls first, e.provincia`))
  .map(({ p, t, a }) => ({ p, ...(t && { t: new Date(t).toISOString() }), ...(a && { a }) }))
// Lo que enseña el panel: esa gente, las embajadas abiertas y las provincias estrenadas
export const enPanel = async () => {
  const [gente, abiertas, estrenadas] = await Promise.all([enOrden(), embajadas(), estrenos()])
  return { gente, embajadas: abiertas.map(({ e, n, t, abrio }) => ({ e, n, t, ...(abrio && { abrio: abrio.a }) })), estrenos: estrenadas }
}
// Uno a mano, a quien ya está en la lista. otra: de quién es, si ya lo lleva otra persona
export const ponCargo = async (sql, a, k) => {
  const [otra] = await sql`select coalesce(p.arroba, c.de) as a from republica.cargos c left join republica.personas p on p.id = c.de where c.asunto = ${asunto(k[0])} and c.de <> ${id(a)}`; if (otra) return { igual: true, otra: otra.a }
  await sql`delete from republica.cargos where persona = ${id(a)}`; if (!(await pone(sql, a, [k])).length) throw new Error('Ese cargo se lo acaban de dar a otra persona'); return { a }
}
export const pon = (a, k) => toca(a, null, (sql, g) => ponCargo(sql, g.a, k)) // solo desde lista.mjs

// Se va con todo o no se va: si no se pueden borrar la foto y las imágenes que haya presentado, no se borra nada y se dice. No se repite, que eso ya lo hace el paquete de Vercel. Los cargos preparados van aparte porque no cuelgan de la persona.
// Tiene que ser lo último de la transacción: lo que se borra del almacén no vuelve
export const seVa = async (sql, a) => {
  const l = await sql`select imagenes from republica.candidaturas where de = ${id(a)}`
  await sql`with c as (delete from republica.cargos where de = ${id(a)} and preparado) delete from republica.personas where id = ${id(a)}`
  await borra([`foto-${id(a)}`, ...ficheros(l.flatMap(x => x.imagenes))])
}
// Con su clave, desde la página. Sin ella (clave === null), solo desde lista.mjs.
// El superadmin no se puede quitar desde la página: su número no se vuelve a dar, y no quedaría nadie que diera los roles
export const quita = async (a, clave) => {
  const r = await toca(a, clave, async (sql, g) => {
    if (clave !== null && rango(g) === 'superadmin') return { igual: true, quitada: false }
    await seVa(sql, a); return { quitada: true }
  }); return r.fuera ? { igual: true, quitada: false } : r
}
