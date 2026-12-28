// Guarda un lienzo como imagen
export const guarda = (cv, nombre) => cv.toBlob(b => {
  const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: `${nombre}.png` }).click()
  setTimeout(() => URL.revokeObjectURL(u), 5000)
}, 'image/png')
