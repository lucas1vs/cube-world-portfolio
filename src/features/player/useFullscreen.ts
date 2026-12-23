import { useCallback, useEffect, useRef, useState } from 'react'

/** Ainda fora dos tipos do TypeScript: cada navegador adotou uma forma de entregar o Esc à página. */
type LockableNavigator = Navigator & { keyboard?: { lock?: (codes: string[]) => Promise<void> } }
type LockingOptions = FullscreenOptions & { keyboardLock: 'browser' }

/** Também é verdade quando o próprio visitante abriu a tela cheia com F11, que não aparece em `fullscreenElement`. */
const fillsScreen = () =>
  document.fullscreenElement !== null || window.matchMedia('(display-mode: fullscreen)').matches

function request() {
  const page = document.documentElement
  if (typeof page.requestFullscreen !== 'function' || fillsScreen()) return
  const options: LockingOptions = { navigationUI: 'hide', keyboardLock: 'browser' }
  // Sem tela cheia, a vila funciona do mesmo jeito na janela: uma recusa não precisa de aviso.
  page.requestFullscreen(options).catch(() => undefined)
  // No Chrome e no Edge, o pedido é separado. Um toque no Esc passa a pausar em vez de sair da tela cheia.
  ;(navigator as LockableNavigator).keyboard?.lock?.(['Escape']).catch(() => undefined)
}

/**
 * Tela cheia da página inteira, para o menu continuar à mão. Sai com F11.
 * O navegador sempre mantém uma segunda saída, que a página não pode desligar: segurar o Esc ou, nos mais antigos, só apertá-lo.
 */
export function useFullscreen() {
  const [active, setActive] = useState(false)
  /** O visitante escolheu sair: não insistir enquanto ele não entrar na vila de novo. */
  const declined = useRef(false)

  useEffect(() => {
    const follow = () => {
      const isActive = document.fullscreenElement !== null
      setActive(isActive)
      // Abrir um link em outra aba também encerra a tela cheia, mas aí a página perde o foco.
      declined.current = !isActive && document.hasFocus()
    }
    const press = (event: KeyboardEvent) => {
      if (document.fullscreenElement === null) return
      // O Safari só deixa de sair com o Esc se a página recusar a tecla.
      if (event.code === 'Escape') event.preventDefault()
      if (event.code !== 'F11') return
      event.preventDefault()
      void document.exitFullscreen()
    }
    document.addEventListener('fullscreenchange', follow)
    window.addEventListener('keydown', press)
    return () => {
      document.removeEventListener('fullscreenchange', follow)
      window.removeEventListener('keydown', press)
    }
  }, [])

  /** Precisa ser chamada por um clique ou tecla: sem isso, o navegador recusa. */
  const open = useCallback(() => {
    declined.current = false
    request()
  }, [])
  /** Volta à tela cheia, a menos que o visitante tenha saído dela por conta própria. */
  const restore = useCallback(() => {
    if (!declined.current) request()
  }, [])

  return { active, open, restore }
}
