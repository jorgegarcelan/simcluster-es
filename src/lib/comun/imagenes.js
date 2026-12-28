// Las imágenes que se presentan a un concurso. El navegador las encoge antes de mandarlas, y el servidor comprueba que cumplen esto
export const LADO = 1600 // lo que mide como mucho su lado largo, en px
export const PESO = 500_000 // bytes de cada una. Seis juntas caben en lo que Vercel deja mandar de una vez, 4,5 MB

// Cada una se llama con un número al azar y lo que mide, para dejarle su hueco en la página antes de que llegue
const NOMBRE = /^[0-9a-f]{24}-(\d{2,4})x(\d{2,4})$/
export const vale = nombre => NOMBRE.test(nombre)
export const imagen = nombre => { const [, w, h] = NOMBRE.exec(nombre); return { src: `/api/disenos/${nombre}`, width: +w, height: +h } }
