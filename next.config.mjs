import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'
import { ANTES, WEB } from './lib/espera/web.js'

export default fase => ({
  serverExternalPackages: ['@napi-rs/canvas'],
  // Las letras de la tarjeta de X se leen del disco, y Vercel solo sube lo que se le dice
  outputFileTracingIncludes: { '/u/*/dnia.png': ['./lib/espera/fuentes/*.woff2'] },
  // No es permanente: los navegadores recuerdan para siempre las que lo son
  redirects: async () => [{ source: '/:ruta*', has: [{ type: 'host', value: ANTES }], destination: `${WEB}/:ruta*`, permanent: false }],
  poweredByHeader: false,
  agentRules: false, experimental: { agentUpgrade: false }, // que no escriba en AGENTS.md, que es nuestro
  // En local, el almacén es de pega siempre: nadie toca la lista real por accidente. Ver desarrollo/
  ...(fase === PHASE_DEVELOPMENT_SERVER && { turbopack: { resolveAlias: { '@vercel/blob': './desarrollo/almacen.mjs' } } }),
})
