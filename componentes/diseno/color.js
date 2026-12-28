// El valor de una variable de color, para lo que se dibuja en un lienzo, donde no llega el CSS
export const color = nombre => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim()
