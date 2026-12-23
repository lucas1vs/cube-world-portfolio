import { useEffect, useRef } from 'react'
import styles from './ControlsPanel.module.css'
import { PauseIcon } from './PauseIcon.tsx'
import type { ControlScheme } from './useExploration.ts'

interface ControlsPanelProps {
  controls: ControlScheme
  captureFailed: boolean
  onExplore: () => void
  onLeave: () => void
}

/** Placa mostrada antes de explorar e a cada pausa: ensina os controles e pede o gesto que começa a exploração. */
export function ControlsPanel({ controls, captureFailed, onExplore, onLeave }: ControlsPanelProps) {
  const explore = useRef<HTMLButtonElement>(null)
  useEffect(() => explore.current?.focus({ preventScroll: true }), [])

  return (
    <div className={styles.panel} role="group" aria-labelledby="controles">
      <h2 id="controles" className={styles.title}>
        Como explorar
      </h2>
      <dl className={styles.controls}>{controls === 'touch' ? <TouchHelp /> : <DesktopHelp />}</dl>
      <div className={styles.actions}>
        <button ref={explore} type="button" className={styles.explore} onClick={onExplore}>
          Explorar
        </button>
        <button type="button" className={styles.leave} onClick={onLeave}>
          Voltar à entrada
        </button>
      </div>
      <p className={styles.note} role="status">
        {note(controls, captureFailed)}
      </p>
    </div>
  )
}

const DesktopHelp = () => (
  <>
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
    <dd>Conversar com quem estiver por perto</dd>
    <dt>
      <kbd>Esc</kbd>
    </dt>
    <dd>Pausar e soltar o mouse</dd>
  </>
)

const TouchHelp = () => (
  <>
    <dt>Analógico</dt>
    <dd>Caminhar</dd>
    <dt>Arrastar</dt>
    <dd>Olhar ao redor</dd>
    <dt>Pinça</dt>
    <dd>Aproximar ou afastar</dd>
    <dt>
      <kbd>
        <PauseIcon />
        <span className="visually-hidden">Botão de pausa</span>
      </kbd>
    </dt>
    <dd>Pausar</dd>
  </>
)

function note(controls: ControlScheme, captureFailed: boolean) {
  if (controls === 'touch') return 'Perto da enfermeira, do banqueiro ou do mestre de obras, aparece o botão para conversar.'
  if (captureFailed) return 'O navegador ainda não liberou o mouse. Espere um instante e clique em Explorar de novo.'
  return 'O mouse fica preso à vila enquanto você explora.'
}
