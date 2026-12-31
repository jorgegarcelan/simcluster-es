# Diseño

Versión 1.7 · 31-12-2026

Tiene que parecer la web de una presidencia que se toma en serio una broma: bandera, mapa, sellos y papeles oficiales. El humor está en los textos, no en el dibujo.

Si vas a tocar algo que se ve, usa las variables y las piezas de esta guía antes de inventar otras. Una prueba comprueba que la guía y el código dicen lo mismo. Para hacer algo fuera de la web, como un cartel, la guía es [BRAND.md](BRAND.md).

| Qué | Dónde está |
| --- | --- |
| Colores, letras, tamaños, separaciones, sombras y movimiento | [`src/componentes/diseno/variables.css`](src/componentes/diseno/variables.css) |
| Botones, campos, enlaces y fondos | [`src/componentes/diseno/base.css`](src/componentes/diseno/base.css) |
| Las piezas: documento, titular, opciones, firma, lacre, sello, bandera | [`src/componentes/diseno`](src/componentes/diseno) |
| Lo que solo usa una página | Su CSS Module, en la carpeta de esa página de [`src/componentes`](src/componentes) |
| Las esquinas de la orla, la roseta y los hitos | [`scripts/orla.mjs`](scripts/orla.mjs), que los dibuja con `npm run orla` |

## 1. Principios

1. **Papeles sobre una mesa.** La página es una mesa verde y encima hay papeles: una Constitución, una papeleta, un pliego de firmas. Si lo que añades existe en papel, dibújalo como ese papel.
2. **La tinta dice cómo está algo.** Lo decidido va impreso. Lo que va ganando o está por hablar, a lápiz. Lo que firma una persona, a boli. Lo que se cierra lleva lacre.
3. **El amarillo es para lo que se pulsa y para lo que es tuyo.** Nada más va en amarillo.
4. **El dibujo va en serio.** Colores planos. Sin degradados, brillos, personajes, iconos de relleno ni letreros en mayúsculas encima de los títulos.
5. **El papel se corta recto y lo que se pulsa va redondeado.** Un botón, un campo o una pestaña llevan las esquinas redondas. Una hoja, no. También las lleva lo que las tiene de verdad: el DNIA, el pasaporte o las tapas de un libro. Hay ocho sitios que no son papeles sobre una mesa, sino una herramienta: `/administracion`, `/panel`, `/provincias`, `/gente`, `/boletin`, `/concursos`, `/ideas` y `/citaciones`. Ahí lo que se usa va en tarjetas redondeadas y sin sombra, y las que llevan icono, siempre de línea, al lado del título. Si además hay un papel, como la papeleta, la citación o un número del Boletín, sigue siendo recto y es el único de la página. En las demás páginas el papel sigue recto y no hay más iconos que los de la barra.
6. **Cada función deja rastro.** Lo que alguien hace cambia algo que se ve: su pasaporte, el mapa, la Constitución o la portada.

## 2. Variables

En un CSS Module no se escribe ningún color ni ninguna letra: se usa su variable. Los tamaños de texto y las separaciones, también.

```css
/* mal */ .aviso{padding:22px;background:#faf7ec;font-size:19px}
/* bien */ .aviso{padding:var(--sep-2);background:var(--fondo);font-size:var(--t-lectura)}
```

### 2.1 Color

| Variable | Valor | Para qué | Contraste |
| --- | --- | --- | --- |
| `--papel` | `#f1ecd9` | El fondo de la portada y de los documentos | |
| `--papel-claro` | `#faf7ec` | Las hojas sueltas: formularios, ideas, listas abiertas, sellos y lo que va pegado en la Constitución | |
| `--papel-voto` | `#eed3b3` | La papeleta de un concurso, como la del Senado, los artículos que se están votando y la tarjeta del concurso en el panel y en la administración | |
| `--blanco` | `#fff` | El texto sobre verde y el fondo de los campos | 8,3:1 sobre `--verde` |
| `--tinta` | `#17141f` | El texto sobre papel y sobre amarillo | 15,3:1 sobre `--papel`, 12,6:1 sobre `--papel-voto`, 11,6:1 sobre `--amarillo` |
| `--tinta-suave` | `#57505f` | El ejemplo que se ve en un campo vacío y, en el panel, la cifra de antes | 7,7:1 sobre `--blanco` |
| `--sepia` | `#2a1a10` | El texto de los documentos | 14,2:1 sobre `--papel` |
| `--verde` | `#0b5a3c` | La mesa, el mar y la orla | 7,0:1 sobre `--papel` |
| `--verde-oscuro` | `#07402b` | El pie, la barra de abajo del móvil, las vitrinas, las provincias donde no vive nadie y la bandera donde le da la sombra | 11,8:1 con `--blanco` |
| `--verde-bandera` | `#138052` | La franja verde de la bandera grabada. Mezclado con `--papel`, las provincias con gente | |
| `--rojo` | `#b81c2c` | El lacre y las rosetas | 5,5:1 sobre `--papel`, 6,5:1 con `--blanco` |
| `--rojo-oscuro` | `#8c0f1e` | Los bordes de lo rojo, la placa de una embajada, algunos visados y la bandera donde le da la sombra | 9,5:1 con `--blanco` |
| `--rojo-bandera` | `#c81f30` | La franja roja de la bandera grabada | |
| `--piel` | `#6d1220` | Las tapas de piel de la Constitución y del pasaporte, y el lomo y las pestañas de la primera | |
| `--oro` | `#e2bd63` | Lo que va dorado sobre esa piel, el canto de las hojas y las anillas. No es el amarillo: no dice que algo se pulse | 6,7:1 sobre `--piel` |
| `--amarillo` | `#ffc62e` | Lo que se pulsa y lo que es tuyo | |
| `--amarillo-claro` | `#ffd45f` | Lo mismo, al pasar por encima | |
| `--lapiz` | `#4b4a55` | Lo escrito a lápiz | 7,4:1 sobre `--papel` |
| `--boli` | `#1b2f6e` | Las firmas, la equis de la papeleta, los sellos de entrada del pasaporte, los tampones y el motivo de una citación | 10,6:1 sobre `--papel`, 8,7:1 sobre `--papel-voto`, 8,0:1 sobre `--amarillo` |
| `--velo` | `#02190f99` | La sombra que hace la ficha de una provincia al subir sobre el mapa, en el móvil | |

Tres cambian solas según dónde estés, así que son las que más se usan: `--fondo`, `--texto` y `--linea`, que es el color del texto al 28 % y sirve para separar.

- Todo lo que es texto pasa de 4,5:1, y las cifras muy grandes, de 3:1. El rojo no va sobre el verde: no se distinguen.
- El color nunca es la única señal. Tu voto lleva equis y pone «Tu voto»; un concurso cerrado lleva lacre y pone «Ha ganado», y uno aplazado lleva tampón y dice cuándo vuelve.
- No hay modo oscuro.

### 2.2 Letras

| Variable | Letra | Para qué |
| --- | --- | --- |
| `--letra-versal` | Buril Versal | El nombre de la página, vaya en `Titular` o con su frase a la derecha. En las imágenes que enseña X, la cifra grande. Nada más |
| `--letra-titular` | Buril Raya | Los demás titulares y las cifras, desde `--t-titulo-2`. Ya la llevan `h1` y `h2` |
| `--letra-lisa` | Buril Lisa | Lo mismo, de `--t-titulo-3` para abajo, y los sellos y tampones: ahí la raya se emborrona |
| `--letra-texto` | Special Gothic | Todo lo que no diga otra cosa |
| `--letra-libro` | Libre Caslon Text | Lo impreso en un documento, y el texto que propone la gente |
| `--letra-gotica` | Manufacturing Consent | «Nosotros, la gente» y los artículos. Nada más |
| `--letra-lapiz` | Nothing You Could Do | Lo que aún puede cambiar y, a boli, el motivo de una citación |
| `--letra-maquina` | Chivo Mono | Las dos líneas de máquina del pie y del DNIA |
| `--letra-firma-1` | Pinyon Script | Las firmas. Cada arroba tiene la suya, y de elegirla se encarga `Firma` |
| `--letra-firma-2` | Mrs Saint Delafield | Las firmas |
| `--letra-firma-3` | Herr Von Muellerhoff | Las firmas |

Las tres primeras son Buril, y es nuestra: Special Gothic Expanded One con las curvas más cuadradas. Lisa va sin nada más. Raya lleva una línea grabada en las mayúsculas y en los números, y Versal, en todas las letras: gorda en esas y fina en las minúsculas. La línea va por el centro del trazo, sigue la curva y acaba en punta, como la que abre un buril en la plancha de un billete. Las tres miden lo mismo, así que se cambia una por otra sin mover nada, y `mide` vale para todas. En la web van siempre en su peso más gordo. Los demás pesos, la cursiva y los otros cuatro cortes están en `/marca` y no se usan en el resto.

Se cargan en [`letras.js`](src/componentes/diseno/letras.js). No juntes `font:` y `font-stretch:` en la misma regla: al compilar se unen y el navegador descarta el resultado.

### 2.3 Tamaños de texto

| Variable | Valor | A 375 px | A 1440 px | Para qué |
| --- | --- | --- | --- | --- |
| `--t-nota` | `13px` | 13 | 13 | La letra pequeña. Es lo mínimo |
| `--t-texto` | `15px` | 15 | 15 | Botones, campos y datos |
| `--t-lectura` | `16px` | 16 | 16 | Los párrafos |
| `--t-entrada` | `clamp(17px,1.25vw,19px)` | 17 | 18 | La entradilla de una página |
| `--t-titulo-3` | `clamp(18px,1.4vw,21px)` | 18 | 20 | Los apartados |
| `--t-titulo-2` | `clamp(21px,1.8vw,28px)` | 21 | 26 | El título de un papel y las cifras |
| `--t-titulo-1` | `clamp(26px,2.5vw,38px)` | 26 | 36 | Las secciones |
| `--t-firma` | `clamp(22px,1.7vw,25px)` | 22 | 24 | Las firmas |

El título de la página va en `--t-titulo-1`, con su frase a la derecha, o en un `Titular`, que lleva el mismo tamaño y se encoge si no cabe. Lo que llena su caja, como las letras de un sello, se mide en `cqw`. En px solo va el texto de un SVG.

### 2.4 Separaciones y medidas

| Variable | Valor | A 375 px | A 1440 px | Para qué |
| --- | --- | --- | --- | --- |
| `--sep-1` | `clamp(12px,.9vw,14px)` | 12 | 13 | Entre cosas de una misma lista |
| `--sep-2` | `clamp(14px,1.2vw,18px)` | 14 | 17 | El margen de dentro de una hoja |
| `--sep-3` | `clamp(18px,1.7vw,26px)` | 18 | 24 | Entre columnas |
| `--sep-4` | `clamp(24px,2.3vw,36px)` | 24 | 33 | Entre bloques |
| `--sep-5` | `clamp(32px,3.4vw,52px)` | 32 | 49 | Entre secciones |
| `--margen` | `clamp(4px,1.2vw,20px)` | 5 | 17 | El de dentro de un documento. Ya lo pone `Documento` |

| Variable | Valor | Para qué |
| --- | --- | --- |
| `--tope` | `1120px` | Lo más ancho que llega a ser el contenido de una página |
| `--tope-papel` | `880px` | Lo mismo, si la página es de un solo papel: el pasaporte, una embajada o una citación |
| `--lado` | `max(clamp(16px,2.8vw,44px),calc((100vw - var(--tope))/2))` | Los lados de la página. El contenido no pasa de `--tope`, para que en una pantalla grande no crezca todo |
| `--renglon` | `36em` | El ancho máximo de un párrafo |
| `--toque` | `36px` | El alto mínimo de lo que se pulsa con el ratón. En el móvil y donde se toca con el dedo vale 44 px, y no se baja de ahí |
| `--boton` | `36px` | El alto de un botón y de un campo. Con el dedo, 44 px |
| `--trazo` | `1.5px` | Los bordes que se tienen que ver |
| `--radio` | `10px` | Las esquinas de un campo y de una lista abierta |
| `--radio-boton` | `18px` | Las de un botón y las de una opción: la mitad de su alto, así que con el dedo son 22 px |
| `--radio-tarjeta` | `14px` | Las de una tarjeta de las herramientas: `/administracion`, `/panel`, `/provincias`, `/gente`, `/boletin`, `/concursos`, `/ideas` y `/citaciones`. En las demás páginas no se usa |
| `--abajo` | `0px` | Lo que ocupan, con su aire, las secciones de la barra, que en el móvil flotan abajo: ahí vale 64 px. Lo que se pegue al borde de abajo de la pantalla llega hasta el borde y deja ese sitio libre por dentro, para que no lo tapen y no asome nada alrededor |
| `--orla` | `round(clamp(30px,3.8vw,56px),1px)` | El ancho de la orla de un documento |
| `--orla-fina` | `round(clamp(24px,2.5vw,36px),1px)` | El de una orla cuando hay varias juntas |

- Dentro de una pieza, los huecos pequeños van en múltiplos de 4 px.
- Lo que se pulsa va redondeado, y el papel, recto. Lo que va dentro de una lista abierta lleva `calc(var(--radio) - 4px)`, para que su curva vaya a la par de la de fuera.
- Se diseña primero a 375 px. Por debajo de 860 px todo va en una columna, y las secciones de la barra bajan al pie de la pantalla.

### 2.5 Sombras y movimiento

| Variable | Para qué |
| --- | --- |
| `--sombra-hoja` | Una hoja sobre la mesa |
| `--sombra-documento` | Un documento, que pesa más |
| `--sombra-objeto` | Lo que se podría coger: el DNIA y los sellos. Va en `filter` |
| `--sombra-lacre` | El lacre. Va en `filter` |
| `--tiempo-pluma` | Lo que se tarda en escribir una firma |
| `--curva-pluma` | Lo que se escribe o se entinta |
| `--curva-golpe` | Lo que cae: un sello, el lacre |
| `--curva-vuelta` | Lo que se da la vuelta o se posa: una moneda, una tapa, la hoja de una provincia en el móvil, el mapa al acercarse |

- Solo se mueve lo que se movería: la bandera ondea, una firma se escribe, un sello cae, una hoja se pasa. Una sección no entra flotando. El fondo es lo único que responde sin ser nada de eso, y tan poco que no se lleva la vista de lo que se lee.
- Con menos movimiento o sin JavaScript, todo está ya en su sitio. Lo consigue `@media (scripting:enabled) and (prefers-reduced-motion:no-preference)`: dentro va el estado de antes de moverse, y nunca fuera.

## 3. Piezas

| Pieza | Cómo se usa | Reglas |
| --- | --- | --- |
| **Mesa** | `class="mesa"` | El fondo verde, con los dos signos de la bandera muy tenues y zonas vacías entre medias: los dibuja `npm run orla` en [`signos.svg`](src/componentes/diseno/signos.svg). En la portada van también sobre el papel, en `--verde`. Responde: cerca del cursor los menos se vuelven más, y al pulsar, o de vez en cuando, pasa una onda, que hace [`Signos.jsx`](src/componentes/diseno/Signos.jsx). Lo que hay dentro va en blanco |
| **Icono** | `<Icono de="gente" />` | Solo en las herramientas, `/administracion`, `/panel`, `/provincias`, `/gente`, `/boletin`, `/concursos`, `/ideas` y `/citaciones`, y en las secciones de la barra. Una caja de 24, trazo de 2 px y el color del texto. Va siempre con su nombre escrito al lado, menos el de contar algo en X, que lleva `aria-label`. Los dibujos están todos en [`Icono.jsx`](src/componentes/diseno/Icono.jsx) |
| **Hoja** | `class="hoja"` | Un papel suelto encima de la mesa, sin orla: un formulario, una idea |
| **Documento** | `<Documento>` | Un papel oficial, con orla, roseta y margen. Para lo que tiene peso de ley. Si van varios juntos, `--orla:var(--orla-fina)` |
| **Titular** | `<Titular>Hoja de ruta</Titular>` | El `h1`, sobre verde. Solo admite texto. En el móvil, si es largo, se parte solo en dos líneas |
| **Botón** | `class="boton"` | Lo principal de cada bloque. Dice lo que hace: «Votar la moneda», no «Enviar» |
| **Botón hueco** | `class="boton hueco"` | Lo que acompaña al principal, o lo que se repite en una lista |
| **Enlace** | `<a>` o `class="enlace"` | Siempre subrayado. La clase es para un `button` que hace algo menor, como «Retirar» |
| **Campo** | `label` y `input`, `select` o `textarea` | Ya salen con su estilo. La etiqueta se ve siempre; el ejemplo de dentro no la sustituye |
| **Desplegable** | `label` y `select`, con `optgroup` si van por grupos | Para elegir entre muchas, como la provincia. También la lista abierta lleva el diseño de la web, salvo en Firefox, donde sale la del sistema |
| **Opciones a la vista** | `<Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />` | Para elegir una entre pocas, hasta ocho. Con `rotulo`, el nombre también se ve. Con `lista` van una debajo de otra, la elegida en `--verde`, y caben hasta doce: es para las que son largas o llevan al lado cuántas hay, que va de tercero en cada opción |
| **Guía** | `label` y `<input type="range">` | Para lo que se ajusta a ojo, con el resultado al lado |
| **Avisos** | `<Avisos l={useAvisosAqui()} />` | Notas amarillas pegadas en la página. Solo para lo que ha cambiado o te toca hacer, y sale de datos: nunca un «Nuevo» puesto a mano. Al verlos dejan de contar en la barra |
| **Letra de un documento** | `class="libro"`, `class="gotica"`, `class="lapiz"` | Según lo que dice [§1](#1-principios) de la tinta |
| **Firma** | `<Firma a="ana" />` | A boli. Sale de la arroba, así que siempre es igual, y encoge si no cabe. Con `tuya`, subrayada en amarillo. Necesita cerca un `container-type:inline-size` |
| **Lacre** | `<Lacre className={css.lacre} />` | Solo en lo que ya está cerrado. El ancho se lo da la página |
| **Tampón** | `<p className="tampon">Aplazado</p>` | Una o dos palabras, con la tinta de los sellos, sobre un documento que está en trámite: una citación o un concurso aplazado. Uno por papel. Dónde cae lo dice la página, sin tapar nada que se pulse o se lea |
| **Sello** | `<Sello a="ana" n={1} />` | Un sello de correos con el retrato grabado. Para quien ha hecho el país, no para decorar. Pequeño, de unos 120 px: al lado va lo que ha hecho |
| **Placa** | `<Placa e="CH" n={3} t={cuándo} />`, en `src/componentes/embajadas` | La de una embajada: de `--rojo-oscuro`, con el nombre del país todo lo grande que quepa. Sin `n`, aún no está abierta |
| **Piel** | `<Piel tapa={TAPA} cerrada className={css.cuero} />` | Una tapa de piel con lo que va en oro hundido encima, y la luz detrás del ratón. Solo para lo que está encuadernado de verdad: la Constitución y el pasaporte. `TAPA` dice qué se dora, como en [`tapa.js`](src/componentes/perfil/tapa.js). Debajo va lo mismo en plano, por si no se puede pintar |
| **Escudo** | `<Escudo hueco="var(--papel)" />` | El de la bandera, suelto y del color del texto. `hueco` es el color de las líneas de dentro |
| **Dinero** | `<Dinero x={dinero(concursos)} />` | El que va ganando: la primera imagen de su candidatura o, si no lleva, una moneda de muestra con su nombre grabado |
| **Moneda y billete** | `<Moneda d={d} nombre={nombre} />` y `<Billete d={d} nombre={nombre} de={persona} />` | Los que se dibujan en el taller. `MonedaEntera` y `BilleteEntero` tienen las dos caras y se les da la vuelta. Con `lapiz`, calcada, mientras no es de verdad |
| **Imágenes de una candidatura** | `<Galeria x={candidatura} />` | Una fila que se pasa de lado y se abre en grande al pulsarla. Cada imagen se ve entera, sin recortar |
| **Clip, celo, grapa y cantoneras** | `<Clip />`, `<Celo />`, `<Grapa />` y `<Cantoneras />`, de `Pegado.jsx` | Con lo que se sujeta un papel a otro. Uno por papel |
| **Bandera** | `<Bandera caja={…} />` | Ondea y está grabada a línea. Una por página, y grande. En pequeño, `/bandera.svg` |
| **Mapa** | `<Tierra por={…} soyYo={…} />` y `<Rotulos por={…} soyYo={…} />`, de `Territorio.jsx` | Van dentro de un `<svg>`, de abajo arriba. `por` dice quién vive en cada provincia, y `soyYo`, cuál es la tuya |
| **Retrato** | `<Retrato de={persona} />` | La foto de carné. Quien no tiene foto lleva una figura grabada |
| **DNIA** | `<Dnia d={…} />` | Se dibuja en un lienzo. El ancho se lo da la página |
| **Un dibujo en un lienzo** | `useLienzo(pinta, cambia, letras)` | Lo pinta al acercarse a la pantalla y a la medida a la que se ve, para que no se emborrone. `letras` espera a que lleguen las tipografías que usa |
| **Girar con el ratón** | `<div {...inclina}><div>…</div></div>` | Para lo que se podría coger. En el móvil y con menos movimiento, quieto |
| **Escribir al llegar** | `useVisto()` y `class="pluma"` | Lo que lleva `pluma` se escribe cuando entra en la pantalla. Para firmas y para lo escrito a mano |
| **Que un texto quepa** | `style={{ '--mide': mide(texto) }}` | Lo que ocupa en la letra de los titulares. Con `font-size:min(var(--t-titulo-1),100cqw/var(--mide))`, encoge si no cabe en su caja |
| **Solo para lectores de pantalla** | `class="oculto"` | Cuando lo que se ve no basta para entenderlo |

Una página nueva suele ser esto. En `src/componentes/presupuestos/Presupuestos.jsx`:

```jsx
import { Documento } from '../diseno/Documento.jsx'
import { Titular } from '../diseno/Titular.jsx'
import css from './presupuestos.module.css'

export function Presupuestos() {
  return (
    <main className="mesa">
      <Titular>Presupuestos</Titular>
      <Documento className={css.documento}>
        <h2>Partida de cafés</h2>
        <p className="libro">Se aprueba sola cada lunes.</p>
        <a className="boton" href="/ideas">Proponer otra partida</a>
      </Documento>
    </main>
  )
}
```

En `src/componentes/presupuestos/presupuestos.module.css`:

```css
.documento{margin:var(--sep-3) var(--lado) var(--sep-5)}
.documento h2{font-size:var(--t-titulo-2);line-height:1}
.documento p{max-width:var(--renglon);margin:var(--sep-1) 0 var(--sep-2);font-size:var(--t-lectura);line-height:1.5}
```

Y en `src/app/presupuestos/page.jsx`, la dirección y lo que enseñan X y Google:

```jsx
import { Presupuestos } from '../../componentes/presupuestos/Presupuestos.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({ ruta: '/presupuestos', titulo: 'Presupuestos del Simcluster', dice: 'En qué se gasta el país.' })

export default function PaginaDePresupuestos() { return <Presupuestos /> }
```

La barra y el pie ya salen. La barra es un renglón y no tiene fondo propio: va encima de la mesa, o del papel en la portada. Primero, la bandera con el nombre; en el centro, las secciones, y al otro lado, tu carné. La sección en la que estás se despliega ahí mismo, en una cápsula de `--verde-oscuro` con sus páginas, y la abierta va en `--blanco`, que es la única. Al pasar el cursor, el fondo se aclara un poco y la letra no cambia. Por debajo de 1200 px no cabe todo, y las páginas bajan al renglón siguiente. En el móvil, las secciones flotan abajo, en su propia cápsula. Faltan dos cosas:

- Para que salga en la barra, se añade a su sección en `SECCIONES`, en [`Barra.jsx`](src/componentes/comun/Barra.jsx). Las secciones son cinco y no se añaden más: en el móvil van las cinco abajo. Las páginas de una sección tienen que caber en una fila a 375 px.
- La barra solo sabe quién eres si la página lo pregunta al abrirse, con `refresca()`, de [`sesion.js`](src/componentes/comun/sesion.js). Las que usan `useParticipa` ya lo hacen.

En un dibujo hecho en un lienzo no llega el CSS: el color se pide con `color('--verde')`, de [`color.js`](src/componentes/diseno/color.js).

## 4. Páginas

| Página | Qué papel es |
| --- | --- |
| `/` | Papel, con los signos del fondo en verde, y debajo, mesa. Manda la bandera, que los tapa: el nombre va por detrás y el DNIA, por delante. Si ya es de alguien, el DNIA va en grande y encima del escudo, para verlo sin bajar. Debajo, los artículos en concurso, el dinero que va ganando y el mapa |
| `/panel` | El estado del país, igual para todo el mundo: una herramienta encima de la mesa, con tarjetas de `--papel-claro` sin borde ni sombra. Arriba, en amarillo, lo tuyo: tu DNIA y tres cosas que puedes hacer, cada una con la cifra que mueve, antes y después. A quien está en la lista y no ha entrado con X, el sitio se lo lleva eso: qué gana, el único botón amarillo de esa parte y, debajo, en renglones, lo demás. Debajo, doce indicadores, que cuadran en seis, en cuatro, en tres y en dos columnas; el mapa, que se colorea por lo que se elija, con una provincia al lado; lo que se hace entre todos, con una cara o una casilla por cada cosa; lo último que ha pasado, y los puestos libres. Toda tarjeta acaba en algo que se puede hacer. Lo que tiene fecha lleva una línea, y lo que es parte de un total, una barra, en `--verde` y sin leyenda. Lo que no existe, como el Gobierno, sale vacante y a lápiz: no se inventa ninguna cifra |
| `/perfil` y `/u/…` | Un pasaporte de tapas de piel, abierto. En una página, el DNIA, el cargo y la firma; en la otra, sobre el escudo impreso en el papel, un visado por cada cosa que esa persona ha hecho, cada uno con su forma y con la tinta gastada de un sello de verdad. En el tuyo, lo que te falta va al pie, a lápiz, y lleva a donde se hace. Los botones van arriba, con el nombre: dentro del pasaporte no hay ninguno. Debajo, lo que has presentado y los trámites. Si no has entrado, está cerrado y se ve la tapa |
| `/constitucion` | Un archivador encuadernado en piel, como un código antiguo, con el título grabado en oro. Llega cerrado, y «Abrir» le da la vuelta a la tapa. Mientras está cerrado, al lado hay un papelito por artículo, que lo abre por su hoja: claro si ya vale, de papeleta si se está votando y a rayas si falta por escribir. Dentro, los títulos en las pestañas y una hoja por artículo, con algo pegado en la de al lado. Lo que se está votando va en papel de papeleta, con un hueco que se rellena a lápiz y, al cerrarse, a tinta. Las enmiendas van grapadas a su artículo, y la última hoja es un artículo en blanco, por si alguien lo propone. Al final se firma por provincias y por embajadas: con más gente hay más hojas. «Leerla seguida» la deja como un documento, que es también lo que sale al imprimirla |
| `/concursos` | Un cartel por concurso. Arriba, en una vitrina de `--verde-oscuro`, el diseño que va primero o, si no hay ninguno, lo que se va a cambiar. Debajo, de qué va, los tres primeros a lápiz y, en grande, cuántos días faltan. «Votar» y «Presentarse» son dos botones, con el de votar en amarillo, y cada uno lleva a su sitio. El que está aplazado va detrás de los que se votan, con el tampón. Luego, una tarjeta por cada concurso que pide la gente, por firmas; los que nadie ha pedido van sin rellenar y a rayas, como las provincias por estrenar. Al final, las reglas |
| `/concursos/…` | A la izquierda, de qué va, cuánto falta y tu candidatura. Al lado, el único papel: una papeleta con una casilla por candidatura y sus imágenes. Se vota marcando una equis. En el móvil la papeleta va antes que el formulario, que tiene su botón arriba. Si está aplazado no hay casillas, y tu equis se queda puesta. Quien no tiene un diseño hecho se lo dibuja en el taller. Debajo, en tarjetas, las bases: los pasos, las reglas, un ejemplo, las plantillas para bajar y el encargo para un agente de IA, que se copia con un botón y se ve entero |
| `/fundadores` | Un álbum de sellos: el primero, el de quien empezó el país, y los demás, por orden de llegada. Cada uno lleva el sello, pequeño, y al lado quién es, qué hizo y cuándo. Los huecos que quedan dicen cómo entrar |
| `/ideas` | A la izquierda, los temas, con cuántas ideas tiene cada uno; en el móvil, en una fila que se arrastra. Arriba, donde se propone, que es amarillo si falta entrar. Debajo, un pliego por idea, con un renglón de firmas y cuántas lleva. El tuyo va en amarillo. Las enmiendas también son ideas, y dicen a qué artículo van |
| `/citaciones` | A un lado, una tarjeta donde se escribe la arroba y se elige el motivo, con los diez a la vista; al otro, cómo va quedando el papel. En el móvil, el papel va antes. Sin arroba, el hueco va a lápiz |
| `/citaciones/…` | Un impreso del Registro Civil: la bandera, el nombre todo lo grande que quepa, el motivo a boli y el tampón de «Urgente», que pasa a «Compareció» cuando esa persona entra con X. Debajo, una hoja con qué hacer |
| `/hoja-de-ruta` | Una hoja con un hito por etapa, unidos por la trenza de la orla: lleno si ha llegado y hueco si falta. Las que están abiertas van arriba, impresas y con lo que está pasando. Las demás, debajo, en papel de borrador, con lo que está por decidir a lápiz y su casilla sin marcar |
| `/mapa` | El mapa liso, con las fotos de carné en su provincia. Al lado, el censo, que se cambia por la ficha de la provincia que se elige. La de Localhost, que está en el Atlántico, lleva a la gente por embajadas |
| `/provincias` | Una tarjeta por provincia, con su forma recortada del mapa, primero donde más gente vive. La tuya, en amarillo. Las que se han quedado vacías y las que están por estrenar van detrás, sin rellenar y a rayas |
| `/provincias/…` | Arriba, el nombre todo lo grande que quepa y la forma de la provincia; en amarillo, si es la tuya. También ahí, quién la estrenó y qué día, si se sabe. Debajo, en tarjetas, quién vive allí, con los sitios libres a rayas, el pique con la de al lado, la imagen que sale en X, su historia y lo que falta. Si no vive nadie, se busca a la primera persona |
| `/gente` | El cargo del día, con su foto en grande, y debajo una ficha por persona, primero quien acaba de llegar. La tuya, en amarillo. Se busca por arroba, cargo o provincia |
| `/boletin` | Un número del Boletín Oficial, como un diario oficial: un papel recto con la bandera y el título en la cabecera, el número y la fecha entre filetes, y los apartados con números romanos, a dos columnas y en `--letra-libro`. Lo tuyo va en amarillo. Al lado, en tarjetas, si sales en él y los demás números |
| `/embajadas` | Las placas de todas, por su número, y debajo de cada una, quién está al frente. Al final, un hueco a rayas para la siguiente |
| `/embajadas/…` | La placa de la puerta. Debajo, un documento con el embajador o la embajadora, que firma, y su historia, y al lado, una hoja con quién vive allí. Si no hay nadie, «Vacante», a lápiz. Si aún no está abierta, la placa es de papel y va a lápiz |
| `/que-es` | Un documento con el DNIA encima |
| `/marca` | Lo que hay encima de la mesa de quien dibuja: el plano de la bandera, con sus medidas; Buril, con sus cortes, para escribir con ellos; la hoja donde se dibuja, con las pautas, el buril y los cinco pasos de cómo se ha hecho; las fichas de color, que se copian al pulsarlas, y una muestra de cada papel. La letra que se dibuja es la inicial de tu arroba, si has entrado. La animación sale sola una vez, se puede parar y llevar a mano, y con menos movimiento está ya acabada |
| `/administracion` | Una herramienta encima de la mesa, como `/panel`. Ocupa todo el ancho de la pantalla, también en las grandes. El menú es una tarjeta de `--verde-oscuro` a la izquierda, con un icono por sección, y la actual va en `--blanco`, como abajo en el móvil. Al lado, tarjetas de `--papel-claro` sin borde ni sombra: una por idea y por candidatura, con quién la ha hecho arriba y lo que se puede hacer al pie, y en las demás, un renglón por persona o por cosa hecha. Lo que a alguien le falta va a lápiz. Los botones llevan el borde de 1 px y claro, porque hay uno por renglón, y lo que se elige entre pocas va en una sola pieza. La ficha de una persona lleva su DNIA encima de la mesa y, al lado, un renglón por dato, con su botón al final: lo que se rellena, lo que se pregunta antes de hacer algo y lo que ha pasado salen en ese mismo renglón. Las barras de la actividad van en `--verde`, sin leyenda: cada fila lleva su nombre y su total. El inicio empieza por lo que hay por hacer, en `--amarillo` mientras quede algo, y después van las cifras, cada una con su línea. Lo que ha llegado y no se ha mirado lleva su número en `--amarillo` en el menú, como los avisos en la barra de la web, y «Nueva» en su renglón. No lleva `Titular`, la barra ni el pie: es para trabajar. En el móvil, las cuatro secciones que más se usan van abajo, como las de la web, y «Más» abre el menú entero encima |
| La que no existe o se rompe | Solo la mesa: qué ha pasado, a todo el ancho, y un botón para seguir. Es `<Perdido titulo="…">`, de [`Perdido.jsx`](src/componentes/comun/Perdido.jsx) |

## 5. Bandera y mapa

- La bandera es fija: roja con un «−», verde con un «+» y el escudo entre llaves. Está en [`public/bandera.svg`](public/bandera.svg).
- El mapa va liso: el mar, de `--verde`, y encima las provincias, sin tramas, sombras ni nada apilado. Cuanta más gente vive en una, más claro es su verde. Donde no vive nadie es oscura, y la tuya es la amarilla.
- Las fotos van una al lado de otra, sin montarse. Si no caben todas, las que faltan van en un número.
- Los nombres de las provincias se ven siempre, también donde no vive nadie. En el ordenador, el mapa se acerca a la que se elige. En el móvil es más ancho que la pantalla y se arrastra.
- Un nombre nuevo tiene que caber en el mapa y dejar que se reconozca la provincia. Están en [`src/lib/comun/provincias.js`](src/lib/comun/provincias.js).
- El DNIA se dibuja en [`dnia.js`](src/lib/comun/dnia.js), y la tarjeta que sale en X, en [`tarjeta.js`](src/lib/servidor/tarjeta.js). Llevan sus propios colores porque también los dibuja el servidor.

## 6. Textos

- Cortos y como los diría una persona. No se explica el chiste.
- El título dice lo que hay en la página. No lleva antes un rótulo que lo anuncie.
- Los cargos no suponen el género de nadie: «Director/a General».
- Si algo falla, se dice qué ha pasado y qué se puede hacer: «No se han podido cargar las ideas. Probar otra vez».
- La Constitución habla como una de verdad: «Toda persona tiene el deber de conocerlo y el derecho a meterle palabras en inglés». La broma está en lo que manda, no en cómo lo dice, y no se guiña el ojo.
- Quien hace el país se llama «fundador», no «padre».

## 7. Accesibilidad

Antes de mandar un cambio que se ve:

- [ ] Está mirado a 375 y a 1440 px, y nada se sale por los lados. Tampoco con una arroba de 15 letras, que es lo más que deja X.
- [ ] El texto pasa de 4,5:1 sobre el fondo que lleve debajo, y las cifras muy grandes, de 3:1.
- [ ] Lo que se pulsa mide al menos 44 px de alto, salvo un enlace dentro de una frase, y se llega a ello con el teclado, con el foco a la vista.
- [ ] Un campo tiene su `label`. Un botón que no se explica solo, su `aria-label`.
- [ ] Lo que cambia sin recargar, como un error o un voto, va en un `role="status"`.
- [ ] Lo que se arrastra, como una hoja de la Constitución, se puede hacer también con un botón y con el teclado.
- [ ] Con menos movimiento se ve lo mismo, quieto.
- [ ] Está mirado sin entrar, dentro, vacío y con error.

## 8. Cómo añadir o cambiar algo

1. ¿Hay ya una variable o una pieza que sirva? Úsala, aunque no quede exactamente igual.
2. Si no la hay y se va a usar más de una vez, escríbela primero en esta guía, después en `variables.css` o en `src/componentes/diseno`, y úsala desde ahí.
3. Si es de una sola página, déjala en su CSS Module, hecha con las variables que hay.
4. Pasa `npm test`. [`diseno.test.mjs`](test/diseno.test.mjs) falla si hay un color o una letra fuera de `variables.css`, un tamaño de letra o un hueco puestos a ojo, o si esta guía y las variables no coinciden.
5. Si has cambiado un color, pasa `npm run orla` y corrige su contraste en [§2.1](#21-color): la prueba te dice cuánto da.
6. La PR lleva [capturas](CONTRIBUTING.md#capturas) del antes y el después.
