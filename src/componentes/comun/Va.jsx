import Link from 'next/link'

// Un enlace a donde sea. Los de X y GitHub se abren aparte, para no perder la página. /api/x va con <a>, porque no es una página
export function Va({ a, ...mas }) {
  if (a.startsWith('http')) return <a href={a} target="_blank" rel="noopener" {...mas} />
  return a[0] === '#' || a.startsWith('/api/') ? <a href={a} {...mas} /> : <Link href={a} prefetch={false} {...mas} />
}
