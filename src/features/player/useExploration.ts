import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { PlayerInput } from './playerInput.ts'

/**
 * `presenting`: a vila é só apresentada. `customizing`: o visitante escolhe o aventureiro. `paused`: o visitante entrou, mas os controles estão soltos.
 * `exploring`: os controles movem o personagem.
 */
export type ExplorationMode = 'presenting' | 'customizing' | 'paused' | 'exploring'

/** `talking`: controles soltos e personagem parado, mas a vila continua viva em volta da conversa. */
export type SceneMode = ExplorationMode | 'talking'

/** `desktop`: teclado e mouse, com o cursor sempre visível. `touch`: controles na tela. */
export type ControlScheme = 'desktop' | 'touch'

export interface Exploration {
  mode: SceneMode
  input: PlayerInput
}

const hasMouse = () => typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: fine)').matches

/** Explorar exige um mouse ou uma tela de toque. */
export const canExplore = () => hasMouse() || navigator.maxTouchPoints > 0

interface Session {
  mode: ExplorationMode
  /** Em aparelhos com os dois, segue o que o visitante usou por último. */
  controls: ControlScheme
}

/** Liga os controles à exploração. `village` é a área da vila: agir fora dela pausa. */
export function useExploration(village: RefObject<HTMLElement | null>) {
  const [{ mode, controls }, setSession] = useState<Session>(() => ({
    mode: 'presenting',
    controls: hasMouse() ? 'desktop' : 'touch',
  }))
  /** Último ponteiro usado. Só vira o controle em uso quando o gesto termina: antes disso, a tela não pode mudar sob ele. */
  const lastUsed = useRef(controls)
  const [input] = useState(() => new PlayerInput())

  const setMode = useCallback((next: ExplorationMode) => setSession((current) => ({ ...current, mode: next })), [])

  /** Interrompe a exploração. Sem efeito fora dela. */
  const release = useCallback(
    () => setSession((current) => (current.mode === 'exploring' ? { ...current, mode: 'paused' } : current)),
    [],
  )

  useEffect(() => {
    const releaseWhenHidden = () => {
      if (document.hidden) release()
    }
    const notePointer = ({ pointerType }: PointerEvent) => {
      if (pointerType === 'mouse') lastUsed.current = 'desktop'
      if (pointerType === 'touch' || pointerType === 'pen') lastUsed.current = 'touch'
    }
    // Usar o menu ou o resto da página pausa: a vila não segue andando fora da vista nem segura a rolagem.
    const releaseOutside = ({ target }: Event) => {
      if (target instanceof Node && !village.current?.contains(target)) release()
    }
    // Roda depois da ação do botão. Explorando, quem troca de controle é o gesto sobre a vila, e não um clique nos botões.
    const settleControls = () =>
      setSession((current) =>
        current.mode === 'exploring' || current.controls === lastUsed.current
          ? current
          : { ...current, controls: lastUsed.current },
      )

    document.addEventListener('visibilitychange', releaseWhenHidden)
    window.addEventListener('pointerdown', notePointer, true)
    window.addEventListener('pointerdown', releaseOutside, true)
    // Um link do menu também pode ser acionado pelo teclado, sem ponteiro.
    window.addEventListener('click', releaseOutside, true)
    window.addEventListener('click', settleControls)
    window.addEventListener('blur', release)
    return () => {
      document.removeEventListener('visibilitychange', releaseWhenHidden)
      window.removeEventListener('pointerdown', notePointer, true)
      window.removeEventListener('pointerdown', releaseOutside, true)
      window.removeEventListener('click', releaseOutside, true)
      window.removeEventListener('click', settleControls)
      window.removeEventListener('blur', release)
    }
  }, [village, release])

  useEffect(() => {
    if (mode !== 'exploring') return
    const stop = input.listen()
    const pause = ({ code }: KeyboardEvent) => {
      if (code === 'Escape') release()
    }
    window.addEventListener('keydown', pause)
    return () => {
      stop()
      window.removeEventListener('keydown', pause)
    }
    // Trocar de controle solta as teclas e o analógico.
  }, [mode, controls, input, release])

  const customize = useCallback(() => setMode('customizing'), [setMode])
  const enter = useCallback(() => setMode('paused'), [setMode])
  const leave = useCallback(() => setMode('presenting'), [setMode])
  /** Começa ou retoma a exploração, ou troca de controle no meio dela, com o que o visitante acabou de usar. */
  const explore = useCallback(() => setSession({ mode: 'exploring', controls: lastUsed.current }), [])

  return { mode, controls, input, customize, enter, explore, release, leave }
}
