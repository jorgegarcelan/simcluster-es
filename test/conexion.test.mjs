// Las conexiones con la base no se quedan abiertas: el pooler admite 200 y, cuando se llenan, la web entera deja de contestar. Aquí va el paquete postgres de verdad contra un servidor falso en este ordenador
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'

const mensaje = (tipo, ...trozos) => { const c = Buffer.concat(trozos.map(x => Buffer.from(x))), n = Buffer.alloc(4); n.writeInt32BE(c.length + 4); return Buffer.concat([Buffer.from(tipo), n, c]) }
const LISTO = mensaje('Z', 'I'), abiertas = new Set(); let han = 0, falla = false
const servidor = net.createServer(s => {
  abiertas.add(s); han++; s.on('close', () => abiertas.delete(s)); s.on('error', () => {})
  s.once('data', () => { s.write(Buffer.concat([mensaje('R', [0, 0, 0, 0]), LISTO])); s.on('data', d => { if (d[0] === 0x51) setTimeout(() => s.write(Buffer.concat([falla ? mensaje('E', 'SERROR\0VERROR\0CXX000\0Mde pega\0\0') : mensaje('C', 'SELECT 0\0'), LISTO])), 20) }) })
})
await new Promise(r => servidor.listen(0, '127.0.0.1', r)); after(() => { for (const s of abiertas) s.destroy(); servidor.close() })
process.env.DATABASE_URL = `postgres://de-pega:de-pega@127.0.0.1:${servidor.address().port}/postgres`; console.error = () => {}
const { lee } = await import('../src/lib/servidor/base.js'), pide = () => lee(sql => sql.unsafe('select 1'))
const ninguna = async m => { for (let i = 0; i < 20 && abiertas.size; i++) await new Promise(r => setTimeout(r, 10)); assert.equal(abiertas.size, 0, m) } // lo que tarda el servidor en enterarse

test('al acabar se cierra la conexión, sin esperar a ningún reloj', async () => { await pide(); await ninguna(); await pide(); await ninguna(); assert.equal(han, 2) })

test('las que van a la vez comparten una, y la cierra la última', async () => { han = 0; await Promise.all([pide(), pide(), pide()]); assert.equal(han, 1); await ninguna() })

test('si la base falla tampoco se queda abierta', async () => { falla = true; try { await assert.rejects(pide()); await ninguna() } finally { falla = false } })
