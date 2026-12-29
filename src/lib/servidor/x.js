// Entrar con X (OAuth 2.0 con PKCE). Sirve para saber qué cuenta es, con su foto y su bio: el permiso se usa una vez y no se guarda. Preguntarlo cuesta dinero
import { createHash, randomBytes } from 'node:crypto'
import { WEB } from '../comun/web.js'

const PERMISOS = 'tweet.read users.read' // lo mínimo que pide X para decir quién es. No deja publicar nada
export const hayClaves = () => !!(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET)
// Tiene que estar dada de alta en X, letra por letra. X_LOCAL solo existe en `npm run dev`: ver desarrollo/x.mjs
const vuelta = pet => `${process.env.X_LOCAL ? `http://${pet.headers.get('host')}` : WEB}/api/x/vuelve`

// A dónde hay que ir para dar el permiso, y lo que tiene que recordar el navegador para poder volver
export function ida(pet) {
  const estado = randomBytes(16).toString('hex'), secreto = randomBytes(32).toString('base64url')
  const datos = new URLSearchParams({ response_type: 'code', client_id: process.env.X_CLIENT_ID, redirect_uri: vuelta(pet), scope: PERMISOS, state: estado, code_challenge: createHash('sha256').update(secreto).digest('base64url'), code_challenge_method: 'S256' })
  return { recuerda: `${estado}.${secreto}`, url: `https://x.com/i/oauth2/authorize?${String(datos).replaceAll('+', '%20')}` }
}

async function pide(ruta, o) {
  const r = await fetch('https://api.x.com/2' + ruta, { signal: AbortSignal.timeout(8000), ...o }), d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`X ha contestado ${r.status} en ${ruta.split('?')[0]}: ${[d.reason ?? d.error ?? d.title, d.detail ?? d.error_description].filter(Boolean).join('. ').slice(0, 300) || 'sin motivo'}`)
  return d
}
// Si contesta, sin gastar: sin un código esa dirección no hace nada
export const responde = async () => (await fetch('https://api.x.com/2/oauth2/token', { signal: AbortSignal.timeout(5000) })).status < 500
// Quién ha vuelto con ese código: { a, cuenta, bio, foto }. cuenta: el número que le da X, que no cambia nunca. Todo va en la misma consulta y cuesta lo mismo que una cosa. hayTurno se mira cuando ya se sabe que el código es bueno y antes de gastar; si no lo hay, null
export async function quien(code, secreto, pet, hayTurno) {
  const { access_token } = await pide('/oauth2/token', {
    method: 'POST', body: String(new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: vuelta(pet), code_verifier: secreto })),
    headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: `Basic ${Buffer.from(`${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`).toString('base64')}` },
  })
  if (!await hayTurno()) return null
  const { data } = await pide('/users/me?user.fields=description,profile_image_url', { headers: { authorization: `Bearer ${access_token}` } })
  return { a: data.username, cuenta: data.id, bio: data.description ?? '', foto: data.profile_image_url }
}

// El número de cada una de esas arrobas: { arroba en minúsculas: número }. Se paga por cada una. Solo desde lista.mjs, con X_BEARER_TOKEN
export async function cuentasDe(arrobas) {
  const r = {}; for (let i = 0; i < arrobas.length; i += 100) for (const { username, id } of (await pide(`/users/by?usernames=${arrobas.slice(i, i + 100)}`, { headers: { authorization: `Bearer ${process.env.X_BEARER_TOKEN}` } })).data ?? []) r[username.toLowerCase()] = id
  return r
}
