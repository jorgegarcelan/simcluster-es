// La comprobación que pide capturas en las PR que cambian algo que se ve
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { faltan } from '../.github/capturas.mjs'

const raiz = f => new URL(`../${f}`, import.meta.url), PLANTILLA = readFileSync(raiz('.github/pull_request_template.md'), 'utf8')

test('hacen falta capturas si cambia algo que se ve', () => {
  const seVen = ['src/componentes/mapa/Mapa.jsx', 'src/componentes/mapa/mapa.module.css', 'src/app/mapa/page.jsx', 'src/componentes/diseno/variables.css', 'public/bandera.svg', 'src/lib/comun/provincias.js', 'src/lib/servidor/tarjeta.js', 'src/lib/comun/dnia.js']
  const noSeVen = ['README.md', 'src/app/api/ideas/route.js', 'src/lib/servidor/lista.js', 'db/migraciones/0002_ideas.sql', 'test/ideas.test.mjs', 'desarrollo/gente.mjs']
  assert.deepEqual(faltan([...seVen, ...noSeVen], 'Cambia el mapa.'), seVen); assert.deepEqual(faltan(noSeVen, null), []); assert.deepEqual(faltan(seVen, null), seVen)
  for (const f of [...seVen, ...noSeVen]) assert.ok(existsSync(raiz(f)), `${f} ya no está: hay que revisar la lista`)
})

test('qué vale como captura', () => {
  const f = ['src/componentes/mapa/Mapa.jsx'], url = 'https://github.com/user-attachments/assets/0a1b2c'
  for (const si of [`![Antes](${url})`, `<img width="375" src="${url}">`, `| Móvil | ![](${url}) |`, url, 'Sin cambios visibles: solo cambia el nombre de una función.', '**Sin cambios visibles:** se mueve código a otro fichero.', '«Sin cambios visibles: » solo se mueve código.']) assert.deepEqual(faltan(f, si), [], si)
  for (const no of ['', 'Tiene capturas', 'Sin cambios visibles', 'Sin cambios visibles: no', `<!-- ![Antes](${url}) -->`, `<!-- sin cerrar ![Antes](${url})`]) assert.deepEqual(faltan(f, no), f, no)
  assert.deepEqual(faltan(f, PLANTILLA), f, 'la plantilla sin rellenar no vale')
  for (const n of ['\n', '\r\n']) assert.deepEqual(faltan(f, `## Capturas${n}${n}Sin cambios visibles:${n}${n}## Cómo lo has comprobado${n}`), f, 'sin motivo tampoco, aunque debajo haya otra sección')
})
