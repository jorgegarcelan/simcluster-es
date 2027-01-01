import { useMemo } from 'react'
import { Escudo } from '../diseno/Escudo.jsx'
import { Piel } from '../diseno/Piel.jsx'
import { chapa, medio, reparte } from '../embajadas/chapa.js'
import placa from '../embajadas/placa.module.css'
import css from './despacho.module.css'

// La placa de la puerta del despacho, como la de una embajada pero en verde. nombre: el cargo. lapiz: de quien todavía no lo tiene
export function Puerta({ nombre, pie, lapiz }) {
  const { l, cuerpo } = reparte(nombre), tapa = useMemo(() => ({ ...chapa(nombre), base: '--verde-oscuro' }), [nombre])
  return (
    <div className={`${placa.placa} ${lapiz ? placa.falta : ''} ${css.puerta}`}>
      <div className={placa.chapa}>
        <Escudo hueco="var(--fondo)" />
        <h2><span>Despacho</span> <b style={{ '--cuerpo': `${cuerpo}cqw`, '--medio': `${medio(l)}cqw` }}>{l.map((x, i) => <span key={x}>{i > 0 && ' '}{x}</span>)}</b></h2>
        {!lapiz && <Piel key={nombre} tapa={tapa} cerrada className={placa.metal} />}
        <p>{pie}</p>
      </div>
    </div>
  )
}
