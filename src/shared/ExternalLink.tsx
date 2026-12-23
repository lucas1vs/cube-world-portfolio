import type { ReactNode } from 'react'

interface ExternalLinkProps {
  href: string
  className?: string | undefined
  children: ReactNode
}

/** Link para fora do site, em nova aba. Um e-mail abre o programa de mensagens e não troca de página. */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  if (href.startsWith('mailto:'))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> (abre em nova aba)</span>
    </a>
  )
}
