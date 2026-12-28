// El escudo de la bandera, suelto. Va del color del texto. hueco: el de las líneas que lleva dentro
export function Escudo({ hueco = 'var(--fondo)', ...mas }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" {...mas}>
      <path strokeWidth="9" strokeLinecap="round" d="M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162" />
      <path fill="currentColor" stroke="none" d="M68 50V32H79V40H91V26H109V40H121V32H132V50ZM66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z" />
      <path stroke={hueco} strokeWidth="5" strokeLinejoin="round" d="M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124" />
    </svg>
  )
}
