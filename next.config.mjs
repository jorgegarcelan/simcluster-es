import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'
import { ANTES, WEB } from './src/lib/comun/web.js'

export default fase => ({
  serverExternalPackages: ['@napi-rs/canvas'],
  // Las letras y los fondos de las tarjetas de X se leen del disco, y Vercel solo sube lo que se le dice
  outputFileTracingIncludes: Object.fromEntries(['/u/*/dnia.png', '/embajadas/*/placa.png', '/citaciones/*/papel.png', '/provincias/*/cartel.png', '/boletin/*/portada.png', '/panel/poblacion.png', '/mapa/censo.png', '/concursos/papeleta.png', '/ideas/*/pliego.png', '/barometro/*/resultado.png'].map(r => [r, ['./src/lib/servidor/fuentes/*.woff2', './src/lib/servidor/fondos/*.webp', './src/lib/comun/letras/*.woff2']])),
  // No es permanente: los navegadores recuerdan para siempre las que lo son
  // La copia de cada noche la pide Vercel en la dirección de antes, y no sigue los desvíos: por eso esa ruta no se desvía
  redirects: async () => [{ source: '/:ruta((?!api/copia$).*)', has: [{ type: 'host', value: ANTES }], destination: `${WEB}/:ruta`, permanent: false },
    // X no admite localhost, así que en local se entra desde 127.0.0.1
    ...(fase === PHASE_DEVELOPMENT_SERVER ? [{ source: '/api/x', has: [{ type: 'host', value: 'localhost' }], destination: 'http://127.0.0.1:4175/api/x', permanent: false }] : []),
    // El concurso del lema se abrió en diciembre de 2026 y se ha aplazado. Al volver a abrirlo, quita esta línea, que taparía su página
    { source: '/concursos/lema', destination: '/concursos', permanent: false }],
  // Que ninguna otra página pueda enseñar esta dentro de la suya, para hacerla pasar por propia o para que alguien pulse sin saber dónde
  headers: async () => [{ source: '/:ruta*', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }] }],
  poweredByHeader: false,
  agentRules: false, experimental: { agentUpgrade: false }, // que no escriba en AGENTS.md, que es nuestro
  // En local, el almacén y la base de datos son de pega siempre: nadie toca la lista real por accidente. Ver desarrollo/
  ...(fase === PHASE_DEVELOPMENT_SERVER && { allowedDevOrigins: ['127.0.0.1'], serverExternalPackages: ['@napi-rs/canvas', '@electric-sql/pglite'], turbopack: { resolveAlias: { '@vercel/blob': './desarrollo/almacen.mjs', postgres: './desarrollo/base.mjs' } } }),
})
