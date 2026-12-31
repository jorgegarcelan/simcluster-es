# Marca

La República del Simcluster es un país ficticio que hace la gente de tech e IA de España en X. Esta guía dice con qué se hace algo que parezca suyo: un cartel, una imagen, un vídeo o una página. Se ve entera, y se bajan la bandera, el escudo y la letra, en [republicadelsimcluster.tech/marca](https://republicadelsimcluster.tech/marca).

Si vas a tocar la web, la guía es [DESIGN.md](DESIGN.md), que manda si las dos no coinciden.

## Cómo tiene que verse

Como la presidencia de un país que se toma en serio una broma. Arriba, un grabado de noche, como los de un billete; debajo, papeles oficiales sobre un fondo claro. El humor está en lo que se dice, no en el dibujo.

## Nombre

- Entero, «República del Simcluster». En corto, «el Simcluster».
- «Simcluster» va junto y solo con la primera en mayúscula. Se dice «Simclaster».

## Bandera y escudo

La bandera viene de un diff de git, que es como se ve lo que cambia en un código: en rojo y con un menos, la línea que se quita; en verde y con un más, la que entra en su sitio.

- Dos franjas iguales, la roja arriba y la verde abajo, cada una con su signo, que es el de Buril. El escudo va encima, entre llaves. Mide 3 de ancho por 2 de alto.
- La bandera va siempre entera, sin sombra ni borde, y nunca al revés. No se cambia: es [un artículo de la Constitución](https://republicadelsimcluster.tech/constitucion#bandera), y el escudo, [otro](https://republicadelsimcluster.tech/constitucion#escudo).
- El escudo se puede poner solo, con sus llaves y de un color liso.
- Una bandera por pieza, y grande. Repetida o de relleno, no.

| Color de la tela | Hex |
| --- | --- |
| Rojo | `#cf2232` |
| Verde | `#1a8f5a` |

El escudo tiene cuatro piezas:

| Pieza | Qué es |
| --- | --- |
| Las llaves | Son las de programar: lo que va dentro es un solo bloque. Salen de Buril, la letra del país, y su punta marca en la bandera dónde acaba el rojo y empieza el verde. Están donde el escudo de España lleva las columnas de Hércules |
| La corona | Es mural, de ciudad: una muralla con almenas y su puerta, en vez de joyas. No es la de ningún rey |
| El campo | Recto por arriba y redondo por abajo, como se dibujan los escudos en España |
| La red | Es un cluster, el que da nombre al país: siete nodos enlazados, con uno en el centro |

Se bajan de [`bandera.svg`](public/bandera.svg) y [`escudo.svg`](public/plantillas/escudo.svg).

## Colores

Planos. Sin degradados, brillos ni transparencias.

| Color | Variable | Hex | Para qué |
| --- | --- | --- | --- |
| Noche | `--noche` | `#03160f` | Lo oscuro: la cabecera, la barra y el pie |
| Claro | `--claro` | `#fbf9f3` | El fondo de la web |
| Tinta | `--tinta` | `#17141f` | El texto |
| Verde | `--verde` | `#0b5a3c` | Las orlas, las barras y los iconos |
| Amarillo | `--amarillo` | `#ffc62e` | Lo que se pulsa y lo que es tuyo. Nada más |
| Rojo lacre | `--rojo` | `#b81c2c` | Lo que ya está cerrado |
| Papel | `--papel` | `#f7f4ea` | Los documentos |
| Papel claro | `--papel-claro` | `#fffefb` | Las hojas sueltas |
| Papel de voto | `--papel-voto` | `#eed3b3` | Las papeletas |
| Sepia | `--sepia` | `#2a1a10` | Lo impreso en un documento |
| Boli | `--boli` | `#1b2f6e` | Las firmas y los tampones |
| Lápiz | `--lapiz` | `#4b4a55` | Lo que aún puede cambiar |
| Piel | `--piel` | `#6d1220` | Las tapas de la Constitución y del pasaporte |
| Oro | `--oro` | `#e2bd63` | Lo que va grabado sobre la piel |

Sobre el verde y los oscuros se escribe en blanco; sobre el papel y el amarillo, en tinta. El rojo no va sobre el verde: no se distinguen.

## Buril, la letra

Es la de los titulares, y es nuestra. El buril es la herramienta con la que se graba la plancha de un billete, y la letra lleva por dentro la raya que dejaría.

| Corte | Cómo es | Para qué |
| --- | --- | --- |
| Versal | La raya, gorda en las mayúsculas y los números y fina en las minúsculas | El nombre de una página o de un cartel. Una vez y grande |
| Raya | Solo en las mayúsculas y en los números | Los demás titulares, a partir de 20 px |
| Lisa | Sin raya | Lo pequeño, los sellos y los tampones |
| Billete | La raya, igual en todas las letras | Carteles |
| Hilo | La raya, casi un pelo | Carteles |
| Doble | Dos rayas, una gorda y otra fina | Carteles |
| Perla | La raya, hecha de puntos | Un billete o un diploma |

- Hay cinco pesos: Fina (300), Normal (400), Media (500), Negrita (700) y Negra (900). La web va siempre en Negra.
- La cursiva cae 11 grados.
- Todo ocupa lo mismo de ancho: se cambia un corte, un peso o la cursiva por otro y nada se mueve.
- Por debajo de 20 px, Lisa: la raya se emborrona.
- No se estira, no se le pone borde ni sombra y no se escribe un párrafo con ella. El espacio entre letras es de −2 %.

### Cómo se ha hecho

1. **Empieza en otra letra.** [Special Gothic Expanded One](https://github.com/AlistairMcCready/Special-Gothic/), la que llevaba la web.
2. **Se tensan las curvas.** Los tiradores se estiran hacia la esquina, un 40 % por fuera y un 52 % en los huecos. Los anchos, las astas y los remates no se tocan.
3. **Se busca el centro.** El camino que queda a la misma distancia de las dos orillas del trazo.
4. **Se abre la raya.** Engorda por el camino y acaba en punta: en un asta, la de un obelisco; en una curva, poco a poco.
5. **Sale la familia.** Con los mismos puntos se dibujan la fina y las dos cursivas, y lo de en medio se calcula.

En [/marca](https://republicadelsimcluster.tech/marca) se ve paso a paso, con la letra que se elija. Lo calcula [`trazo.js`](src/componentes/marca/trazo.js) en el momento.

### Bajarla

[`buril.zip`](public/marca/buril.zip) trae los siete cortes como letras variables y, para los programas que no las admiten, la negra suelta. Es libre: lleva la [SIL Open Font License](src/lib/comun/letras/OFL.txt), como la letra de la que sale. Se puede usar en lo que sea, también para vender algo hecho con ella. Lo que no se puede es vender la letra sola o cambiarle la licencia.

## Las demás letras

| Letra | Para qué |
| --- | --- |
| Special Gothic | Todo lo que se lee y lo que se pulsa |
| Libre Caslon Text | Lo impreso en un documento |
| Manufacturing Consent | «Nosotros, la gente» y los artículos de la Constitución |
| Nothing You Could Do | Lo que aún puede cambiar, a lápiz |
| Chivo Mono | Las líneas que lee la máquina |
| Pinyon Script, Mrs Saint Delafield y Herr Von Muellerhoff | Las firmas |

Están todas en Google Fonts.

## Papeles

- Si algo existe en papel, se dibuja como ese papel: una papeleta, un pliego de firmas, un sello de correos.
- La tinta dice cómo está algo. Lo decidido va impreso; lo que está por hablar, a lápiz; lo que firma alguien, a boli; lo que se cierra lleva lacre, y lo que está en trámite, un tampón.
- Las esquinas van redondeadas: mucho las de una tarjeta y poco las de un documento.

## Textos

- Cortos y como los diría una persona. La broma se cuenta en serio y no se explica.
- Un botón dice lo que hace: «Votar la moneda», no «Enviar».
- Los cargos no suponen el género de nadie: «Director/a General».
- Quien hace el país se llama «fundador», no «padre».
- No tiene que ver con el Gobierno de España, y si puede confundirse, se dice.

## Si se lo das a un agente

```
Diseña para la República del Simcluster, un país ficticio de la gente de tech e IA de España.
Tiene que parecer la papelería oficial de una presidencia: una cabecera oscura #03160f con un grabado a líneas y, debajo, papeles sobre un fondo #fbf9f3, con el texto en #17141f. El verde #0b5a3c, para orlas, barras e iconos.
Amarillo #ffc62e solo en lo que se pulsa. Rojo #b81c2c solo en el lacre. Colores planos, sin degradados, brillos, iconos de relleno ni letreros en mayúsculas encima de los títulos.
Titulares en Buril (https://republicadelsimcluster.tech/marca/buril.zip): Versal para el título grande, Raya para los demás y Lisa por debajo de 20 px. El texto, en Special Gothic.
La bandera es https://republicadelsimcluster.tech/bandera.svg: una vez, grande y sin cambiarla.
Escribe corto y en serio. La broma está en lo que se dice y no se explica.
```
