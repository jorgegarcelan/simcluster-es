// Para las pruebas, que no pasan por Next.js: cambia el almacén de Vercel y la base de datos por los de pega. Hay que importarlo antes que nada de lib/ o app/
import { registerHooks } from 'node:module'

const DE_PEGA = { '@vercel/blob': './almacen.mjs', ...(!process.env.PRUEBA_BASE && { postgres: './base.mjs' }) } // con PRUEBA_BASE, un Postgres de verdad: ver test/base.mjs
registerHooks({ resolve(que, desde, sigue) {
  if (Object.hasOwn(DE_PEGA, que)) return { url: new URL(DE_PEGA[que], import.meta.url).href, shortCircuit: true }
  const r = sigue(que, desde); return desde.parentURL?.endsWith('?otro') && que.startsWith('.') ? { ...r, url: `${r.url}?otro` } : r // lo que se importa con ?otro es otro servidor, y no comparte nada con el primero
} })
