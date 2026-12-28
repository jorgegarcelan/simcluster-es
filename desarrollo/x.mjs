// El X de mentira de `npm run dev`: la pantalla donde se da permiso, en otro puerto. Se entra con la arroba que se escriba
import { once } from 'node:events'
import { createServer } from 'node:http'
import { acepta } from './pega.mjs'

const pagina = url => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>X de mentira</title>
<style>body{font:18px/1.4 system-ui;max-width:26em;margin:15vh auto;padding:0 20px}input,button{font:inherit;padding:10px 14px;margin:4px 4px 4px 0}</style>
<h1>X de mentira</h1><p>Esto solo existe en tu ordenador. ¿Con qué cuenta entras?</p>
<form><input type="hidden" name="url" value="${encodeURIComponent(url)}"><input name="cuenta" value="ana" pattern="\\w{1,15}" aria-label="Cuenta" autofocus required><button>Autorizar</button><button name="no" value="1" formnovalidate>Cancelar</button></form></html>`

const servidor = createServer((pet, r) => {
  const u = new URL(pet.url, 'http://127.0.0.1'), q = u.searchParams
  if (!q.has('url')) return r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(q.has('redirect_uri') ? pagina(u.href) : 'Aquí se llega desde «Entrar con X».')
  const url = decodeURIComponent(q.get('url')), pide = new URL(url).searchParams
  r.writeHead(302, { location: q.has('no') ? `${pide.get('redirect_uri')}?error=access_denied&state=${pide.get('state')}` : acepta(url, q.get('cuenta')) }).end()
}).listen(0, '127.0.0.1')
await once(servidor, 'listening'); servidor.unref()
process.env.X_ENTRADA = `http://127.0.0.1:${servidor.address().port}/`
