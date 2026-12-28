// Entrar con X (OAuth 2.0 con PKCE). Solo sirve para saber qué cuenta es: el permiso se usa una vez y no se guarda. Preguntarlo cuesta 0,01 $
import { createHash, randomBytes } from 'node:crypto'
import { WEB } from './web.js'

const PERMISOS = 'tweet.read users.read' // lo mínimo que pide X para decir quién es. No deja publicar nada
export const hayClaves = () => !!(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET)
// Tiene que estar dada de alta en X, letra por letra. X_ENTRADA solo existe en local, donde X es de pega: ver desarrollo/
const vuelta = pet => `${process.env.X_ENTRADA ? `http://${pet.headers.get('host')}` : WEB}/api/x/vuelve`

// A dónde hay que ir para dar el permiso, y lo que tiene que recordar el navegador para poder volver
export function ida(pet) {
  const estado = randomBytes(16).toString('hex'), secreto = randomBytes(32).toString('base64url')
  const datos = new URLSearchParams({ response_type: 'code', client_id: process.env.X_CLIENT_ID, redirect_uri: vuelta(pet), scope: PERMISOS, state: estado, code_challenge: createHash('sha256').update(secreto).digest('base64url'), code_challenge_method: 'S256' })
  return { recuerda: `${estado}.${secreto}`, url: `${process.env.X_ENTRADA ?? 'https://x.com/i/oauth2/authorize'}?${String(datos).replaceAll('+', '%20')}` }
}

// La arroba de quien ha vuelto con ese código
export async function quien(code, secreto, pet) {
  const pide = async (ruta, o) => {
    const r = await fetch('https://api.x.com/2' + ruta, { signal: AbortSignal.timeout(8000), ...o }); if (!r.ok) throw new Error(`X ha contestado ${r.status} en ${ruta}`)
    return r.json()
  }
  const { access_token } = await pide('/oauth2/token', {
    method: 'POST', body: String(new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: vuelta(pet), code_verifier: secreto })),
    headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: `Basic ${Buffer.from(`${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`).toString('base64')}` },
  })
  return (await pide('/users/me', { headers: { authorization: `Bearer ${access_token}` } })).data.username
}
