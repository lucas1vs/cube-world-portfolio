import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './DialogueBox.module.css'
import { useTypewriter } from './useTypewriter.ts'

export interface DialogueLine {
  /** Identifica a fala, para recomeçar a escrita e o foco a cada troca. */
  id: string
  text: string
  /** Endereços citados na fala, que abrem em outra aba sem encerrar a conversa. */
  links?: readonly { label: string; href: string }[] | undefined
  choices: readonly { label: string; seen?: boolean }[]
  /** Nome do botão que avança. Sem ele, é preciso escolher uma das opções. */
  next?: string
}

interface DialogueBoxProps {
  speaker: string
  portrait: string
  line: DialogueLine
  onChoose: (index: number) => void
  onAdvance: () => void
  onClose: () => void
}

/** Caixa de conversa: uma fala por vez, no ritmo de quem lê. Não sabe quem fala nem sobre o quê. */
export function DialogueBox({ speaker, portrait, line, onChoose, onAdvance, onClose }: DialogueBoxProps) {
  const { id, text, links, choices, next } = line
  const { letters, done, finish } = useTypewriter(id, text)
  const box = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLButtonElement>(null)

  useEffect(() => main.current?.focus({ preventScroll: true }), [id])

  // O primeiro toque completa a fala; o seguinte avança.
  const advance = () => (done ? onAdvance() : finish())

  useEffect(() => {
    const buttons = () => [...(box.current?.querySelectorAll<HTMLElement>('[data-option], [data-links] a') ?? [])]
    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const options = buttons()
      const focused = options.findIndex((option) => option === document.activeElement)
      if (event.code === 'Escape') onClose()
      else if (event.code === 'KeyE') {
        if (!event.repeat) (options[focused] ?? main.current)?.click()
      } else if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
        // Em telas baixas a lista rola, e o foco leva a opção para dentro da vista.
        const step = event.code === 'ArrowDown' ? 1 : -1
        options[(focused + step + options.length) % options.length]?.focus()
      } else return
      event.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [onClose])

  return (
    <div className={styles.stage}>
      <div ref={box} className={styles.box} role="dialog" aria-label={`Conversa: ${speaker}`} onKeyDown={ignoreHeldKey}>
        <img className={styles.portrait} src={portrait} width={160} height={160} alt="" />
        <div className={styles.speech}>
          <p className={styles.speaker}>{speaker}</p>
          {/* O leitor de tela recebe a fala inteira; o efeito de escrita é só visual. */}
          <p className="visually-hidden" aria-live="polite">
            {text}
          </p>
          <p className={styles.text} aria-hidden="true" onClick={next ? advance : finish}>
            {text.slice(0, letters)}
            <span className={styles.pending}>{text.slice(letters)}</span>
          </p>
          <div className={styles.options} data-menu={!next}>
            {links && (
              <div className={styles.links} data-links>
                {links.map(({ label, href }) => (
                  <ExternalLink key={href} href={href} className={styles.link}>
                    {label}
                  </ExternalLink>
                ))}
              </div>
            )}
            {choices.map(({ label, seen }, index) => (
              <button
                key={label}
                ref={!next && index === 0 ? main : undefined}
                type="button"
                data-option
                className={styles.choice}
                onClick={() => onChoose(index)}
              >
                {label}
                {seen && <span className={styles.seen}>já vista</span>}
              </button>
            ))}
            {next && (
              <button ref={main} type="button" data-option data-ready={done} className={styles.next} onClick={advance}>
                {next}
                <svg viewBox="0 0 12 8" aria-hidden="true">
                  <path d="M0 0h12v2h-2v2H8v2H6v2H6V6H4V4H2V2H0z" />
                </svg>
              </button>
            )}
          </div>
        </div>
        <button type="button" className={styles.close} onClick={onClose}>
          Sair <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  )
}

/** Segurar Enter ou espaço não atravessa várias falas. */
function ignoreHeldKey(event: ReactKeyboardEvent) {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
}
