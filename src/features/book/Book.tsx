import { useEffect, useRef } from 'react'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './Book.module.css'

export interface BookChapter {
  title: string
  /** Ideia central, em destaque abaixo do título. */
  lead?: string
  paragraphs: readonly string[]
  links?: readonly { label: string; href: string }[]
}

export interface BookProps {
  title: string
  chapters: readonly BookChapter[]
  current: number
  /** Capa: vermelha ou de couro com cantos dourados, como um livro-caixa. */
  cover?: 'red' | 'ledger'
  onTurnTo: (chapter: number) => void
  onClose: () => void
}

/** Livro aberto: o sumário fica na página esquerda e o capítulo, na direita. */
export function Book({ title, chapters, current, cover = 'red', onTurnTo, onClose }: BookProps) {
  const page = useRef<HTMLElement>(null)
  const chapter = chapters[current]
  const last = chapters.length - 1

  // O foco começa na página, para as setas para cima e para baixo já rolarem o texto.
  useEffect(() => page.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    if (page.current) page.current.scrollTop = 0
  }, [current])

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'Escape') onClose()
      else if (event.code === 'ArrowRight') onTurnTo(current + 1)
      else if (event.code === 'ArrowLeft') onTurnTo(current - 1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [current, onTurnTo, onClose])

  const turn = (label: string, target: number) => {
    const exists = target >= 0 && target <= last
    // Continua focável no primeiro e no último capítulo, para o foco não se perder.
    return (
      <button type="button" aria-disabled={!exists} onClick={exists ? () => onTurnTo(target) : undefined}>
        {label}
      </button>
    )
  }

  return (
    <div className={styles.stage}>
      <div className={styles.book} data-cover={cover} role="dialog" aria-labelledby="livro-titulo">
        <div className={styles.contents}>
          <h2 id="livro-titulo" className={styles.title}>
            {title}
          </h2>
          <nav aria-label="Capítulos">
            <ol className={styles.list}>
              {chapters.map((item, index) => (
                <li key={item.title}>
                  <button type="button" aria-current={index === current ? 'page' : undefined} onClick={() => onTurnTo(index)}>
                    <span className={styles.number} aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className={styles.name}>{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className={styles.page}>
          <article ref={page} className={styles.text} tabIndex={-1} aria-labelledby="livro-capitulo">
            <div key={current} className={styles.leaf}>
              <h3 id="livro-capitulo">{chapter?.title}</h3>
              {chapter?.lead && <p className={styles.lead}>{chapter.lead}</p>}
              {chapter?.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {chapter?.links && (
                <ul className={styles.links}>
                  {chapter.links.map(({ label, href }) => (
                    <li key={href}>
                      <ExternalLink href={href}>{label}</ExternalLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
          <div className={styles.turning}>
            {turn('Anterior', current - 1)}
            <span role="status">
              <span className="visually-hidden">Capítulo </span>
              {current + 1} de {chapters.length}
            </span>
            {turn('Próximo', current + 1)}
          </div>
        </div>
        <button type="button" className={styles.close} onClick={onClose}>
          Fechar livro <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  )
}
