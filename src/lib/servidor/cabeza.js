// Lo que enseñan X y Google de cada página

const tarjeta = (ruta, titulo, dice, imagen) => ({
  openGraph: { type: 'website', url: ruta, title: titulo, description: dice, images: [{ width: 1200, height: 630, ...imagen }] },
  twitter: { card: 'summary_large_image' },
})
export const cabeza = ({ ruta, titulo, dice, enX = titulo, diceEnX = dice, imagen = { url: '/og.png' } }) => ({ title: titulo, description: dice, alternates: { canonical: ruta }, ...tarjeta(ruta, enX, diceEnX, imagen) })

// Lo que hace falta para la imagen de una página, o nada si falla o tarda: X no espera, y entonces la imagen sale sin cifras. Al compilar puede no haber base, y no se le pregunta
export const siLlega = (f, ms = 4000) => process.env.DATABASE_URL ? Promise.race([f(), new Promise(s => setTimeout(s, ms).unref())]).catch(e => { console.error(e) }) : undefined

// La de una persona, con su DNIA. v cambia con el cargo, la provincia, el país y el sello, para que X no enseñe la imagen vieja
export function cabezaDe({ a, n, k, ver }) {
  const [ruta, v] = ver.split('?'), titulo = k ? `@${a}, ${k[0]}` : `@${a} va de número ${n} en la República del Simcluster`, dice = `${k ? `${k[1]}. ` : ''}Saca tu DNIA de la República del Simcluster.`
  const imagen = { url: `${ruta}/dnia.png?${v}`, alt: `DNIA de @${a}, número ${n} en la lista${k ? `, ${k[0]}` : ''}` }
  return { title: titulo, description: dice, robots: { index: false }, ...tarjeta(ver, titulo, dice, imagen) }
}
