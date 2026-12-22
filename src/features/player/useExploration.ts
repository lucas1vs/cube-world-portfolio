import { useCallback, useEffect, useState, type RefObject } from 'react'
import { PlayerInput } from './playerInput.ts'

/**
 * `presenting`: a vila é só apresentada. `paused`: o visitante entrou, mas o mouse está livre.
 * `exploring`: o mouse está capturado e os controles movem o personagem.
 */
export type ExplorationMode = 'presenting' | 'paused' | 'exploring'

export interface Exploration {
  mode: ExplorationMode
  input: PlayerInput
}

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
  const [input] = useState(() => new PlayerInput())

  useEffect(() => {
    const element = target.current
    const isCaptured = () => element !== null && document.pointerLockElement === element
    const follow = () => {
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
    const fail = () => setCaptureFailed(true)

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

  const enter = useCallback(() => setMode('paused'), [])

  /** Precisa ser chamada por um clique: sem isso, o navegador recusa a captura. */
  const capture = () => {
    setCaptureFailed(false)
    // A recusa também chega por `pointerlockerror`; navegadores antigos não devolvem uma promessa.
    const request = target.current?.requestPointerLock()
    request?.catch(() => setCaptureFailed(true))
  }

  const leave = useCallback(() => {
    setMode('presenting')
    setCaptureFailed(false)
    if (document.pointerLockElement) document.exitPointerLock()
  }, [])

  return { mode, input, captureFailed, enter, capture, leave }
}
