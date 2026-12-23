import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type TouchEvent } from 'react'
import { PauseIcon } from './PauseIcon.tsx'
import type { PlayerInput } from './playerInput.ts'
import styles from './TouchControls.module.css'
import { CameraGesture, STICK, stickIntent } from './touchGestures.ts'

export interface TouchAction {
  label: string
  /** Nome completo, para leitores de tela: com quem conversar ou de qual projeto é o livro. */
  name: string
  /** Segunda linha do botão, quando só o rótulo deixaria dúvida. */
  detail?: string | undefined
  onPress: () => void
}

interface TouchControlsProps {
  input: PlayerInput
  /** O que dá para fazer agora, na ordem em que aparece. */
  actions: readonly TouchAction[]
  onPause: () => void
  /** Clique do mouse sobre a vila, em aparelhos que têm os dois. */
  onMouse: () => void
}

/** Controles sobre a vila para quem explora com os dedos. Só escrevem em `input`, sem renderizar a cada movimento. */
export function TouchControls({ input, actions, onPause, onMouse }: TouchControlsProps) {
  const root = useRef<HTMLDivElement>(null)
  const [camera] = useState(() => new CameraGesture(input))

  // Tocar no menu ou no resto da página pausa: a vila não segue andando fora da vista.
  useEffect(() => {
    const press = ({ target }: Event) => {
      const village = root.current?.parentElement
      if (target instanceof Node && village && !village.contains(target)) onPause()
    }
    document.addEventListener('pointerdown', press)
    return () => document.removeEventListener('pointerdown', press)
  }, [onPause])

  const releaseFinger = ({ pointerId }: PointerEvent) => camera.release(pointerId)

  return (
    <div ref={root} className={styles.controls} onContextMenu={(event) => event.preventDefault()}>
      <div
        className={styles.view}
        data-testid="area-da-camera"
        aria-hidden="true"
        onPointerDown={({ currentTarget, pointerId, pointerType, clientX, clientY }) => {
          if (pointerType === 'mouse') return onMouse()
          currentTarget.setPointerCapture(pointerId)
          camera.press(pointerId, clientX, clientY)
        }}
        onPointerMove={({ pointerId, clientX, clientY }) => camera.move(pointerId, clientX, clientY)}
        onPointerUp={releaseFinger}
        onPointerCancel={releaseFinger}
        onLostPointerCapture={releaseFinger}
      />
      <Stick input={input} />
      <div className={styles.actions} aria-live="polite">
        {actions.map(({ label, name, detail, onPress }) => (
          <TouchButton key={label} name={name} className={styles.action} onPress={onPress}>
            {label}
            {detail && <span className={styles.detail}>{detail}</span>}
          </TouchButton>
        ))}
      </div>
      <TouchButton name="Pausar" className={styles.pause} onPress={onPause}>
        <PauseIcon />
      </TouchButton>
    </div>
  )
}

/** Analógico. Tocar fora do desenho dele, mas do mesmo lado, traz o centro para baixo do dedo. */
function Stick({ input }: { input: PlayerInput }) {
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const grip = useRef<{ id: number; x: number; y: number } | null>(null)

  const move = ({ pointerId, clientX, clientY }: PointerEvent) => {
    if (grip.current?.id !== pointerId) return
    const [x, y] = [clientX - grip.current.x, clientY - grip.current.y]
    input.tilt(stickIntent(x, y))
    const reach = Math.min(1, STICK.radius / Math.hypot(x, y))
    place(knob.current, x * reach, y * reach)
  }
  const press = (event: PointerEvent<HTMLDivElement>) => {
    if (grip.current || !base.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const { x, y, width, height } = base.current.getBoundingClientRect()
    const center = { x: x + width / 2, y: y + height / 2 }
    const offset = { x: event.clientX - center.x, y: event.clientY - center.y }
    if (Math.hypot(offset.x, offset.y) > width / 2) {
      place(base.current, offset.x, offset.y)
      grip.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    } else grip.current = { id: event.pointerId, ...center }
    move(event)
  }
  const release = ({ pointerId }: PointerEvent) => {
    if (grip.current?.id !== pointerId) return
    grip.current = null
    input.tilt({ forward: 0, right: 0 })
    place(base.current, 0, 0)
    place(knob.current, 0, 0)
  }

  return (
    <div
      className={styles.stick}
      data-testid="analogico"
      aria-hidden="true"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <div ref={base} className={styles.base}>
        <div ref={knob} className={styles.knob} />
      </div>
    </div>
  )
}

function place(element: HTMLElement | null, x: number, y: number) {
  if (element) element.style.transform = `translate(${x}px, ${y}px)`
}

interface TouchButtonProps {
  name: string
  className: string | undefined
  children: ReactNode
  onPress: () => void
}

/**
 * Botão que também responde com outro dedo no analógico: nesse caso o navegador não gera `click`.
 * O `preventDefault` evita um segundo acionamento, que cairia no que abrir no lugar do botão.
 */
function TouchButton({ name, className, children, onPress }: TouchButtonProps) {
  const lift = (event: TouchEvent<HTMLButtonElement>) => {
    event.preventDefault()
    // Dois dedos podem sair juntos, e só interessa o que estava neste botão.
    const button = event.currentTarget
    const finger = Array.from(event.changedTouches).find(({ target }) => target instanceof Node && button.contains(target))
    if (finger && isInside(button.getBoundingClientRect(), finger)) onPress()
  }
  return (
    <button type="button" aria-label={name} className={className} onTouchEnd={lift} onClick={onPress}>
      {children}
    </button>
  )
}

const isInside = ({ left, right, top, bottom }: DOMRect, { clientX, clientY }: { clientX: number; clientY: number }) =>
  clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
