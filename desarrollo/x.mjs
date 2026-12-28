// En local también se entra con el X de verdad: hacen falta X_CLIENT_ID y X_CLIENT_SECRET en .env.local. Todo lo demás es de pega
import { CLAVES_X, pega } from './pega.mjs'

if (CLAVES_X) {
  Object.assign(process.env, CLAVES_X, { X_LOCAL: '1' }); pega.xDeVerdad = true
  console.log('Se entra con el X de verdad, y cada entrada cuesta 0,01 $.')
} else {
  delete process.env.X_CLIENT_ID; delete process.env.X_CLIENT_SECRET
  console.log('No se puede entrar con X: faltan X_CLIENT_ID y X_CLIENT_SECRET en .env.local.')
}
