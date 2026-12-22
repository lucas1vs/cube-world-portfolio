import { useCallback, useEffect, useState, type RefObject } from 'react'
import { PlayerInput } from './playerInput.ts'

/**
 * `presenting`: a vila é só apresentada. `customizing`: o visitante escolhe o aventureiro. `paused`: o visitante entrou, mas os controles estão soltos.
 * `exploring`: os controles movem o personagem.
 */
export type ExplorationMode = 'presenting' | 'customizing' | 'paused' | 'exploring'

/** `talking`: controles soltos e personagem parado, mas a vila continua viva em volta da conversa. */
export type SceneMode = ExplorationMode | 'talking'

/** `desktop`: teclado e mouse capturado. `touch`: controles na tela, sem captura. */
export type ControlScheme = 'desktop' | 'touch'

export interface Exploration {
  mode: SceneMode
  input: PlayerInput
}

/** Quanto esperar pela resposta do navegador antes de mostrar a pausa de novo. */
const CAPTURE_TIMEOUT = 1000

const canCaptureMouse = () =>
  typeof document.documentElement.requestPointerLock === 'function' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(any-pointer: fine)').matches

/** Explorar exige um mouse que possa ser capturado ou uma tela de toque. */
export const canExplore = () => canCaptureMouse() || navigator.maxTouchPoints > 0

interface Session {
  mode: ExplorationMode
  /** Em aparelhos com os dois, segue o que o visitante usou por último. */
  controls: ControlScheme
}

/**
 * Liga os controles à exploração. No desktop, eles só funcionam enquanto `target` está com o mouse capturado,
 * então nunca disputam teclas com o resto da página. No toque não há captura: a exploração começa e para direto.
 */
export function useExploration(target: RefObject<HTMLElement | null>) {
  const [{ mode, controls }, setSession] = useState<Session>(() => ({
    mode: 'presenting',
    controls: canCaptureMouse() ? 'desktop' : 'touch',
  }))
  const [captureFailed, setCaptureFailed] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [input] = useState(() => new PlayerInput())

  const setMode = useCallback((next: ExplorationMode) => setSession((current) => ({ ...current, mode: next })), [])

  /** Interrompe a exploração. No desktop, quem confirma a pausa é a soltura do mouse. */
  const release = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    else setSession((current) => (current.mode === 'exploring' ? { ...current, mode: 'paused' } : current))
  }, [])

  useEffect(() => {
    const element = target.current
    const isCaptured = () => element !== null && document.pointerLockElement === element
    const follow = () => {
      setCapturing(false)
      if (isCaptured()) {
        setCaptureFailed(false)
        setSession({ mode: 'exploring', controls: 'desktop' })
      } else
        setSession((current) =>
          current.mode === 'exploring' && current.controls === 'desktop' ? { ...current, mode: 'paused' } : current,
        )
    }
    const releaseWhenHidden = () => {
      if (document.hidden) release()
    }
    const fail = () => {
      setCapturing(false)
      setCaptureFailed(true)
    }
    const chooseControls = ({ pointerType }: PointerEvent) => {
      if (pointerType === 'touch' || pointerType === 'pen') {
        setSession((current) => (current.controls === 'touch' ? current : { ...current, controls: 'touch' }))
        // Tocar na tela com o mouse capturado troca de controle sem interromper a exploração.
        if (isCaptured()) document.exitPointerLock()
      } else if (pointerType === 'mouse' && canCaptureMouse())
        setSession((current) =>
          current.controls === 'desktop' || current.mode === 'exploring' ? current : { ...current, controls: 'desktop' },
        )
    }

    document.addEventListener('pointerlockchange', follow)
    document.addEventListener('pointerlockerror', fail)
    document.addEventListener('visibilitychange', releaseWhenHidden)
    // Na captura do evento, para o clique que vem em seguida já encontrar a escolha feita.
    window.addEventListener('pointerdown', chooseControls, true)
    window.addEventListener('blur', release)
    return () => {
      document.removeEventListener('pointerlockchange', follow)
      document.removeEventListener('pointerlockerror', fail)
      document.removeEventListener('visibilitychange', releaseWhenHidden)
      window.removeEventListener('pointerdown', chooseControls, true)
      window.removeEventListener('blur', release)
      release()
    }
  }, [target, release])

  useEffect(
    () => (mode === 'exploring' ? input.listen({ mouse: controls === 'desktop' }) : undefined),
    [mode, controls, input],
  )

  // Com o mouse capturado, Esc é do navegador. No toque, um teclado ligado ao aparelho também pausa.
  useEffect(() => {
    if (mode !== 'exploring' || controls !== 'touch') return
    const pause = ({ code }: KeyboardEvent) => {
      if (code === 'Escape') release()
    }
    window.addEventListener('keydown', pause)
    return () => window.removeEventListener('keydown', pause)
  }, [mode, controls, release])

  // Se o navegador não responder ao pedido, a pausa volta e dá para tentar de novo.
  useEffect(() => {
    if (!capturing) return
    const timer = setTimeout(() => setCapturing(false), CAPTURE_TIMEOUT)
    return () => clearTimeout(timer)
  }, [capturing])

  const customize = useCallback(() => setMode('customizing'), [setMode])
  const enter = useCallback(() => setMode('paused'), [setMode])

  /** Precisa ser chamada por um clique ou tecla: sem isso, o navegador recusa a captura. */
  const captureMouse = () => {
    if (!canCaptureMouse()) return
    setCaptureFailed(false)
    setCapturing(true)
    // A recusa também chega por `pointerlockerror`; navegadores antigos não devolvem uma promessa.
    const request = target.current?.requestPointerLock()
    request?.catch(() => {
      setCapturing(false)
      setCaptureFailed(true)
    })
  }

  /** Começa ou retoma a exploração com o controle em uso. */
  const explore = () => {
    if (controls === 'desktop') return captureMouse()
    setCaptureFailed(false)
    setCapturing(false)
    setMode('exploring')
  }

  const leave = useCallback(() => {
    release()
    setMode('presenting')
    setCaptureFailed(false)
    setCapturing(false)
  }, [release, setMode])

  return { mode, controls, input, captureFailed, capturing, customize, enter, explore, captureMouse, release, leave }
}
