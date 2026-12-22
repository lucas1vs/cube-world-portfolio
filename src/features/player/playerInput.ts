import type { MoveIntent } from './movement.ts'

const KEYS: Record<string, keyof typeof DIRECTIONS> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
}

const DIRECTIONS = {
  forward: { forward: 1, right: 0 },
  back: { forward: -1, right: 0 },
  left: { forward: 0, right: -1 },
  right: { forward: 0, right: 1 },
} satisfies Record<string, MoveIntent>

/** Alguns navegadores enviam saltos enormes ao capturar o mouse. */
const MAX_MOUSE_JUMP = 500
const LINE_HEIGHT = 32

/** Entradas lidas a cada quadro. Ficam fora do React para não causar renderizações. */
export class PlayerInput {
  private readonly pressed = new Set<string>()
  private look = { x: 0, y: 0 }
  private scroll = 0

  /** Teclas opostas se anulam. */
  get intent(): MoveIntent {
    const active = new Set([...this.pressed].map((code) => KEYS[code]))
    const intent = { forward: 0, right: 0 }
    for (const name of active) {
      if (!name) continue
      intent.forward += DIRECTIONS[name].forward
      intent.right += DIRECTIONS[name].right
    }
    return intent
  }

  /** Movimento do mouse e rolagem desde a última leitura, em pixels. */
  takeLook() {
    const taken = { ...this.look, scroll: this.scroll }
    this.look = { x: 0, y: 0 }
    this.scroll = 0
    return taken
  }

  clear() {
    this.pressed.clear()
    this.takeLook()
  }

  /** Começa a ouvir teclado e mouse. Devolve a função que para de ouvir e solta todas as teclas. */
  listen(): () => void {
    const press = (event: KeyboardEvent) => {
      // Atalhos do navegador não movem o personagem, e podem engolir o evento de soltar a tecla.
      if (event.ctrlKey || event.metaKey || event.altKey) return this.pressed.clear()
      if (!(event.code in KEYS)) return
      event.preventDefault()
      this.pressed.add(event.code)
    }
    const release = (event: KeyboardEvent) => this.pressed.delete(event.code)
    const turn = ({ movementX, movementY }: MouseEvent) => {
      if (Math.max(Math.abs(movementX), Math.abs(movementY)) > MAX_MOUSE_JUMP) return
      this.look.x += movementX
      this.look.y += movementY
    }
    const zoom = (event: WheelEvent) => {
      event.preventDefault()
      this.scroll += event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY : event.deltaY * LINE_HEIGHT
    }

    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('mousemove', turn)
    window.addEventListener('wheel', zoom, { passive: false })
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('mousemove', turn)
      window.removeEventListener('wheel', zoom)
      this.clear()
    }
  }
}
