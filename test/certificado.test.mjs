// La conexión con la base solo se fía de Supabase. Aquí va el paquete postgres de verdad contra un servidor falso en este ordenador: sin red y sin claves
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import dns from 'node:dns'
import net from 'node:net'
import tls from 'node:tls'
import { generateKeyPairSync, sign, X509Certificate } from 'node:crypto'
import { RAICES } from '../src/lib/servidor/certificado.js'

// Un certificado inventado para el nombre que se le diga, firmado por él mismo. Se hace cada vez para no tener una clave privada en el repositorio
function inventa(nombre) {
  const mete = (tipo, ...c) => { const b = Buffer.concat(c), n = b.length; return Buffer.concat([Buffer.from(n < 128 ? [tipo, n] : n < 256 ? [tipo, 0x81, n] : [tipo, 0x82, n >> 8, n & 255]), b]) }
  const seq = (...c) => mete(0x30, ...c), x = h => Buffer.from(h, 'hex'), dia = d => mete(0x17, Buffer.from(new Date(Date.now() + d * 864e5).toISOString().replace(/^20|[-:T]|\.\d+/g, '')))
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }), algo = seq(x('06082a8648ce3d040302')), de = seq(mete(0x31, seq(x('0603550403'), mete(0x0c, Buffer.from('De pega')))))
  const datos = seq(x('a003020102'), x('020101'), algo, de, seq(dia(-1), dia(1)), de, publicKey.export({ type: 'spki', format: 'der' }), mete(0xa3, seq(seq(x('0603551d11'), mete(0x04, seq(mete(0x82, Buffer.from(nombre))))))))
  const cert = seq(datos, algo, mete(0x03, x('00'), sign('sha256', datos, privateKey))); return { cert: `-----BEGIN CERTIFICATE-----\n${cert.toString('base64')}\n-----END CERTIFICATE-----`, key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }
}

// Un servidor que se hace pasar por el pooler. Apunta todo lo que le llega después del saludo, cifrado o sin cifrar, y a quien se presenta le dice que la contraseña está mal
const DICE = Buffer.from('SFATAL\0VFATAL\0C28P01\0Mde pega\0\0'), RECHAZA = Buffer.concat([Buffer.from([0x45, 0, 0, 0, DICE.length + 4]), DICE])
const falso = inventa('*.pooler.supabase.com'), abiertos = new Set(); let oido = '', cifra = true
const servidor = net.createServer(s => {
  abiertos.add(s); s.on('close', () => abiertos.delete(s)); s.on('error', () => {})
  s.once('data', () => { // el saludo: pide cifrar
    if (!cifra) { s.write('N'); return s.on('data', d => { oido += d }) }
    s.write('S'); const t = new tls.TLSSocket(s, { isServer: true, cert: falso.cert, key: falso.key }); t.on('error', () => {}); t.on('data', d => { oido += d; t.end(RECHAZA) })
  })
})
await new Promise(r => servidor.listen(0, '127.0.0.1', r)); after(() => { for (const s of abiertos) s.destroy(); servidor.close() })
// Los nombres de Supabase llevan a este ordenador, como si alguien hubiera desviado la conexión
const busca = dns.lookup; dns.lookup = (n, o, f = o) => o?.all ? f(null, [{ address: '127.0.0.1', family: 4 }]) : f(null, '127.0.0.1', 4); after(() => { dns.lookup = busca }); console.error = () => {}

let van = 0
async function conecta(host, mas = '') { // cada vez, un base.js nuevo, que lee DATABASE_URL al conectar
  oido = ''; process.env.DATABASE_URL = `postgres://postgres.proyecto:contrasena-de-pega@${host}:${servidor.address().port}/postgres${mas}`
  const { lee } = await import(`../src/lib/servidor/base.js?${++van}`); return lee(sql => sql`select 1`).then(() => null, e => e)
}

test('un certificado que no es de Supabase se rechaza antes de mandar nada', async () => {
  for (const mas of ['', '?sslmode=require', '?sslmode=disable']) { const e = await conecta('aws-0-eu-central-1.pooler.supabase.com', mas); assert.equal(e?.code, 'DEPTH_ZERO_SELF_SIGNED_CERT', mas); assert.equal(oido, '', 'ni el usuario ni la contraseña') }
})

test('si el servidor dice que no cifra, tampoco se le manda nada', async () => {
  cifra = false; try { assert.ok(await conecta('aws-0-eu-central-1.pooler.supabase.com') instanceof Error); assert.equal(oido, '') } finally { cifra = true }
})

test('con un certificado del que sí se fía, conecta, pero solo si es de ese servidor', async () => {
  RAICES.push(falso.cert); try {
    assert.equal((await conecta('aws-0-eu-central-1.pooler.supabase.com'))?.code, '28P01'); assert.match(oido, /postgres\.proyecto/, 'ha pasado del certificado, así que lo de antes era por él')
    assert.equal((await conecta('otra.supabase.com'))?.code, 'ERR_TLS_CERT_ALTNAME_INVALID'); assert.equal(oido, '')
  } finally { RAICES.pop() }
})

test('los que se guardan son los dos raíz de Supabase', () => {
  const l = RAICES.map(c => new X509Certificate(c)); assert.deepEqual(l.map(c => c.fingerprint256.replaceAll(':', '').toLowerCase()), ['807025ad50d4ed219d2c9c7d299c004f824eb00cf7f65afef607d07b72e6cafa', '5f9b77951a7aa1303f9b58eea9bfa89e358cfdc15f9786ff10d4930a722c9ae2'])
  for (const c of l) { assert.ok(c.ca); assert.match(c.subject, /CN=Supabase Root 2021 CA/); assert.ok(c.verify(c.publicKey), 'firmado por él mismo') }
})
