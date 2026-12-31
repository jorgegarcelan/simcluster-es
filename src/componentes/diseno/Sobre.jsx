import css from './sobre.module.css'

// El sobre de la República: la solapa rayada por dentro, la carta que asoma y, delante, quién lo manda y la ventanilla con a quién va. Se mide en em: quien lo pone le da el tamaño con font-size, y con --sale, de 0 a 1, cuánto asoma la carta
// de: quién lo manda. a y donde: las dos líneas de la ventanilla. sello: lo que lleva estampado. children: la carta. abierto: con la carta fuera del todo, para leerla; entonces ocupa el ancho que haya y lo de delante se queda en una tira
export function Sobre({ de = 'Registro Civil', a, donde, sello, abierto, children, className = '' }) {
  return (
    <div className={`${css.envio} ${abierto ? css.abierto : ''} ${className}`}>
      <i className={css.solapa} aria-hidden="true" />
      {children && <div className={css.carta}>{children}</div>}
      <div className={css.frente} aria-hidden="true">
        <p className={css.remite}><img src="/bandera.svg" width="60" height="40" alt="" /><span>República del Simcluster<br />{de}</span></p>
        <p className={css.ventanilla}><b>{a}</b><br />{donde}</p>
        {sello && <span className="tampon">{sello}</span>}
      </div>
    </div>
  )
}
