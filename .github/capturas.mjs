// Falla si una PR cambia algo que se ve y su descripción no lleva ninguna captura. Lo llama .github/workflows/capturas.yml
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SE_VE = [/^src\/componentes\//, /^public\//, /^src\/app\/.*\.(jsx|css)$/, /^src\/lib\/comun\//, /^src\/lib\/servidor\/tarjeta\.js$/]
const CAPTURA = /!\[[^\]]*\]\([^)\s]+|<(img|video)\s[^>]*src=|https:\/\/github\.com\/user-attachments\/assets\//i
const NADA = /^[\s*_>«-]*sin cambios visibles[*_]*:[*_ \t]*\S.{9,}/im // con su motivo, en la misma línea

// Los ficheros que se ven, si faltan las capturas. Lo que va en un comentario de la plantilla no cuenta
export function faltan(ficheros, texto) {
  const t = (texto ?? '').replace(/<!--[\s\S]*?(-->|$)/g, ''); return CAPTURA.test(t) || NADA.test(t) ? [] : ficheros.filter(f => SE_VE.some(r => r.test(f)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  // La PR se prueba ya fusionada con main: lo que cambia es la diferencia con su primer padre
  const l = faltan(execFileSync('git', ['diff', '--name-only', '-z', 'HEAD^1', 'HEAD'], { encoding: 'utf8' }).split('\0').filter(Boolean), pr.body)
  if (l.length) {
    console.error(`Esta PR cambia algo que se ve y no lleva capturas:\n${l.slice(0, 20).map(f => `  ${f}`).join('\n')}${l.length > 20 ? `\n  y ${l.length - 20} más` : ''}\n\nEdita la descripción y pon el antes y el después, en móvil y en ordenador. Si no se nota nada, escribe «Sin cambios visibles: » y el motivo. Al guardarla se vuelve a comprobar.`); process.exitCode = 1
  } else console.log('Lleva capturas, o no le hacen falta.')
}
