// El escudo de la República, en un cuadro de 200 por 200. Lo dibujan de aquí la web, el DNIA, el dinero, la piel y los sellos, y es el mismo de public/bandera.svg y de public/plantillas/escudo.svg: si cambia uno, cambian los tres
// Qué es cada cosa se cuenta en /marca y en el artículo del escudo
export const LLAVES = 'M55 32C37 32 30 42 30 58V80C30 92 26 98 16 101C26 104 30 110 30 122V144C30 160 37 170 55 170V161C46 161 43 155 43 145V122C43 111 39 104 31 101C39 98 43 91 43 80V57C43 47 46 41 55 41ZM145 32C163 32 170 42 170 58V80C170 92 174 98 184 101C174 104 170 110 170 122V144C170 160 163 170 145 170V161C154 161 157 155 157 145V122C157 111 161 104 169 101C161 98 157 91 157 80V57C157 47 154 41 145 41Z'
export const CORONA = 'M66 61L60 31H67L68 37H73L72.4 31H79.5L81 43H87L86 22H92.7V29H97V22H103V29H107.3V22H114L113 43H119L120.5 31H127.6L127 37H132L133 31H140L134 61Z'
export const CAMPO = 'M62 67H138V126A38 38 0 0 1 62 126Z'
// Lo que va hueco: la puerta de la corona y la red, que es una línea de GRUESO y sus siete nodos
export const PUERTA = 'M95 61V51A5 5 0 0 1 105 51V61Z'
export const RED = 'M100 80V111L77 92L100 80L123 92L100 111L80 131L100 151L120 131L100 111'
export const NODOS = 'M90.5 111a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0M93.8 80a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M70.8 92a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M116.8 92a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M73.8 131a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M113.8 131a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0M93.8 151a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0'
export const GRUESO = 3.8

// Qué es cada pieza, para /marca y para el artículo del escudo. d: lo que se dibuja de ella; caja: el trozo del cuadro que ocupa
export const PIEZAS = [
  { id: 'llaves', nombre: 'Las llaves', dice: 'Son las de programar: lo que va dentro es un solo bloque. Están donde el escudo de España lleva las columnas de Hércules.', caja: '10 26 180 150' },
  { id: 'corona', nombre: 'La corona', dice: 'Es mural, de ciudad: una muralla con almenas y su puerta, en vez de joyas. No es la de ningún rey.', caja: '52 14 96 56' },
  { id: 'campo', nombre: 'El campo', dice: 'Recto por arriba y redondo por abajo, como se dibujan los escudos en España.', caja: '54 60 92 111' },
  { id: 'red', nombre: 'La red', dice: 'Es un cluster, el que da nombre al país: siete nodos enlazados, con uno en el centro.', caja: '62 68 76 94' },
]

// El cambio del que sale la bandera, como lo enseña git: el signo de cada línea y lo que pone
export const DIFF = [['', 'diff --git a/pais.md b/pais.md'], ['', '@@ -1,3 +1,3 @@'], [' ', '# El Simcluster'], ['-', 'Es un grupo de gente en X.'], ['+', 'Es un país.'], [' ', 'Lo hace quien entra.']]
