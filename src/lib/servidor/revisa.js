// La misma IA externa que da los cargos dice si algo se puede publicar. En los textos mira que no haya insultos, odio, sexo ni violencia; en las imágenes, solo sexo y violencia. Si no contesta, no se publica
const sePuede = async input => {
  const r = await fetch('https://api.openai.com/v1/moderations', { method: 'POST', signal: AbortSignal.timeout(15_000), headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'omni-moderation-latest', input }) })
  const [dice] = r.ok ? (await r.json()).results ?? [] : []; if (typeof dice?.flagged !== 'boolean') throw new Error(`No se ha podido revisar: ${r.status}`)
  return !dice.flagged
}
export const textoVale = texto => sePuede(texto)
export const imagenVale = jpeg => sePuede([{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpeg.toString('base64')}` } }])
