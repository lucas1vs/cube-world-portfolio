import { useEffect, useRef } from 'react'
import styles from './ControlsPanel.module.css'

interface ControlsPanelProps {
  captureFailed: boolean
  onExplore: () => void
  onLeave: () => void
}

/** Placa mostrada antes de explorar e a cada pausa: ensina os controles e pede o clique que captura o mouse. */
export function ControlsPanel({ captureFailed, onExplore, onLeave }: ControlsPanelProps) {
  const explore = useRef<HTMLButtonElement>(null)
  useEffect(() => explore.current?.focus({ preventScroll: true }), [])

  return (
    <div className={styles.panel} role="group" aria-labelledby="controles">
      <h2 id="controles" className={styles.title}>
        Como explorar
      </h2>
      <dl className={styles.controls}>
        <dt className={styles.keys}>
          {['W', 'A', 'S', 'D'].map((key) => (
            <kbd key={key}>{key}</kbd>
          ))}
        </dt>
        <dd>Caminhar</dd>
        <dt>Mouse</dt>
        <dd>Olhar ao redor</dd>
        <dt>Rolagem</dt>
        <dd>Aproximar ou afastar</dd>
        <dt>
          <kbd>E</kbd>
        </dt>
        <dd>Conversar com a enfermeira, na clínica</dd>
        <dt>
          <kbd>Esc</kbd>
        </dt>
        <dd>Pausar e soltar o mouse</dd>
      </dl>
      <div className={styles.actions}>
        <button ref={explore} type="button" className={styles.explore} onClick={onExplore}>
          Explorar
        </button>
        <button type="button" className={styles.leave} onClick={onLeave}>
          Voltar à entrada
        </button>
      </div>
      <p className={styles.note} role="status">
        {captureFailed
          ? 'O navegador ainda não liberou o mouse. Espere um instante e clique em Explorar de novo.'
          : 'O mouse fica preso à vila enquanto você explora.'}
      </p>
    </div>
  )
}
