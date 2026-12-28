// Lo que hablan las páginas con /api/ideas
export async function traeIdeas(mias) {
  const r = await fetch(`/api/ideas${mias ? '?mias' : ''}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw r.status
  return r.json()
}
// Devuelve [si ha ido bien, lo que contesta]
export async function mandaIdea(metodo, datos) {
  try {
    const r = await fetch('/api/ideas', { method: metodo, headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(20000) }); return [r.ok, await r.json()]
  } catch { return [false, {}] }
}
export const firmas = n => n === 1 ? '1 firma' : `${n} firmas`
