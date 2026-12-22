import { useCallback, useEffect, useReducer } from 'react'
import type { ExplorationMode } from '../player/useExploration.ts'
import { GUIDE_IDS, type GuideId } from './guides.ts'
import { activeGuide, bookAtHand, initialTours, toursReducer } from './tours.ts'
import type { VisitAction } from './visit.ts'

interface GuidedToursOptions {
  mode: ExplorationMode
  /** Guia ao alcance da conversa. */
  nearby: GuideId | null
  releaseMouse: () => void
  /** Devolve os controles da vila ao visitante. */
  resumeExploring: () => void
}

/** Liga as visitas às teclas da exploração e à captura do mouse. */
export function useGuidedTours({ mode, nearby, releaseMouse, resumeExploring }: GuidedToursOptions) {
  const [tours, dispatch] = useReducer(toursReducer, initialTours)
  const active = activeGuide(tours)
  const book = bookAtHand(tours, nearby)

  useEffect(() => {
    if (mode !== 'exploring' || active) return
    const interact = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const start = (guide: GuideId, type: 'talk' | 'openBook') => {
        dispatch({ guide, action: { type } })
        releaseMouse()
      }
      if (event.code === 'KeyE' && nearby) start(nearby, 'talk')
      if (event.code === 'KeyL' && book) start(book, 'openBook')
    }
    window.addEventListener('keydown', interact)
    return () => window.removeEventListener('keydown', interact)
  }, [mode, active, nearby, book, releaseMouse])

  /** Encaminha a escolha do visitante. Quando ela encerra a visita, a exploração continua no mesmo gesto. */
  const act = (action: VisitAction) => {
    if (!active) return
    const next = { guide: active, action }
    dispatch(next)
    if (!activeGuide(toursReducer(tours, next))) resumeExploring()
  }
  /** Fecha tudo sem voltar a explorar, para quando a vila sai da tela. */
  const interrupt = useCallback(() => {
    for (const guide of GUIDE_IDS) dispatch({ guide, action: { type: 'leave' } })
  }, [])

  return { visits: tours.visits, active, book, act, interrupt }
}
