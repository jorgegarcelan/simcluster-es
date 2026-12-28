// Next.js lo ejecuta una vez al arrancar. En local llena la web de gente inventada; en producción no hace nada
export async function register() {
  if (process.env.NODE_ENV === 'development' && process.env.NEXT_RUNTIME === 'nodejs') await import('../desarrollo/index.mjs')
}
