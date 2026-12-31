import Link from 'next/link'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Matasellos, Sello } from '../diseno/Sello.jsx'
import { Parte } from '../panel/piezas.jsx'
import { Abecedario } from './Abecedario.jsx'
import { Familia, Pesos } from './Familia.jsx'
import { Portico } from './Portico.jsx'
import { Proceso } from './Proceso.jsx'
import { Tela, Tintas } from './Tintas.jsx'
import css from './marca.module.css'

const PARTES = [['letra', 'La letra'], ['construccion', 'Cómo se ha hecho'], ['bandera', 'La bandera'], ['colores', 'Los colores'], ['papeles', 'Los papeles'], ['textos', 'Los textos']]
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
const REPO = 'https://github.com/jorgegarcelan/simcluster-es/blob/main'
const Bajar = ({ a, className = 'boton hueco', children }) => <a className={className} href={a} download>{children}</a>

// Con qué está hecho el país, para quien quiera hacer algo con ello. Las normas de quien toca el código están en DESIGN.md, y el resumen de esta página, en BRAND.md
export function Marca() {
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera titulo="Marca" dice="Con qué está hecho el país. La bandera, el escudo y la letra se bajan de aquí." fondo={<Portico />}>
        <nav className={css.indice} aria-label="En esta página"><ul>{PARTES.map(([id, nombre]) => <li key={id}><a href={`#${id}`}>{nombre}</a></li>)}</ul></nav>
      </Cabecera>

      <Parte id="letra" titulo="Buril" dice="La letra de los titulares, y es nuestra. Se llama como la herramienta que graba la plancha de un billete, y lleva por dentro la raya que dejaría." clase={css.letra}>
        <Familia />
        <Abecedario />
        <div className={css.lleva}>
          <h3>Llévate Buril</h3>
          <p>Siete cortes, cinco pesos y cursiva. Ocupa lo mismo en todos, así que se cambia uno por otro y nada se mueve.</p>
          <p>Es libre, con la SIL Open Font License. Sale de Special Gothic Expanded One.</p>
          <Bajar a="/marca/buril.zip" className="boton">Bajar Buril</Bajar>
        </div>
        <div className={css.pesan}><h3>Los pesos y la cursiva</h3><Pesos /></div>
        <div className={css.usos}>
          <h3>Dónde va cada una</h3>
          <ul>
            <li><p className={`noche ${css.versal}`}>Embajadas</p><p><b>Versal</b> El nombre de la página. Una vez y grande.</p></li>
            <li><p className={css.raya}>Se abre el concurso de la moneda</p><p><b>Raya</b> Los demás titulares, a partir de 20 px.</p></li>
            <li><p className={css.lisa}>Boletín número 12</p><p><b>Lisa</b> Lo pequeño. Por debajo de 20 px, la raya se emborrona.</p></li>
          </ul>
        </div>
      </Parte>

      <Parte id="construccion" titulo="Cómo se ha hecho" dice="De una letra que ya existía a la nuestra, en cinco pasos.">
        <Proceso />
      </Parte>

      <Parte id="bandera" titulo="La bandera" dice="No se cambia: lo dice la Constitución." clase={css.bandera}>
        <div className={css.plano}>
          <svg viewBox="-10 -9.5 74 53.5" role="img" aria-label="La bandera, con sus medidas: tres de ancho por dos de alto, y las dos franjas iguales">
            <image href="/bandera.svg" width="60" height="40" />
            <path d="M0-2V-7M60-2V-7M0-4.5H60M-2 0H-7M-2 40H-7M-4.5 0V40" />
            <text x="30" y="-5.4">3</text><text x="-7.2" y="20.9">2</text>
          </svg>
        </div>
        <div className={css.cuenta}>
          <p>Dos franjas iguales y un escudo entre llaves. La roja lleva un menos, y quita. La verde lleva un más, y añade.</p>
          <Tela />
          <p>Va siempre entera. El escudo se puede poner solo, de un color liso.</p>
          <div className={css.bajar}><Bajar a="/bandera.svg">Bajar la bandera</Bajar><Bajar a="/plantillas/escudo.svg">Bajar el escudo</Bajar></div>
        </div>
        <ul className={css.escudos}>
          <li className="noche"><Escudo /><p>En blanco, de noche</p></li>
          <li className={css.enRojo}><Escudo /><p>En rojo, sobre papel</p></li>
          <li className={css.enPiel}><Escudo /><p>En oro, sobre piel</p></li>
          <li className={css.mal}><img className={css.alReves} src="/bandera.svg" width="60" height="40" alt="" /><p>Al revés, no</p></li>
          <li className={css.mal}><img className={css.estirada} src="/bandera.svg" width="60" height="40" alt="" /><p>Estirada, no</p></li>
          <li className={css.mal}><img className={css.conSombra} src="/bandera.svg" width="60" height="40" alt="" /><p>Con borde o sombra, no</p></li>
        </ul>
      </Parte>

      <Parte id="colores" titulo="Los colores" dice="Planos, sin degradados ni brillos. Pulsa uno para copiarlo." clase={css.colores}>
        <Tintas />
      </Parte>

      <Parte id="papeles" titulo="Los papeles" dice="Cómo está escrito algo dice cómo está de decidido." clase={css.piezas}>
        <div className={css.pieza}><div><Lacre className={css.lacre} /></div><h3>Lacre</h3><p>En lo que ya está cerrado.</p></div>
        <div className={css.pieza}><div><p className="tampon">Aplazado</p></div><h3>Tampón</h3><p>En lo que está en trámite.</p></div>
        <div className={css.pieza}><div><p className={css.firma}><Firma a="ana" /></p></div><h3>Firma</h3><p>A boli. Sale de la arroba y siempre es igual.</p></div>
        <div className={css.pieza}><div className={css.sello}><Sello a="ana" n={1} /><Matasellos t="2026-12-20T12:00:00Z" a="ana" /></div><h3>Sello</h3><p>Para quien ha hecho el país. <Link href="/fundadores">Ver el álbum</Link></p></div>
      </Parte>
      <Documento className={css.documento}>
        <h3>Las demás letras</h3>
        <ul className={css.otras}>{OTRAS.map(([id, nombre, para, dice]) => <li key={id}><p className={css[id]}>{dice}</p><p><b>{nombre}</b> {para}</p></li>)}</ul>
      </Documento>

      <Parte id="textos" titulo="Los textos" dice="El nombre entero es República del Simcluster y, en corto, el Simcluster." clase={css.textos}>
        {DICE.map(([si, no, porque]) => <div key={si}><h3>{porque}</h3><p><b>Así</b> {si}</p><p><b>Así no</b> <s>{no}</s></p></div>)}
      </Parte>
      <p className={css.mas}>Todo esto está también en <a href={`${REPO}/BRAND.md`}>BRAND.md</a>, para dárselo a un agente. Si vas a tocar la web, mira <a href={`${REPO}/DESIGN.md`}>DESIGN.md</a>.</p>
    </main>
  )
}
