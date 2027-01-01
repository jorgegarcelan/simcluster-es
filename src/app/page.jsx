import { Portada } from '../componentes/portada/Portada.jsx'
import { cabeza } from '../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/',
  titulo: 'República del Simcluster',
  dice: 'Un país ficticio que hacemos en X la gente de tech e IA de España. Aquí todo el mundo tiene un cargo, y el tuyo sale de tus tuits.',
})

export default function Inicio() { return <Portada /> }
