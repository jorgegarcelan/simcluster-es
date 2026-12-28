// Las cookies: la sesión, y lo que se recuerda mientras se va a X y se vuelve. La página no puede leer ninguna
const pon = (pet, nombre, valor, ruta, dura) => `${nombre}=${valor}; Path=${ruta}; Max-Age=${dura}; HttpOnly; SameSite=Lax${/^(localhost|127\.)/.test(pet.headers.get('host')) ? '' : '; Secure'}`
const lee = (pet, que) => que.exec(pet.headers.get('cookie') ?? '') ?? []

// La sesión: tu arroba y la clave de este navegador. Dura 400 días, lo máximo, y se renueva en cada visita
export const abre = (a, clave, pet) => pon(pet, 'sesion', `${a}.${clave}`, '/api', clave ? 34560000 : 0)
export const sesion = pet => { const [, a, clave] = lee(pet, /(?:^|;\s*)sesion=(\w{1,15})\.([0-9a-f]{32})(?:;|$)/); return { a, clave } }

// El viaje a X: diez minutos para ir y volver
export const sale = (recuerda, pet) => pon(pet, 'x', recuerda, '/api/x', recuerda ? 600 : 0)
export const viaje = pet => { const [, estado, secreto] = lee(pet, /(?:^|;\s*)x=([0-9a-f]{32})\.([\w-]{43})(?:;|$)/); return { estado, secreto } }
