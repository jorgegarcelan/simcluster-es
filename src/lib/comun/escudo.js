// El escudo de la República, en un cuadro de 200 por 200. Lo dibujan de aquí la web, el DNIA, el dinero, la piel y los sellos, y es el mismo de public/bandera.svg y de public/plantillas/escudo.svg: si cambia uno, cambian los tres
// Qué es cada cosa se cuenta en /marca y en el artículo del escudo
// Las llaves son las de Buril, más estrechas y finas para que quepan en la tela, y con punta. La punta va a 100,5, que en la bandera es justo donde se tocan el rojo y el verde
export const LLAVES = 'M55 32H45C34 32 30 37 30 48V80C30 91 25 98 10 100.5C25 103 30 110 30 121V153.5C30 164.5 34 169 45 169H55V159H50C45 159 43 157 43 152V120.5C43 110.5 39 103.5 31 100.5C39 97.5 43 90.5 43 80.5V49C43 44 45 42 50 42H55ZM145 32H155C166 32 170 37 170 48V80C170 91 175 98 190 100.5C175 103 170 110 170 121V153.5C170 164.5 166 169 155 169H145V159H150C155 159 157 157 157 152V120.5C157 110.5 161 103.5 169 100.5C161 97.5 157 90.5 157 80.5V49C157 44 155 42 150 42H145Z'
export const CORONA = 'M66 61L60 31H67L68 37H73L72.4 31H79.5L81 43H87L86 22H92.7V29H97V22H103V29H107.3V22H114L113 43H119L120.5 31H127.6L127 37H132L133 31H140L134 61Z'
export const CAMPO = 'M62 67H138V126A38 38 0 0 1 62 126Z'
// Lo que va hueco: la puerta de la corona y la red, que es una línea de GRUESO y sus siete nodos
export const PUERTA = 'M95 61V51A5 5 0 0 1 105 51V61Z'
export const RED = 'M100 80V111L77 92L100 80L123 92L100 111L80 131L100 151L120 131L100 111'
export const NODOS = 'M90.5 111a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0M93.8 80a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M70.8 92a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M116.8 92a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M73.8 131a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M113.8 131a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M93.8 151a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0'
export const GRUESO = 3.8

// Los signos de la bandera, que son los de Buril tal cual, en su tela de 60 por 40
export const SIGNOS = 'M5.27 11.51V8.49H16.73V11.51ZM9.42 34.7V31.51H5.5V28.49H9.42V25.3H12.58V28.49H16.5V31.51H12.58V34.7Z'

// Qué es cada pieza, para /marca y para el artículo del escudo. d: lo que se dibuja de ella; caja: el trozo del cuadro que ocupa
export const PIEZAS = [
  { id: 'llaves', nombre: 'Las llaves', dice: 'Son las de programar: lo que va dentro es un solo bloque. Salen de Buril, la letra del país, y su punta marca en la bandera dónde acaba el rojo y empieza el verde. Están donde el escudo de España lleva las columnas de Hércules.', caja: '10 26 180 150' },
  { id: 'corona', nombre: 'La corona', dice: 'Es mural, de ciudad: una muralla con almenas y su puerta, en vez de joyas. No es la de ningún rey.', caja: '52 14 96 56' },
  { id: 'campo', nombre: 'El campo', dice: 'Recto por arriba y redondo por abajo, como se dibujan los escudos en España.', caja: '54 60 92 111' },
  { id: 'red', nombre: 'La red', dice: 'Es un cluster, el que da nombre al país: siete nodos enlazados, con uno en el centro.', caja: '62 68 76 94' },
]

// El cambio del que sale la bandera, como lo enseña git: el signo de cada línea y lo que pone
export const DIFF = [['', 'diff --git a/pais.md b/pais.md'], ['', '@@ -1,3 +1,3 @@'], [' ', '# El Simcluster'], ['-', 'Es un grupo de gente en X.'], ['+', 'Es un país.'], [' ', 'Lo hace quien entra.']]
