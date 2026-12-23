import { useState } from 'react'
import styles from './DesktopControls.module.css'
import { PauseIcon } from './PauseIcon.tsx'
import type { PlayerInput } from './playerInput.ts'
import { CameraGesture, DRAG_LOOK } from './touchGestures.ts'

export interface DesktopAction {
  /** Tecla que faz o mesmo que o botão. */
  shortcut: string
  label: string
  onPress: () => void
}

interface DesktopControlsProps {
  input: PlayerInput
  /** O que dá para fazer agora, na ordem em que aparece. */
  actions: readonly DesktopAction[]
  onPause: () => void
  /** Toque sobre a vila, em aparelhos que têm os dois. */
  onTouch: () => void
}

/** Controles de quem explora com teclado e mouse. O cursor fica livre: arrastar gira a câmera, e tudo o que tem tecla também tem botão. */
export function DesktopControls({ input, actions, onPause, onTouch }: DesktopControlsProps) {
  const [camera] = useState(() => new CameraGesture(input, DRAG_LOOK.mouse))

  return (
    <>
      <div
        className={styles.view}
        data-testid="area-do-mouse"
        aria-hidden="true"
        // O botão direito também arrasta.
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={({ currentTarget, pointerId, pointerType, clientX, clientY }) => {
          if (pointerType !== 'mouse') return onTouch()
          currentTarget.setPointerCapture(pointerId)
          camera.press(pointerId, clientX, clientY)
        }}
        onPointerMove={({ pointerId, clientX, clientY }) => camera.move(pointerId, clientX, clientY)}
        onPointerUp={({ pointerId }) => camera.release(pointerId)}
        onPointerCancel={({ pointerId }) => camera.release(pointerId)}
        onLostPointerCapture={({ pointerId }) => camera.release(pointerId)}
      />
      <div className={styles.actions} role="status">
        {actions.map(({ shortcut, label, onPress }) => (
          <button key={shortcut} type="button" className={styles.action} onClick={onPress}>
            <kbd>{shortcut}</kbd> {label}
          </button>
        ))}
      </div>
      <button type="button" className={styles.pause} onClick={onPause}>
        <PauseIcon /> Pausar <kbd>Esc</kbd>
      </button>
    </>
  )
}
