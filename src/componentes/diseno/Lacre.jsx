// Lacre, con el escudo de la bandera. Va donde algo queda cerrado. El ancho lo pone quien lo usa
export function Lacre({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" style={{ filter: 'var(--sombra-lacre)' }}>
      <path fill="var(--rojo)" d="M100 6c22-3 33 9 50 17s31 16 36 35-5 30 1 47 5 33-9 47-30 12-46 23-32 20-51 15-24-17-41-23S13 153 9 135s7-29 4-47S13 53 28 41s29-9 42-20 14-13 30-15z" />
      <circle cx="100" cy="99" r="70" fill="none" stroke="var(--rojo-oscuro)" strokeWidth="3" />
      <g transform="translate(27 26) scale(.73)" fill="none" stroke="var(--papel)">
        <path strokeWidth="9" strokeLinecap="round" d="M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162" />
        <path fill="var(--papel)" stroke="none" d="M68 50V32H79V40H91V26H109V40H121V32H132V50ZM66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z" />
        <path stroke="var(--rojo)" strokeWidth="5" strokeLinejoin="round" d="M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124" />
      </g>
    </svg>
  )
}
