import { Documento } from '../diseno/Documento.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Sello } from '../diseno/Sello.jsx'
import { Titular } from '../diseno/Titular.jsx'
import { Familia, Pesos } from './Familia.jsx'
import { Proceso } from './Proceso.jsx'
import { Tela, Tintas } from './Tintas.jsx'
import css from './marca.module.css'

const PARTES = [['bandera', 'La bandera'], ['letra', 'La letra'], ['construccion', 'Cómo se ha hecho'], ['colores', 'Los colores'], ['papeles', 'Los papeles'], ['textos', 'Los textos']]
const OTRAS = [
  ['deTexto', 'Special Gothic', 'Todo lo que se lee y lo que se pulsa.', 'Entras con X y dices en qué provincia vives.'],
  ['libro', 'Libre Caslon Text', 'Lo impreso en un documento.', 'Toda persona tiene derecho a una pestaña más.'],
  ['gotica', 'Manufacturing Consent', '«Nosotros, la gente» y los artículos.', 'Nosotros, la gente'],
  ['lapiz', 'Nothing You Could Do', 'Lo que aún puede cambiar, a lápiz.', 'Esto está por decidir'],
  ['maquina', 'Chivo Mono', 'Las líneas que lee la máquina.', 'IDSCES<MARCA<<<<'],
]
const DICE = [
  ['Votar la moneda', 'Enviar', 'Un botón dice lo que hace.'],
  ['No se han podido cargar las ideas. Probar otra vez', 'Error inesperado', 'Si algo falla, se dice qué y qué se puede hacer.'],
  ['Tiene bandera, 52 provincias rebautizadas y ningún Gobierno', '¡El país más loco de X!', 'La broma se cuenta en serio y no se explica.'],
]
const Bajar = ({ a, children }) => <a className="boton hueco" href={a} download>{children}</a>

// Con qué está hecho el país, para quien quiera hacer algo con ello. Las normas de quien toca el código están en DESIGN.md, y el resumen de esta página, en BRAND.md
export function Marca() {
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Marca</Titular>
      <div className={css.arriba}>
        <p className={css.entrada}>Con qué está hecho el país: una bandera, una letra, unos colores y unos papeles. Está para quien quiera hacer un cartel, una imagen o una página. La bandera, el escudo y la letra se bajan de aquí.</p>
        <nav aria-label="En esta página"><ul>{PARTES.map(([id, nombre]) => <li key={id}><a href={`#${id}`}>{nombre}</a></li>)}</ul></nav>
      </div>

      <section id="bandera" className={css.bandera}>
        <div className={`hoja ${css.plano}`}>
          <svg viewBox="-10 -9.5 74 53.5" role="img" aria-label="La bandera, con sus medidas: tres de ancho por dos de alto, y las dos franjas iguales">
            <image href="/bandera.svg" width="60" height="40" />
            <path d="M0-2V-7M60-2V-7M0-4.5H60M-2 0H-7M-2 40H-7M-4.5 0V40" />
            <text x="30" y="-5.4">3</text><text x="-7.2" y="20.9">2</text>
          </svg>
        </div>
        <div>
          <h2>La bandera</h2>
          <p>Dos franjas iguales y un escudo entre llaves. La roja lleva un menos, y quita. La verde lleva un más, y añade. No se cambia: lo dice la Constitución.</p>
          <Tela />
          <p>El escudo se puede poner solo, de un color liso. La bandera va siempre entera, sin sombras ni bordes, y nunca al revés.</p>
          <div className={css.bajar}><Bajar a="/bandera.svg">Bajar la bandera</Bajar><Bajar a="/plantillas/escudo.svg">Bajar el escudo</Bajar></div>
        </div>
      </section>

      <section id="letra" className={css.letra}>
        <h2 className={css.buril}>Buril</h2>
        <div className={css.cuenta}>
          <p>Es la letra de los titulares, y es nuestra. Se llama como la herramienta que graba la plancha de un billete, porque lleva por dentro la raya que dejaría. Tiene siete cortes, cinco pesos y cursiva, y ocupa lo mismo en todos.</p>
          <div className={css.bajar}><a className="boton" href="/marca/buril.zip" download>Bajar Buril</a><p>Es libre, con la SIL Open Font License. Sale de Special Gothic Expanded One.</p></div>
        </div>
        <Familia />
        <div className={css.doble}>
          <div className={`hoja ${css.hoja}`}><h3>Los pesos y la cursiva</h3><Pesos /></div>
          <div className={`hoja ${css.hoja}`}>
            <h3>Dónde va cada una</h3>
            <ul className={css.uso}>
              <li><p className={css.versal}>Embajadas</p><p>Versal, en el nombre de la página. Una vez y grande.</p></li>
              <li><p className={css.raya}>Se abre el concurso de la moneda</p><p>Raya, en los demás titulares, a partir de 20 px.</p></li>
              <li><p className={css.lisa}>Boletín número 12</p><p>Lisa, en lo pequeño. Por debajo de 20 px, la raya se emborrona.</p></li>
            </ul>
          </div>
        </div>
        <div className={`hoja ${css.hoja} ${css.entera}`}><h3>El abecedario</h3><div className={css.abecedario}><p>ABCDEFGHIJKLMNÑOPQRSTUVWXYZ</p><p>abcdefghijklmnñopqrstuvwxyz</p><p>0123456789 áéíóúü ¿? ¡! «» &amp; @ €</p></div></div>
      </section>

      <section id="construccion" className={css.construccion}>
        <h2>Cómo se ha hecho</h2>
        <Proceso />
      </section>

      <section id="colores" className={css.colores}>
        <h2>Los colores</h2>
        <p>Van planos, sin degradados ni brillos. Pulsa uno para copiarlo.</p>
        <Tintas />
      </section>

      <section id="papeles" className={css.papeles}>
        <h2>Los papeles</h2>
        <p>La página es una mesa verde y encima hay papeles. Cómo está escrito algo dice cómo está de decidido.</p>
        <Documento className={css.documento}>
          <ul className={css.otras}>{OTRAS.map(([id, nombre, para, dice]) => <li key={id}><p className={css[id]}>{dice}</p><p><b>{nombre}</b> {para}</p></li>)}</ul>
        </Documento>
        <ul className={css.piezas}>
          <li><div><Lacre className={css.lacre} /></div><h3>Lacre</h3><p>En lo que ya está cerrado.</p></li>
          <li><div className={`hoja ${css.papelito}`}><p className="tampon">Aplazado</p></div><h3>Tampón</h3><p>En lo que está en trámite.</p></li>
          <li><div className={`hoja ${css.papelito}`}><p className={css.firma}><Firma a="ana" /></p></div><h3>Firma</h3><p>A boli. Sale de la arroba y siempre es igual.</p></li>
          <li><div className={css.sello}><Sello a="ana" n={1} /></div><h3>Sello</h3><p>Para quien ha hecho el país.</p></li>
          <li><div><Escudo hueco="var(--verde)" className={css.escudo} /></div><h3>Escudo</h3><p>El de la bandera, suelto y de un color.</p></li>
        </ul>
      </section>

      <section id="textos" className={css.textos}>
        <h2>Los textos</h2>
        <div className={`hoja ${css.hoja}`}>
          <table><thead><tr><th scope="col">Así</th><th scope="col">Así no</th><th scope="col">Por qué</th></tr></thead>
            <tbody>{DICE.map(([si, no, porque]) => <tr key={si}><td>{si}</td><td><s>{no}</s></td><td>{porque}</td></tr>)}</tbody></table>
        </div>
        <p className={css.mas}>El nombre entero es República del Simcluster y, en corto, el Simcluster. Todo esto está también en <a href="https://github.com/jorgegarcelan/simcluster-es/blob/main/BRAND.md">BRAND.md</a>, para dárselo a un agente. Si vas a tocar la web, mira <a href="https://github.com/jorgegarcelan/simcluster-es/blob/main/DESIGN.md">DESIGN.md</a>.</p>
      </section>
    </main>
  )
}
