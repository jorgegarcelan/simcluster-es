# Diseño

Tiene que parecer la web de una presidencia que se toma en serio una broma: bandera, mapa, sellos y papeles oficiales. El humor está en los nombres y en los cargos, no en el dibujo.

## Colores

| Color | Valor | Para qué |
| --- | --- | --- |
| Bosque | `#0b5a3c` | El fondo de la web y del mapa |
| Hoja | `#1a8f5a` | El verde de la bandera |
| Rojo | `#cf2232` | El rojo de la bandera |
| Menta | `#e3f3ea` | El fondo de las páginas claras |
| Tinta | `#17141f` | El texto sobre claro |
| Amarillo | `#ffc62e` | Lo que se pulsa y lo que es tuyo |

- Hay un botón amarillo por pantalla. Si hacen falta dos, el segundo va hueco, con borde blanco.
- Colores planos y esquinas rectas. Sin degradados, brillos ni sombras; el DNIA lleva la suya porque es una tarjeta.
- Están en `src/app/estilos.css`.

## Letras

| Tipografía | Dónde |
| --- | --- |
| Special Gothic Expanded One | Titulares y cifras |
| Special Gothic | Todo lo demás |
| Chivo Mono | Las líneas de máquina del DNIA |
| Nothing You Could Do | Lo que se firma: el DNIA y las ideas |

Se cargan en `src/componentes/comun/letras.js`. No juntes `font:` y `font-stretch:` en la misma regla: al compilar se unen y el navegador descarta el resultado.

## Bandera y mapa

- La bandera es fija: roja con un «−», verde con un «+» y el escudo entre llaves. Está en `public/bandera.svg`.
- El mapa va en cinco verdes claros sobre el verde oscuro, repartidos para que no se toquen dos provincias iguales.
- Los nombres de las provincias se ven siempre, también en el móvil.
- Un nombre nuevo tiene que caber en el mapa y dejar que se reconozca la provincia. Están en `src/lib/comun/provincias.js`.
- Quien no tiene foto lleva un retrato grabado, como el de un billete.

## Textos

- Cortos y como los diría una persona. No se explica el chiste.
- Los cargos no suponen el género de nadie: «Director/a General».
- Si algo falla, se dice qué ha pasado y qué se puede hacer.

## Antes de mandarlo

- Míralo a 375 y a 1440 px de ancho. Nada se sale por los lados.
- Lo que se pulsa mide al menos 44 px de alto y se llega con el teclado.
- Cada función nueva cambia algo que se vea: en tu DNIA, en el mapa o en la portada.
