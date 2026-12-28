import css from './pegado.module.css'

// Con qué se sujeta un papel a otro. Van dentro de lo que se pega, que tiene que estar posicionado
export const Clip = ({ className = '' }) => <svg className={`${css.clip} ${className}`} viewBox="0 0 34 100" aria-hidden="true"><path d="M26 28V80a10.5 10.5 0 0 1-21 0V18a8 8 0 0 1 16 0V74a4.5 4.5 0 0 1-9 0V28" /><path d="M26 28V80a10.5 10.5 0 0 1-21 0V18a8 8 0 0 1 16 0V74a4.5 4.5 0 0 1-9 0V28" /></svg>
export const Celo = () => <><i className={css.celo} /><i className={css.celo} /></>
export const Grapa = ({ className = '' }) => <i className={`${css.grapa} ${className}`} />
export const Cantoneras = () => <>{[0, 1, 2, 3].map(i => <i key={i} className={css.cantonera} />)}</>
