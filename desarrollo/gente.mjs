// La lista llena de gente inventada, para `npm run dev`. Al parar, se borra
import { randomBytes } from 'node:crypto'
import { CONCURSOS } from '../src/lib/comun/concursos.js'
import { FUERA } from '../src/lib/comun/embajadas.js'
import { PROVINCIAS } from '../src/lib/comun/provincias.js'
import { put } from './almacen.mjs'
import { DISENOS } from './disenos.mjs'
import { cuenta, pega } from './pega.mjs'

const uno = l => l[Math.floor(Math.random() * l.length)]
const COSAS = ['Despliegues', 'Kebabs', 'Teclados', 'Reuniones', 'Cafés', 'Prompts', 'Pestañas Abiertas', 'Tokens', 'Merges', 'Side Projects', 'Capturas de Pantalla', 'Demos', 'Dominios sin Usar', 'Auriculares', 'Hilos', 'Pull Requests', 'Post-its', 'Contraseñas', 'Sillas', 'Cables']
const PEROS = ['en Viernes', 'de Madrugada', 'sin Documentar', 'en Remoto', 'a Medias', 'por Triplicado', 'en Festivo', 'sin Avisar', 'de Última Hora', 'con Prisa', 'en Diferido', 'sin Pruebas']
const PUESTOS = ['Director/a General', 'Embajador/a', 'Notario/a', 'Inspector/a General', 'Registrador/a', 'Alto/a Comisionado/a', 'Portavoz', 'Defensor/a']
// Los cargos se reparten como una baraja: si salieran al azar, muchos los llevaría ya otra persona y la web los descartaría
const baraja = () => COSAS.flatMap(c => PEROS.map(p => `${c} ${p}`)).toSorted(() => Math.random() - .5); let quedan = baraja()
const inventa = puestos => Array.from({ length: 3 }, () => { if (!quedan.length) quedan = baraja(); const que = quedan.pop(); return { puesto: uno(puestos), destino: `de ${que}`, porque: `Por ser la prueba de que hay ${que.toLowerCase()}`, tuit: 1 } })
pega.cargos = e => inventa(e.puestos_libres)

// Los fundadores: [quién, qué hizo, qué día de diciembre]. Los que rebautizan una provincia llegan por un aviso, y los demás, por un cambio
const deGithub = login => ({ login, type: 'User', avatar_url: null })
const CAMBIOS = [['lola', 'Enciende el servidor', 20], ['iker', 'Traza el mapa', 21], ['nuria', 'Diseña el DNIA', 21], ['lola', 'Apaga el servidor sin querer', 22], ['saul', 'Hace que el DNIA se guarde en el iPhone', 22], ['hugo', 'Escribe las pruebas', 23], ['clara', 'Encuentra Canarias', 24], ['ines', 'Quita una dependencia', 26], ['raul', 'Corrige una tilde', 27]]
const NOMBRES_NUEVOS = [['vera', 'Teruel', 23], ['leo', 'Badajoz', 25]], dia = n => `2026-12-${n}T10:00:00Z`
pega.github = {
  commits: CAMBIOS.map(([a, message, n]) => ({ author: deGithub(`demo_${a}`), commit: { message, author: { date: dia(n) } } })).reverse(),
  issues: NOMBRES_NUEVOS.map(([a, p, n]) => ({ user: deGithub(`demo_${a}`), title: `Provincia: ${p}`, state_reason: 'completed', closed_by: deGithub('demo_jefa'), closed_at: dia(n) })),
}

// El tuit vale con cualquier número: https://x.com/tu_arroba/status/12345. Es de quien diga el enlace, que se sabe por lo que se manda a /api/lista
const autores = new Map(), lee = Request.prototype.json
const apuntaTuit = enlace => { const [, a, id] = /x\.com\/(\w+)\/status\/(\d+)/.exec(enlace) ?? []; if (a) autores.set(id, a); return enlace }
Request.prototype.json = async function () { const d = await lee.call(this); apuntaTuit(String(d?.enlace ?? '')); return d }
pega.tuit = id => { const a = autores.get(id); return a && [a, 'Otro viernes, otro despliegue.'] }
pega.suyos = a => [apuntaTuit(`https://x.com/${a}/status/${Date.now()}`)]

const { MOTIVOS } = await import('../src/lib/comun/citaciones.js'), { MENSAJES } = await import('../src/lib/comun/postales.js'), { FORMULAS } = await import('../src/lib/comun/jura.js'), { apunta, entra, jura, nombra, situa, todas, vive } = await import('../src/lib/servidor/lista.js'), { firma, propone } = await import('../src/lib/servidor/ideas.js'), { cambia } = await import('../src/lib/servidor/base.js'), { actualiza } = await import('../src/lib/servidor/barometro.js')
const NOMBRES = 'lola pepe marta iker nuria pablo aitana hugo carla dani sofia alex vera marc elsa bruno irene jon paula leo clara unai rocio adri noa saul ines raul emma biel'.split(' '), DONDE = [...'28 28 28 28 08 08 08 46 46 41 41 29 48 15 50 33 44 44 44 00'.split(' '), ...Object.keys(PROVINCIAS)], PAISES = ['PT', 'PT', 'PT', 'MX', 'GB', 'DE', null]
const IDEAS = [ // [etapa, texto, cuántas firmas]. O, en vez de la etapa, { articulo }: una enmienda a ese artículo
  [{ articulo: 'capital' }, 'La capital será localhost, pero en verano se trasladará a 0.0.0.0 para que la vea todo el mundo.', 12],
  [{ articulo: 'descanso' }, 'Donde dice «viernes», que diga «viernes, vísperas de festivo y el día antes de irse de vacaciones».', 10],
  [{ articulo: 'nuevo' }, 'Del café. Todas las personas tienen derecho a un café antes de la primera reunión, y nadie les hablará hasta que lo terminen.', 8],
  [{ articulo: 'nuevo' }, 'De las reuniones. Toda reunión que podría haber sido un mensaje será un mensaje.', 7],
  [{ articulo: 'igualdad' }, 'Que se añada el tema claro. También es gente.', 6],
  [{ articulo: 'descanso' }, 'Que quien despliegue en viernes lo haga con público.', 3],
  ['concursos', 'Que en los billetes salga, en pequeño, el último despliegue que rompió algo.', 14],
  ['elecciones', 'Que los debates electorales sean en un canal de voz y gane quien menos diga «alineado».', 11],
  ['elecciones', 'Que cada ministerio publique un changelog al mes. Si un mes no hay cambios, que lo diga.', 9],
  ['concursos', 'Un periódico que salga solo los viernes y cuente qué se ha caído durante la semana.', 5],
  ['constituyente', 'Que el número del DNIA se pueda heredar, pero solo a quien sepa salir de Vim.', 4],
  [null, 'Una vista del mapa con la gente que ha llegado esta semana.', 2],
  ['empresas', 'Una empresa pública de cafés que cotice más cuanto más tarde se acuesta la gente.', 1],
  ['poblacion', 'Que cada vecino inventado pueda poner una queja al mes y que salga en el mapa.', 0],
]
const ENCUESTAS = [ // [pregunta, [[respuesta, votos]…], hace cuántos días se cerró]. La que tiene los días en negativo sigue abierta
  ['¿En qué rama trabaja usted?', [['En la mía', 71], ['En main, sin miedo', 58], ['¿Qué es una rama?', 19]], -2],
  ['¿Desplegaría usted en viernes?', [['No', 221], ['Sí', 91]], 1],
  ['¿Cuántas pestañas tiene abiertas?', [['Menos de 10', 69], ['De 10 a 50', 118], ['Más de 50', 63], ['Prefiero no saberlo', 37]], 9],
  ['¿Lee el código que le escribe la IA?', [['Sí, entero', 38], ['Por encima', 177], ['Solo si falla', 95], ['¿Qué código?', 31]], 16],
  ['¿Acabará este año su side project?', [['Sí', 67], ['No', 38], ['Ya tengo otro', 93]], 23],
]
const PRESENTADAS = { // [texto, por qué, cuántos votos, qué diseños lleva]
  moneda: [['El token', 'Cinco aves que se pueden ver desde la ventana mientras compila.', 9, 'aves'], ['El duro', 'Porque lo es.', 6, 'duros'], ['La perra chica', 'Ya existió, y era de un país con menos presupuesto.', 4, 'perras'], ['El commit', 'Porque cuesta hacerlo y luego nadie lo lee.', 1]],
  dnia: [['Carné de biblioteca', 'Es el único carné que da cosas gratis.', 6, 'biblioteca'], ['Turno de noche', 'Casi todo se ha desplegado a esas horas.', 4, 'noche'], ['En blanco, que ya se rellenará', '', 1, 'blanco']],
}
// Sus imágenes, en el almacén, como las deja src/lib/servidor/imagenes.js
const guarda = cual => Promise.all((DISENOS[cual]?.() ?? []).map(async cv => { const n = `${randomBytes(12).toString('hex')}-${cv.width}x${cv.height}`; await put(`disenos/${n}`, await cv.encode('jpeg', 86), { contentType: 'image/jpeg' }); return n }))
const dentro = [] // quienes pueden proponer y firmar: [arroba, clave]
if (!(await todas()).length) {
  for (const [i, n] of NOMBRES.entries()) { // al recargar un fichero, la gente sigue
    const a = `demo_${n}`, { clave } = await apunta(a); if (i % 10 !== 5) await (i % 5 === 2 ? situa(a, clave, FUERA, 'p', uno(PAISES)) : situa(a, clave, uno(DONDE))) // tres se quedan sin provincia, y seis viven fuera
    await nombra(a, inventa(PUESTOS).map(c => [`${c.puesto} ${c.destino}`, c.porque]), clave); if (i % 3) { await entra(a, null, clave); dentro.push([a, clave]); if (i % 4) await jura(a, clave, uno(Object.keys(FORMULAS))) } // a alguna le falta jurar
  }
  for (const [i, [de, texto, firmas]] of IDEAS.entries()) {
    const { id } = await propone(...dentro[i], { texto, ...(de?.articulo ? de : { etapa: de }) }); for (const quien of dentro.toSpliced(i, 1).toSorted(() => Math.random() - .5).slice(0, firmas)) await firma(...quien, id, true)
  }
  // El barómetro. La última y la que está abierta se encuentran como en la web de verdad, en el X de pega. Las de antes ya no las encontraría, y van directamente a la tabla
  process.env.X_ENCUESTAS_BEARER_TOKEN = 'de-pega'; const hace = dias => new Date(Date.now() - dias * 864e5).toISOString(), [primera] = NOMBRES.map(n => `demo_${n}`)
  const lanzadas = ENCUESTAS.map(([q, opciones, dias], i) => ({ id: `${900 - i}`, de: cuenta(primera), a: primera, q, texto: `El barómetro del CIX.\n\n${q}`, opciones, desde: hace(dias + 3), hasta: hace(dias) })); pega.encuestas = lanzadas.slice(0, 2)
  await cambia(async sql => { await sql`update republica.personas set cuenta = ${cuenta(primera)} where numero = 1`; for (const e of lanzadas.slice(2)) await sql`insert into republica.encuestas (id, pregunta, opciones, votos, hasta, cerrada) values (${e.id}, ${e.q}, ${JSON.stringify(e.opciones)}::jsonb, ${e.opciones.reduce((s, [, n]) => s + n, 0)}, ${e.hasta}::timestamptz, true)` }); await actualiza()
  // Las citaciones de las dos últimas semanas. Hay motivos que no usa nadie
  await cambia(async sql => { for (let i = 0; i < 14; i++) for (const por of Object.keys(MOTIVOS).slice(0, 7)) { const n = Math.floor(Math.random() * 4); if (n) await sql`insert into republica.citaciones (dia, motivo, citas, entran) values (current_date - ${i}::int, ${por}, ${n}, ${+(n > 2)})` } })
  // Postales de las dos últimas semanas, entre quienes salen en el mapa
  const viven = (await todas()).filter(g => vive(g) && !g.x)
  await cambia(async sql => { for (let i = 0; i < 60; i++) { const de = uno(viven), para = uno(viven), dias = Math.floor(Math.random() * 14); if (de.j && de !== para) await sql`insert into republica.postales (id, de, para, provincia, pais, mensaje, cuando, dia) values (${randomBytes(12).toString('hex')}, ${de.a}, ${para.a}, ${vive(de)}, ${de.e ?? null}::text, ${uno(Object.keys(MENSAJES))}, now() - ${dias}::int * interval '1 day', ((now() - ${dias}::int * interval '1 day') at time zone 'Europe/Madrid')::date) on conflict do nothing` } })
  // Directamente en las tablas, para que haya algo que ver también cuando el concurso se haya cerrado
  await cambia(async sql => {
    const sinEmpezar = CONCURSOS.filter(c => c.desde && !c.aplazado && new Date(c.desde) > new Date()).map(c => c.id) // ahí todavía no se ha podido presentar nadie
    for (const [concurso, l] of Object.entries(PRESENTADAS).filter(([id]) => !sinEmpezar.includes(id))) {
      const votan = dentro.toSorted(() => Math.random() - .5)
      for (const [i, [texto, porque, votos, disenos]] of l.entries()) {
        const id = randomBytes(6).toString('hex'), [de] = dentro[i + 8]; await sql`insert into republica.candidaturas (id, concurso, de, texto, porque, imagenes) values (${id}, ${concurso}, ${de}, ${texto}, nullif(${porque}, ''), ${JSON.stringify(await guarda(disenos))}::jsonb)`
        for (const [a] of votan.splice(0, votos).filter(([a]) => a !== de)) await sql`insert into republica.votos (concurso, de, candidatura) values (${concurso}, ${a}, ${id})`
      }
    }
  })
}
