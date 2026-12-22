import { useCallback, useEffect, useState, type RefObject } from 'react'
import { PlayerInput } from './playerInput.ts'

/**
 * `presenting`: a vila é só apresentada. `customizing`: o visitante escolhe o aventureiro. `paused`: o visitante entrou, mas o mouse está livre.
 * `exploring`: o mouse está capturado e os controles movem o personagem.
 */
export type ExplorationMode = 'presenting' | 'customizing' | 'paused' | 'exploring'

/** `talking`: mouse livre e personagem parado, mas a vila continua viva em volta da conversa. */
export type SceneMode = ExplorationMode | 'talking'

export interface Exploration {
  mode: SceneMode
  input: PlayerInput
}

/** Quanto esperar pela resposta do navegador antes de mostrar a pausa de novo. */
const CAPTURE_TIMEOUT = 1000

/** Explorar exige teclado e mouse. Telas só de toque continuam com a apresentação. */
export const canExplore = () =>
  typeof document.documentElement.requestPointerLock === 'function' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(any-pointer: fine)').matches

/**
 * Liga os controles à captura do mouse: eles só funcionam enquanto `target` está com o ponteiro,
 * então nunca disputam teclas com o resto da página.
 */
export function useExploration(target: RefObject<HTMLElement | null>) {
  const [mode, setMode] = useState<ExplorationMode>('presenting')
  const [captureFailed, setCaptureFailed] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [input] = useState(() => new PlayerInput())

  useEffect(() => {
    const element = target.current
    const isCaptured = () => element !== null && document.pointerLockElement === element
    const follow = () => {
      setCapturing(false)
      if (isCaptured()) {
        setCaptureFailed(false)
        setMode('exploring')
      } else setMode((current) => (current === 'exploring' ? 'paused' : current))
    }
    const release = () => {
      if (isCaptured()) document.exitPointerLock()
    }
    const releaseWhenHidden = () => {
      if (document.hidden) release()
    }
    const fail = () => {
      setCapturing(false)
      setCaptureFailed(true)
    }

    document.addEventListener('pointerlockchange', follow)
    document.addEventListener('pointerlockerror', fail)
    document.addEventListener('visibilitychange', releaseWhenHidden)
    window.addEventListener('blur', release)
    return () => {
      document.removeEventListener('pointerlockchange', follow)
      document.removeEventListener('pointerlockerror', fail)
      document.removeEventListener('visibilitychange', releaseWhenHidden)
      window.removeEventListener('blur', release)
      release()
    }
  }, [target])

  useEffect(() => (mode === 'exploring' ? input.listen() : undefined), [mode, input])

  // Se o navegador não responder ao pedido, a pausa volta e dá para tentar de novo.
  useEffect(() => {
    if (!capturing) return
    const timer = setTimeout(() => setCapturing(false), CAPTURE_TIMEOUT)
    return () => clearTimeout(timer)
  }, [capturing])

  const customize = useCallback(() => setMode('customizing'), [])
  const enter = useCallback(() => setMode('paused'), [])

  /** Precisa ser chamada por um clique ou tecla: sem isso, o navegador recusa a captura. */
  const capture = () => {
    setCaptureFailed(false)
    setCapturing(true)
    // A recusa também chega por `pointerlockerror`; navegadores antigos não devolvem uma promessa.
    const request = target.current?.requestPointerLock()
    request?.catch(() => {
      setCapturing(false)
      setCaptureFailed(true)
    })
  }

  const release = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
  }, [])

  const leave = useCallback(() => {
    setMode('presenting')
    setCaptureFailed(false)
    setCapturing(false)
    release()
  }, [release])

  return { mode, input, captureFailed, capturing, customize, enter, capture, release, leave }
}
