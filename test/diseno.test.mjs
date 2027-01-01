// Que el diseño salga de un solo sitio: src/componentes/diseno/variables.css, y que DESIGN.md diga lo mismo
import test from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { mide as ocupa } from '../src/componentes/diseno/mide.js'
import { CONCURSOS } from '../src/lib/comun/concursos.js'

const RAIZ = new URL('../', import.meta.url), lee = f => readFileSync(new URL(f, RAIZ), 'utf8')
const VARIABLES = 'src/componentes/diseno/variables.css', GUIA = lee('DESIGN.md')
const V = new Map([...lee(VARIABLES).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--([\w-]+):([^;]+);/g)].map(([, n, v]) => [n, v]))
const HOJAS = globSync('src/**/*.css', { cwd: RAIZ }).filter(f => f !== VARIABLES).map(f => [f, lee(f).replace(/\/\*[\s\S]*?\*\//g, '')])
// Las filas de la guía que empiezan por el nombre de una variable: [nombre, celda, celda…]
const FILAS = [...GUIA.matchAll(/^\| `--([\w-]+)` \|(.+)\|$/gm)].map(([, n, l]) => [n, ...l.split(' | ').map(c => c.trim())])

test('ningún CSS define colores ni letras por su cuenta', () => {
  assert.ok(HOJAS.length > 10)
  for (const [f, css] of HOJAS) {
    // En una máscara el color no se ve: solo dice qué se recorta
    const suelto = css.replace(/(?<=[;{\s])(-webkit-)?mask(-\w+)?:[^;}]+/g, '').match(/#[0-9a-f]{3,8}\b(?=[^{}]*[;}])|\b(rgb|hsl|oklch|oklab|lab|lch)a?\(|(?<=[:\s,])(white|black|red|green|blue|yellow|gold|orange|grey|gray)(?=[\s;,})])/i)
    assert.equal(suelto, null, `${f} lleva un color suelto, ${suelto?.[0]}: usa una variable de ${VARIABLES}`)
    for (const [, letra] of css.matchAll(/font-family:([^;}]+)/g)) assert.match(letra, /^(var\(--letra-[\w-]+\)|inherit)$/, `${f} pone una letra a mano: ${letra}`)
    for (const [, letra] of css.matchAll(/[;{\s]font:([^;}]+)/g)) assert.match(letra, /var\(--letra-[\w-]+\)$|^inherit$/, `${f} pone una letra a mano: ${letra}`)
    for (const [, regla] of css.matchAll(/\{([^{}]*)\}/g)) assert.ok(!(/(^|;)\s*font:/.test(regla) && /font-stretch:/.test(regla)), `${f} junta font y font-stretch, y el navegador descarta el resultado`)
  }
})

test('los tamaños de letra y los huecos no se ponen a ojo', () => {
  for (const [f, css] of HOJAS) for (const [, quien, reglas] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const regla of reglas.split(';')) {
    const [, que, vale] = /^\s*([\w-]+):(.+)$/s.exec(regla) ?? []
    // La letra mide lo que una variable o lo que diga su caja. Solo va en px la de un SVG, que cuenta en las unidades del dibujo
    if (/^font(-size)?$/.test(que) && !/\stext$/.test(quien)) assert.match(vale.replace(/var\(--letra-[\w-]+\)/g, ''), /var\(--|cqw|em\b|inherit/, `${f} pone un tamaño de letra a mano: ${regla.trim()}`)
    if (/^(margin|padding|gap)/.test(que)) for (const [px, n] of vale.matchAll(/(?<![\w.])(\d*\.?\d+)px/g)) assert.equal(n % 4, 0, `${f} deja un hueco de ${px}: van de 4 en 4`)
  }
})

// Al compilar, base.css puede cargarse después que el CSS de la página. Con una clase sola, el color, la sombra y las esquinas los pondría .hoja o .mesa, y en local no se ve
test('quien cambia el color, la sombra o las esquinas de una hoja o de la mesa lo hace con más fuerza que ellas', () => {
  let miradas = 0
  for (const f of globSync('src/**/*.jsx', { cwd: RAIZ })) {
    const t = lee(f), deDonde = /import css from '(.+\.css)'/.exec(t)?.[1]; if (!deDonde) continue
    const css = lee(new URL(deDonde, new URL(f, RAIZ))).replace(/\/\*[\s\S]*?\*\//g, '')
    for (const [, clases] of t.matchAll(/className=\{`([^`]*\b(?:hoja|mesa)\b[^`]*)`\}/g)) for (const [, c] of clases.matchAll(/css\.(\w+)/g)) for (const [, quien, reglas] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      miradas++; if (/(^|;)\s*(--fondo|--texto|background|color|box-shadow|border-radius|corner-shape):/.test(reglas)) assert.ok(!quien.split(',').some(s => s.trim() === `.${c}`), `${deDonde}: .${c} cambia el color, la sombra o las esquinas con una clase sola. Ponle delante la de quien la lleva dentro, o :global(.hoja)`)
    }
  }
  assert.ok(miradas > 100)
})

// Lo demás son papeles sobre una mesa. La barra lleva un icono por sección
test('solo las herramientas llevan iconos, menos los de la barra', () => {
  const HERRAMIENTAS = ['administracion', 'boletin', 'citaciones', 'concursos', 'gente', 'ideas', 'panel', 'perfil', 'provincias'], BARRA = 'src/componentes/comun/Barra.jsx', suya = f => HERRAMIENTAS.includes(f.split(/[\\/]/)[2])
  assert.deepEqual(globSync('src/componentes/**/*.jsx', { cwd: RAIZ }).filter(f => /from '[^']*\/Icono\.jsx'/.test(lee(f)) && !suya(f)), [BARRA])
  const quienes = GUIA.split('\n').find(l => l.startsWith('5. ')); for (const h of HERRAMIENTAS) assert.ok(quienes.includes(`\`/${h}\``), `la guía no dice que /${h} es una herramienta`)
})

test('toda esquina de tarjeta o de marco lleva la curva de la guía', () => {
  for (const [f, css] of HOJAS) for (const [, reglas] of css.matchAll(/\{([^{}]*)\}/g)) if (/border-radius:[^;]*--radio-(tarjeta|marco)/.test(reglas)) assert.match(reglas, /corner-shape:var\(--esquina\)/, `${f}: una esquina con --radio-tarjeta o --radio-marco va sin corner-shape: ${reglas.slice(0, 80)}`)
})

test('todas las variables que se usan existen, y todas las que hay se usan', () => {
  const usadas = new Set(), propias = new Set(['f'])
  for (const f of globSync('src/{app,componentes}/**/*.{css,js,jsx}', { cwd: RAIZ })) {
    const t = lee(f); for (const [, enCss, enJs] of t.matchAll(/(?:var\(--([\w-]+)|'--([\w-]+)'(?!\s*:))/g)) usadas.add(enCss ?? enJs)
    if (f !== VARIABLES) for (const [, n] of t.matchAll(/(?<![\w(-])['"]?--([\w-]+)['"]?\s*:/g)) propias.add(n) // las que una pieza se pone a sí misma, como --golpe
  }
  for (const n of usadas) assert.ok(V.has(n) || propias.has(n) || n.startsWith('f-') || n.startsWith('letra-firma-'), `--${n} se usa y no está en ${VARIABLES}`)
  for (const n of V.keys()) assert.ok(usadas.has(n) || n.startsWith('letra-firma-'), `--${n} no la usa nadie: sobra`)
})

test('DESIGN.md y las variables dicen lo mismo', () => {
  const contadas = new Set(FILAS.map(([n]) => n))
  for (const [n] of FILAS) assert.ok(V.has(n), `DESIGN.md habla de --${n}, que no existe`)
  for (const n of V.keys()) assert.ok(contadas.has(n) || ['fondo', 'texto', 'linea'].includes(n), `falta --${n} en DESIGN.md`)
  for (const [n, valor] of FILAS) if (/^`.+`$/.test(valor)) assert.equal(valor.slice(1, -1), V.get(n), `--${n} no vale lo mismo en DESIGN.md`)
  for (const [n, letra] of FILAS.filter(([n]) => n.startsWith('letra-'))) assert.ok(V.get(n).startsWith(`"${letra}"`), `--${n} no es ${letra}`)
})

// mide() lleva escritos los anchos de Special Gothic Expanded One, de la que salen las tres. Si una midiera más, los títulos se saldrían
test('las tres letras de los titulares miden lo mismo que la original, y mide() no se queda corta', () => {
  const x = createCanvas(1, 1).getContext('2d'), TODO = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZabcdefghijklmnñopqrstuvwxyzáéíóúüÁÉÍÓÚ0123456789.,:;¿?¡!«»()-–/@_ '], TITULOS = ['República del Simcluster', 'RAMdrid', '404 Teruel', 'El diseño del DNIA', 'AVATAR 1.024']
  const ancho = Object.fromEntries(Object.entries({ original: 'servidor/fuentes/special-gothic-expanded-one-latin-400-normal', lisa: 'comun/letras/lisa', raya: 'comun/letras/raya', versal: 'comun/letras/versal' }).map(([n, f]) => {
    assert.ok(GlobalFonts.registerFromPath(fileURLToPath(new URL(`src/lib/${f}.woff2`, RAIZ)), `prueba ${n}`), `no se abre ${f}`); return [n, t => { x.font = `100px "prueba ${n}"`; return x.measureText(t).width }]
  }))
  for (const t of [...TODO, ...TITULOS]) for (const n of ['lisa', 'raya', 'versal']) assert.ok(Math.abs(ancho[n](t) - ancho.original(t)) < .1, `«${t}» no mide lo mismo en ${n}`)
  for (const t of TITULOS) assert.ok(ocupa(t) > ancho.original(t) / 100 - .02 * [...t].length - .03, `mide() dice de menos con «${t}», y se saldría`) // de más sí puede: no cuenta que «Te» se juntan
})

test('la raya de los titulares no va en letra pequeña, que se emborrona', () => {
  for (const [f, css] of HOJAS) for (const [, de, regla] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const chica = /font[^;]*var\(--t-(titulo-3|entrada|lectura|texto|nota)\)/.test(regla), raya = /--letra-(titular|versal)\)/.test(regla) || /\bh[12]$/.test(de.trim()) && !/--letra-/.test(regla) && !/:global/.test(de)
    assert.ok(!(chica && raya), `${f}: ${de.trim()} es pequeña y lleva raya. Ponle --letra-lisa`)
  }
})

// Lo que mide un clamp a un ancho de pantalla, en px
const mide = (v, ancho) => { const [, a, b, c] = /^clamp\(([\d.]+)px,([\d.]+)vw,([\d.]+)px\)$/.exec(v) ?? [, parseFloat(v), 0, parseFloat(v)]; return Math.round(Math.min(Math.max(+a, b * ancho / 100), +c)) }
test('los tamaños que da la guía a 375 y a 1440 px son esos', () => {
  const l = FILAS.filter(([, , movil]) => /^\d+$/.test(movil)); assert.ok(l.length > 12)
  for (const [n, , movil, grande] of l) assert.deepEqual([mide(V.get(n), 375), mide(V.get(n), 1440)], [+movil, +grande], `--${n} mide otra cosa`)
})

const hexa = n => { const h = V.get(n); return h.length === 4 ? `#${[...h.slice(1)].map(c => c + c).join('')}` : h }
const luz = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
const contraste = (a, b) => { const [x, y] = [luz(hexa(a)), luz(hexa(b))].sort((p, q) => q - p); return (x + .05) / (y + .05) }
test('los contrastes que da la guía son los de verdad, y todos pasan de 4,5', () => {
  let cuantos = 0
  for (const [n, ...celdas] of FILAS) for (const [, dice, con] of celdas.at(-1).matchAll(/([\d,]+):1 (?:sobre|con) `--([\w-]+)`/g)) {
    const da = contraste(n, con); cuantos++
    assert.equal(dice, da.toFixed(1).replace('.', ','), `--${n} con --${con} da ${da.toFixed(1)}`); assert.ok(da >= 4.5, `--${n} con --${con} se lee mal: ${da.toFixed(1)}`)
  }
  assert.ok(cuantos > 12)
})

test('lo que no puede usar variables lleva esos mismos colores', () => {
  const [verde, rojo, papel] = ['verde', 'rojo', 'papel'].map(n => V.get(n))
  for (const f of globSync('src/componentes/diseno/*.svg', { cwd: RAIZ })) for (const [c] of lee(f).matchAll(/#[0-9a-f]{3,8}\b/gi)) assert.ok([verde, rojo, papel].includes(c), `${f} lleva ${c}: pasa «npm run orla»`)
  for (const f of globSync('src/app/**/*.jsx', { cwd: RAIZ })) assert.deepEqual([...lee(f).matchAll(/themeColor: '(.+?)'/g)].map(m => m[1]), /\blayout\.jsx$/.test(f) ? [V.get('noche')] : [], `${f}: el color del navegador es el de lo que hay detrás de la barra, que es la noche`)
  for (const f of globSync('src/{app,componentes}/**/*.jsx', { cwd: RAIZ })) {
    const suelto = lee(f).split('\n').filter(l => !l.includes('themeColor')).join('\n').match(/['"\s(]#[0-9a-f]{3}([0-9a-f]{3})?\b['")\s]/i); assert.equal(suelto, null, `${f} lleva un color suelto, ${suelto?.[0]}`)
  }
})

test('la muestra de la Constitución lleva escritos los colores de la bandera', () => {
  const franjas = [...lee('public/bandera.svg').matchAll(/fill="(#[0-9a-f]{6})"/g)].map(m => m[1]), escritos = [...lee('src/componentes/constitucion/anexos.jsx').matchAll(/#[0-9a-f]{6}\b/g)].map(m => m[0])
  assert.equal(escritos.length, 2); for (const c of escritos) assert.ok(franjas.includes(c), `la muestra dice ${c}, y la bandera no lleva ese color`)
})

test('cada concurso tiene su artículo en la Constitución', () => {
  const articulos = lee('src/componentes/constitucion/articulos.jsx')
  for (const c of CONCURSOS) assert.match(articulos, new RegExp(`concurso: '${c.id}', vota: '.+?', dice: `), `falta el artículo de ${c.id}`)
  for (const [, id] of articulos.matchAll(/concurso: '([\w-]+)'/g)) assert.ok(CONCURSOS.some(c => c.id === id), `el artículo de ${id} no tiene concurso`)
})
