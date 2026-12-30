// Las citaciones, para quien lleva la web: cuántas y con qué motivo. Las cuentan citada y entra, en lista.js. A quién se cita no se sabe, porque no se guarda
import * as base from './base.js'
import { porDias } from './inicio.js'

// { dias, cifras: { citas, entran }, motivos: [{ id, citas, entran }…] }. De los motivos, solo los que se han usado alguna vez
export async function citaciones() {
  const [{ dias, cifras: { citas, entran } }, motivos] = await Promise.all([porDias(), base.lee(sql => sql`select motivo as id, sum(citas)::int as citas, sum(entran)::int as entran from republica.citaciones group by motivo`)])
  return { dias, cifras: { citas, entran }, motivos }
}
