// Las cookies: la sesión, lo que se recuerda mientras se va a X y se vuelve, y la bio hasta que sale el cargo. La página no puede leer ninguna
const pon = (pet, nombre, valor, ruta, dura) => `${nombre}=${valor}; Path=${ruta}; Max-Age=${dura}; HttpOnly; SameSite=Lax${/^(localhost|127\.)/.test(pet.headers.get('host')) ? '' : '; Secure'}`
const lee = (pet, que) => que.exec(pet.headers.get('cookie') ?? '') ?? []

// La sesión: tu arroba y la clave de este navegador. Dura 400 días, lo máximo, y se renueva en cada visita
export const abre = (a, clave, pet) => pon(pet, 'sesion', `${a}.${clave}`, '/api', clave ? 34560000 : 0)
export const sesion = pet => { const [, a, clave] = lee(pet, /(?:^|;\s*)sesion=(\w{1,15})\.([0-9a-f]{32})(?:;|$)/); return { a, clave } }

// La misma, para las páginas de /administracion, que miran quién es antes de contestar. La de arriba solo llega a /api. Esta la lleva quien tiene un rol
export const abrePanel = (a, clave, pet) => pon(pet, 'panel', clave && `${a}.${clave}`, '/administracion', clave ? 34560000 : 0)
export const panel = pet => { const [, a, clave] = lee(pet, /(?:^|;\s*)panel=(\w{1,15})\.([0-9a-f]{32})(?:;|$)/); return { a, clave } }

// El viaje a X: diez minutos para ir y volver. por: el motivo de la citación, si sale de una, o la página a la que hay que volver. Quien lo lee comprueba que es de los que valen
export const sale = (recuerda, pet, por) => pon(pet, 'x', por ? `${recuerda}.${por}` : recuerda, '/api/x', recuerda ? 600 : 0)
export const viaje = pet => { const [, estado, secreto, por] = lee(pet, /(?:^|;\s*)x=([0-9a-f]{32})\.([\w-]{43})(?:\.([a-z]{1,20}|\/[\w/-]{1,60}))?(?:;|$)/); return { estado, secreto, por } }

// Tu bio de X, para sacar el cargo. Va aquí para no guardarla en la lista, y dura una hora. Quien la cambie solo se cambia su propio cargo
export const conBio = (a, bio, pet) => pon(pet, 'bio', bio && `${a}.${Buffer.from(bio.slice(0, 300)).toString('base64url')}`, '/api', bio ? 3600 : 0)
export const bioDe = (a, pet) => { const [, de, b] = lee(pet, /(?:^|;\s*)bio=(\w{1,15})\.([\w-]{1,1300})(?:;|$)/); return de?.toLowerCase() === a.toLowerCase() ? Buffer.from(b, 'base64url').toString().slice(0, 300) : '' }
