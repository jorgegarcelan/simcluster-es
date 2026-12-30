// Lo que alguien escribe cuando se le pide una arroba. Vale también el enlace de su perfil. Se corta porque llega antes de saber de quién es, y con un texto enorme se eterniza
export const arroba = v => {
  const a = String(v ?? '').slice(0, 200).trim().replace(/^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').replace(/[/?#].*$/, '')
  return /^\w{1,15}$/.test(a) ? a : null
}
