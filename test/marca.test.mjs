// La página de marca: que los colores, los cortes y la animación digan lo mismo que la web y que BRAND.md
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { PIEZAS, SIGNOS } from '../src/lib/comun/escudo.js'
import { DEMAS, PRINCIPALES, TELA } from '../src/componentes/marca/tintas.js'
import { eje, orillas, radio, raya, tensa, traza } from '../src/componentes/marca/trazo.js'

const RAIZ = new URL('../', import.meta.url), lee = f => readFileSync(new URL(f, RAIZ), 'utf8'), GUIA = lee('BRAND.md'), TRAZOS = JSON.parse(lee('src/componentes/marca/trazos.json'))
const caja = c => { const P = c.flat().map(p => p.slice(-2)); return [0, 1].flatMap(i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))]) }

test('la carta de tintas y BRAND.md llevan los colores de la web, y la tela, los de la bandera', () => {
  const V = lee('src/componentes/diseno/variables.css'), bandera = lee('public/bandera.svg')
  for (const [id, nombre, hex, para] of [...PRINCIPALES, ...DEMAS]) {
    assert.ok(V.includes(`--${id}:${hex};`), `${nombre} no es --${id}`)
    assert.ok(GUIA.includes(`| ${nombre} | \`--${id}\` | \`${hex}\` | ${para.split('.')[0]}`), `BRAND.md no dice lo mismo de ${nombre}`)
  }
  assert.equal([...GUIA.matchAll(/^\| .+ \| `--[\w-]+` \| `#/gm)].length, PRINCIPALES.length + DEMAS.length, 'en BRAND.md sobra o falta un color')
  for (const [, nombre, hex] of TELA) { assert.ok(bandera.includes(hex), `la bandera no lleva ${hex}`); assert.ok(GUIA.includes(`| ${nombre} | \`${hex}\` |`)) }
  for (const [h] of GUIA.split('```')[1].matchAll(/#[0-9a-f]{6}/g)) assert.ok(PRINCIPALES.some(([, , x]) => x === h), `el encargo lleva ${h}, que no es de los principales`)
})

test('BRAND.md cuenta lo mismo de cada pieza del escudo que la página', () => {
  for (const { nombre, dice } of PIEZAS) assert.ok(GUIA.includes(`| ${nombre} | ${dice.slice(0, -1)} |`), nombre)
})

test('los signos de la bandera son los de Buril', () => {
  GlobalFonts.registerFromPath(fileURLToPath(new URL('src/lib/comun/letras/lisa.woff2', RAIZ)), 'marca signos')
  const cv = createCanvas(700, 1100), x = cv.getContext('2d', { willReadFrequently: true }); x.font = '1000px "marca signos"'
  const [menos, mas] = SIGNOS.split(/(?<=Z)/).map(d => { let X, Y; const P = [...d.matchAll(/([MLHV])([^MLHVZ]*)/g)].map(([, c, n]) => { const v = n.trim().split(' ').map(Number); if (c === 'V') [Y] = v; else [X, Y = Y] = v; return [X, Y] }), [a, b, c, e] = caja([P]); return [b - a, e - c] })
  const de = s => { x.clearRect(0, 0, 700, 1100); x.fillText(s, 0, 900); const { data } = x.getImageData(0, 0, 700, 1100), P = []; for (let i = 3; i < data.length; i += 4) if (data[i] > 127) P.push([(i >> 2) % 700, Math.floor((i >> 2) / 700)]); const lado = i => { let a = 1e4, b = 0; for (const p of P) { a = Math.min(a, p[i]); b = Math.max(b, p[i]) } return b - a + 1 }; return [lado(0), lado(1)] }, k = de('+')[0] / mas[0]
  for (const [s, mide] of [['−', menos], ['+', mas]]) for (const i of [0, 1]) assert.ok(Math.abs(de(s)[i] - mide[i] * k) < 4, `el ${s} mide ${de(s)} y en la bandera ${mide.map(v => v * k)}`)
  assert.ok(lee('public/bandera.svg').includes(`"${SIGNOS}"`), 'public/bandera.svg no lleva los mismos')
})

test('los siete cortes de la página son los de BRAND.md, y sus ficheros están', () => {
  const cortes = [...lee('src/componentes/marca/Familia.jsx').matchAll(/^ {2}\['(\w+)', '(\w+)', '/gm)]; assert.equal(cortes.length, 7)
  for (const [, id, nombre] of cortes) { assert.ok(existsSync(new URL(`src/componentes/marca/letras/${id}.woff2`, RAIZ)), id); assert.match(GUIA, new RegExp(`^\\| ${nombre} \\|`, 'm')) }
  for (const [, peso, nombre] of lee('src/componentes/marca/familia.js').matchAll(/\[(\d00), '(\w+)'\]/g)) assert.ok(GUIA.includes(`${nombre} (${peso})`), nombre)
  for (const [, f] of lee('src/componentes/marca/Marca.jsx').matchAll(/(?:a|href)="(\/[\w/-]+\.\w+)"/g)) assert.ok(existsSync(new URL(`public${f}`, RAIZ)), `no está ${f}`)
})

test('todos los pesos y la negra de la web ocupan lo mismo', () => {
  const x = createCanvas(1, 1).getContext('2d'), mide = (letra, peso, t) => { x.font = `${peso} 100px "${letra}"`; return x.measureText(t).width }
  GlobalFonts.registerFromPath(fileURLToPath(new URL('src/lib/comun/letras/lisa.woff2', RAIZ)), 'marca web')
  for (const c of ['lisa', 'raya', 'billete', 'versal', 'hilo', 'doble', 'perla']) {
    assert.ok(GlobalFonts.registerFromPath(fileURLToPath(new URL(`src/componentes/marca/letras/${c}.woff2`, RAIZ)), `marca ${c}`), c)
    for (const t of ['República del Simcluster', 'WAVE 2027 ¿ñ?']) for (const p of [300, 500, 900]) assert.ok(Math.abs(mide(`marca ${c}`, p, t) - mide('marca web', 400, t)) < .1, `«${t}» no mide lo mismo en ${c} ${p}`)
  }
})

test('la animación tensa la letra sin moverle los bordes, y la raya no se sale del trazo', () => {
  assert.equal(Object.keys(TRAZOS).join(''), [...'0123456789', ...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'].join(''))
  for (const [l, { a, c, e }] of Object.entries(TRAZOS)) {
    const t = tensa(c, 1), borde = orillas(t), recta = !/[CQ]/.test(e); assert.deepEqual(tensa(c, 0).map(x => x.map(p => p.map(Math.round))), c, l); assert.deepEqual(caja(t), caja(c), l); assert.ok(a > 200, l); assert.doesNotMatch(traza(t), /NaN|undefined/, l)
    for (const x of eje(e)) {
      for (const s of [.02, .3, .5, .7, .98]) assert.ok(radio(x.en(x.tot * s), borde) > 24, `la raya de la ${l} se acerca demasiado al borde`)
      assert.equal(raya(x, 0, 36, recta), ''); for (const s of [.4, 1]) assert.doesNotMatch(raya(x, x.tot * s, 36, recta), /NaN|undefined/, l)
    }
  }
})
