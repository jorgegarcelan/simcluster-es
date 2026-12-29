// Como en la de Estados Unidos, se firma por territorios. Las firmas se reparten en hojas, así que cuanta más gente firma, más hojas tiene la carpeta
export const RENGLONES = 13, COLUMNAS = 2

// gente: [{ a, p, e }]. Quien vive fuera firma con su embajada, si ha dicho el país. Devuelve las hojas: cada una, una lista de columnas, y cada columna, una lista de [provincia o país, su gente]
export function reparte(gente) {
  const orden = Object.entries(Object.groupBy(gente, x => x.e ?? x.p ?? '')).sort((x, y) => !x[0] - !y[0] || y[1].length - x[1].length), hojas = []; let quedan = 0
  for (let [p, l] of orden) while (l.length) { // la provincia ocupa un renglón, y no se queda sola al pie
    if (quedan < 2) { if (!hojas.length || hojas.at(-1).length === COLUMNAS) hojas.push([]); hojas.at(-1).push([]); quedan = RENGLONES }
    const caben = l.slice(0, quedan - 1); hojas.at(-1).at(-1).push([p, caben]); quedan -= caben.length + 1; l = l.slice(caben.length)
  }
  return hojas
}
