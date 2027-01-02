// La web sin claves, sin red y sin gastar: X, OpenAI y Unavatar son de pega. El almacén está en almacen.mjs, y la base de datos, en base.mjs
// Lo usan `npm run dev` y las pruebas.
import { createHash, randomBytes } from 'node:crypto'

// Las de «Entrar con X», que en `npm run dev` son de verdad: ver x.mjs
const { X_CLIENT_ID, X_CLIENT_SECRET } = process.env
export const CLAVES_X = X_CLIENT_ID && X_CLIENT_SECRET && X_CLIENT_ID !== 'de-pega' ? { X_CLIENT_ID, X_CLIENT_SECRET } : null
Object.assign(process.env, { DATABASE_URL: 'postgres://localhost/de-pega', BLOB_READ_WRITE_TOKEN: 'de-pega', OPENAI_API_KEY: 'de-pega', X_CLIENT_ID: 'de-pega', X_CLIENT_SECRET: 'de-pega' }); for (const k of ['X_BEARER_TOKEN', 'X_ENCUESTAS_BEARER_TOKEN', 'X_LOCAL', 'UNAVATAR_KEY', 'CRON_SECRET']) delete process.env[k]

export const pega = {
  tuit: id => null, // qué hay en X con ese número: [autor, texto]
  suyos: arroba => [], // los enlaces que encuentra la búsqueda de tuits de alguien
  cargos: entrada => [], // lo que escribe el modelo: [{ puesto, destino, porque, tuit }]
  perfiles: {}, // lo que contesta la API de X, si se pone X_BEARER_TOKEN: { arroba: { protected, tuits } }
  fichas: {}, // lo que dice X de quien entra, además de su arroba: { arroba: { id, description, profile_image_url } }. Sin id, cada arroba es una cuenta distinta
  encuestas: [], // las que hay publicadas en X: [{ id, de: la cuenta, a: la arroba, texto, opciones: [[respuesta, votos]…], desde, hasta, contando }]. contando: se ha cerrado, pero X todavía no da el resultado
  sinEncuestas: false, // X no contesta al leerlas
  preguntas: [], // lo que se le ha preguntado a X de ellas
  github: { commits: [], issues: [] }, // lo que contesta GitHub del repositorio. Sin nada, dice que se ha llegado al tope
  revisa: () => true, // si una imagen se puede publicar. Recibe sus bytes, y con null la revisión no contesta
  revisaTexto: t => !/palabrota/i.test(t), // lo mismo con un texto. Para ver en local uno que no pasa, pon «palabrota»
  sinRed: false, // X no contesta al entrar
  ia: 200, // lo que contesta la IA cuando solo se mira si responde
  xDeVerdad: false, // se entra con el X de verdad. Lo enciende x.mjs, y en las pruebas nunca
  entradas: 0, // cuántas veces se ha preguntado a X quién es alguien, que también cuesta
  veces: { busca: 0, cargo: 0, x: 0 }, // cuántas peticiones de las que cuestan dinero se han hecho
}
export const cuenta = arroba => pega.fichas[arroba]?.id ?? String(BigInt(`0x${createHash('sha256').update(arroba.toLowerCase()).digest('hex').slice(0, 15)}`))
// Lo que hace X cuando alguien da permiso: url es a la que le manda la web, y devuelve la de vuelta. El código vale una vez
const codigos = new Map()
export function acepta(url, arroba) {
  const q = new URL(url).searchParams, code = randomBytes(8).toString('hex'); codigos.set(code, { arroba, reto: q.get('code_challenge'), vuelta: q.get('redirect_uri') })
  return `${q.get('redirect_uri')}?${new URLSearchParams({ state: q.get('state'), code })}`
}
function entrada(u, o) {
  if (pega.sinRed) return new Response('', { status: 503 })
  if (u.pathname === '/2/users/me') {
    pega.entradas++; const username = /^Bearer de-(\w+)$/.exec(o.headers.authorization)[1], pide = u.searchParams.get('user.fields')?.split(',') ?? [] // X solo da lo que se le pide
    return Response.json({ data: { id: cuenta(username), name: 'De pega', username, ...Object.fromEntries(Object.entries(pega.fichas[username] ?? {}).filter(([k]) => pide.includes(k))) } })
  }
  const q = new URLSearchParams(o.body), c = codigos.get(q.get('code')); codigos.delete(q.get('code'))
  const bien = c && c.vuelta === q.get('redirect_uri') && c.reto === createHash('sha256').update(q.get('code_verifier')).digest('base64url') && o.headers.authorization === `Basic ${btoa('de-pega:de-pega')}`
  return bien ? Response.json({ token_type: 'bearer', expires_in: 7200, access_token: `de-${c.arroba}` }) : Response.json({ error: 'invalid_request' }, { status: 400 })
}

const deOpenAI = (o, ...antes) => Response.json({ status: 'completed', usage: { input_tokens: 0, output_tokens: 0 }, output: [...antes, { content: [{ type: 'output_text', text: JSON.stringify(o) }] }] })

// Las encuestas, como las da X: la búsqueda solo llega a siete días y cada post viene con el número de su encuesta. Los votos de cada respuesta los da también de las abiertas: no enseñarlos es cosa nuestra
const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLowerCase()
function encuestas(u, o) {
  pega.preguntas.push(u.pathname + decodeURIComponent(u.search)); if (pega.sinEncuestas) return new Response('', { status: 503 })
  if (!/^Bearer .+/.test(o.headers.authorization)) return new Response('', { status: 401 })
  const ids = u.searchParams.get('ids')?.split(','), de = /from:(\w+)/.exec(u.searchParams.get('query'))?.[1]
  const l = pega.encuestas.filter(e => ids ? ids.includes(e.id) : e.a.toLowerCase() === de.toLowerCase() && simple(e.texto).includes('barometro del cix') && Date.now() - new Date(e.desde) < 7 * 864e5)
  const polls = l.filter(e => e.opciones).map(e => ({ id: `9${e.id}`, options: e.opciones.map(([label, votes], i) => ({ position: i + 1, label, votes })), end_datetime: new Date(e.hasta).toISOString(), voting_status: new Date(e.hasta) <= Date.now() && !e.contando ? 'closed' : 'open' })), errors = ids?.filter(id => !l.some(e => e.id === id)).map(id => ({ resource_id: id, resource_type: 'tweet', title: 'Not Found Error', type: 'https://api.x.com/2/problems/resource-not-found' }))
  return Response.json({ ...(l.length && { data: l.map(e => ({ id: e.id, text: e.texto, author_id: e.de, ...(e.opciones && { attachments: { poll_ids: [`9${e.id}`] } }) })), includes: { polls } }), ...(errors?.length && { errors }), ...(!ids && { meta: { result_count: l.length } }) })
}

export const SITIOS = {
  'publish.x.com': async u => {
    const id = /status\/(\d+)$/.exec(u.searchParams.get('url'))?.[1], t = await pega.tuit(id); if (!t) return new Response('', { status: 404 })
    return Response.json({ author_url: `https://x.com/${t[0]}`, author_name: t[0], html: `<p>${t[1]}</p>` })
  },
  'unavatar.io': () => new Response('', { status: 404 }),
  'pbs.twimg.com': (u, o) => pega.xDeVerdad ? deVerdad(u, o) : new Response(u.pathname, { headers: { 'content-type': 'image/jpeg' } }), // las fotos de X. La de pega lleva dentro su dirección
  'api.x.com': (u, o) => {
    if (/oauth2|users\/me$/.test(u.pathname)) return pega.xDeVerdad ? deVerdad(u, o) : entrada(u, o)
    if (['/2/tweets', '/2/tweets/search/recent'].includes(u.pathname)) return encuestas(u, o)
    if (u.pathname === '/2/users/by') return Response.json({ data: u.searchParams.get('usernames').split(',').filter(a => pega.fichas[a] !== null).map(a => ({ id: cuenta(a), name: 'De pega', username: a })) })
    pega.veces.x++; const [, a] = /username\/(\w+)/.exec(u.pathname) ?? [], [, id] = /users\/(\w+)\/tweets/.exec(u.pathname) ?? [], p = pega.perfiles[a ?? id]
    return Response.json({ data: a ? p && { id: a, description: '', protected: !!p.protected } : p.tuits.map(text => ({ text })) })
  },
  'api.github.com': u => u.searchParams.get('page') > 1 ? Response.json([]) : pega.github ? Response.json(pega.github[u.pathname.split('/').at(-1)] ?? []) : new Response('', { status: 403 }),
  'api.openai.com': async (u, { body }) => {
    if (u.pathname === '/v1/models') return new Response('', { status: pega.ia })
    const pide = JSON.parse(body)
    if (u.pathname === '/v1/moderations') { const bien = typeof pide.input === 'string' ? pega.revisaTexto(pide.input) : pega.revisa(Buffer.from(pide.input[0].image_url.url.split(',')[1], 'base64')); return bien === null ? new Response('', { status: 503 }) : Response.json({ results: [{ flagged: !bien }] }) }
    if (!pide.tools) { pega.veces.cargo++; const cargos = await pega.cargos(JSON.parse(pide.input)); return cargos ? deOpenAI({ cargos }) : Response.json({ error: { code: 'de_pega' } }, { status: 400 }) }
    pega.veces.busca++; const l = await pega.suyos(/@(\w+)/.exec(pide.input)[1]); return l ? deOpenAI({ perfil: '', tuits: l.map(url => ({ url })) }, { type: 'web_search_call' }) : Response.json({ error: { code: 'de_pega' } }, { status: 400 })
  },
}
// Todo lo que sale por fetch pasa por aquí, y lo que no esté en SITIOS no sale. Se define así, y no con una asignación, porque Next.js vuelve a poner el suyo cada vez que recarga un fichero
const deVerdad = globalThis.fetch
const dePega = async (que, o) => {
  const u = new URL(que.url ?? que), f = SITIOS[u.host]; if (f) return f(u, o)
  if (/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return deVerdad(que, o)
  throw new Error(`En local no se debería llamar a ${u.host}`)
}
Object.defineProperty(globalThis, 'fetch', { configurable: true, get: () => dePega, set() {} })
