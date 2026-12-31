// Cómo se divide la Constitución. Lo que dice cada artículo está en src/componentes/constitucion/articulos.jsx
// El número de un artículo sale de su sitio, y puede cambiar si se mete otro antes. Su id no: con él se guardan las enmiendas y es su dirección, /constitucion#capital
// fijo: no se enmienda. La bandera, el escudo y lo que protege el de lo que no se toca, porque lo dice él; los demás, porque los decide su concurso
const T = [
  { id: 'preliminar', nombre: 'Título preliminar', corto: 'P', l: [['estado', 'Del Estado'], ['lengua', 'De la lengua'], ['bandera', 'De la bandera', true], ['escudo', 'Del escudo', true], ['marca', 'De la marca'], ['capital', 'De la capital']] },
  { id: 'derechos', nombre: 'Título I', corto: 'I', de: 'De los derechos y deberes fundamentales', l: [['nacionalidad', 'De la nacionalidad'], ['igualdad', 'De la igualdad'], ['cargos', 'De los cargos'], ['dnia', 'Del DNIA'], ['diseno', 'Del diseño del DNIA', true], ['contexto', 'De la ventana de contexto'], ['descanso', 'Del descanso'], ['secreto', 'Del secreto y de los datos']] },
  { id: 'organizacion', nombre: 'Título II', corto: 'II', de: 'De la organización territorial', l: [['territorio', 'De las provincias']] },
  { id: 'hacienda', nombre: 'Título III', corto: 'III', de: 'De la hacienda', l: [['moneda', 'De la moneda', true]] },
  { id: 'instituciones', nombre: 'Título IV', corto: 'IV', de: 'De las instituciones', l: [['lema', 'Del lema'], ['medios', 'De los medios'], ['gobierno', 'Del Gobierno']] },
  { id: 'reforma', nombre: 'Título V', corto: 'V', de: 'De la reforma constitucional', l: [['enmiendas', 'De las enmiendas'], ['intocable', 'De lo que no se toca', true]] },
]
let n = 0
export const TITULOS = T.map(({ l, ...t }) => ({ ...t, articulos: l.map(([id, de, fijo]) => ({ id, n: ++n, de, fijo: !!fijo })) }))
export const ARTICULOS = TITULOS.flatMap(t => t.articulos)
export const NUEVO = 'nuevo' // las enmiendas que añaden un artículo

export const seEnmienda = id => id === NUEVO || ARTICULOS.some(x => x.id === id && !x.fijo)
export const enFrase = x => `artículo ${x.n}, ${x.de[0].toLowerCase()}${x.de.slice(1)}` // «artículo 4, de la capital»
// A qué va una enmienda. Si su artículo ya no está, se dice sin él
export const aQueVa = id => { const x = ARTICULOS.find(x => x.id === id); return x ? `Enmienda al ${enFrase(x)}` : id === NUEVO ? 'Enmienda para añadir un artículo' : 'Enmienda a la Constitución' }
