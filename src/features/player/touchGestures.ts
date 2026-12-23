import type { MoveIntent } from './movement.ts'
import type { PlayerInput } from './playerInput.ts'

export const STICK = {
  /** Distância do centro até a inclinação máxima, em pixels. */
  radius: 44,
  /** Fração do raio ignorada, para o dedo parado não fazer o personagem escorregar. */
  deadZone: 0.15,
} as const

/** Quanto a câmera gira por pixel arrastado. Um dedo percorre bem menos tela do que o mouse. */
export const DRAG_LOOK = { touch: 2.5, mouse: 1.6 } as const
/** Abaixo disso, um pixel a mais entre os dedos viraria um salto do zoom. */
const MIN_PINCH = 24

/** Inclinação do analógico para um deslocamento em pixels. A intensidade vai de 0 a 1 em qualquer direção. */
export function stickIntent(x: number, y: number): MoveIntent {
  const length = Math.hypot(x, y)
  const strength = Math.min(1, (length / STICK.radius - STICK.deadZone) / (1 - STICK.deadZone))
  if (strength <= 0) return { forward: 0, right: 0 }
  return { forward: (-y / length) * strength, right: (x / length) * strength }
}

interface Finger {
  x: number
  y: number
}

/** Arraste sobre a vila: o mouse ou um dedo gira a câmera, e dois dedos aproximam ou afastam. */
export class CameraGesture {
  private readonly fingers = new Map<number, Finger>()
  private readonly input: PlayerInput
  private readonly speed: number

  constructor(input: PlayerInput, speed: number = DRAG_LOOK.touch) {
    this.input = input
    this.speed = speed
  }

  /** Do terceiro dedo em diante, nada muda. */
  press(id: number, x: number, y: number) {
    if (this.fingers.size < 2) this.fingers.set(id, { x, y })
  }

  move(id: number, x: number, y: number) {
    const finger = this.fingers.get(id)
    if (!finger) return
    const other = [...this.fingers].find(([otherId]) => otherId !== id)?.[1]
    if (other) {
      const spread = (from: Finger) => Math.max(MIN_PINCH, Math.hypot(from.x - other.x, from.y - other.y))
      this.input.pinch(spread({ x, y }) / spread(finger))
    } else this.input.turn((x - finger.x) * this.speed, (y - finger.y) * this.speed)
    finger.x = x
    finger.y = y
  }

  release(id: number) {
    this.fingers.delete(id)
  }
}
