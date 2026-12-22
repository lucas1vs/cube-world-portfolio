import { useCallback, useEffect, useReducer } from 'react'
import type { ExplorationMode } from '../player/useExploration.ts'
import { initialVisit, visitReducer, type VisitAction } from './visit.ts'

interface ClinicTourOptions {
  mode: ExplorationMode
  /** Se a enfermeira está ao alcance da conversa. */
  nurseNearby: boolean
  releaseMouse: () => void
  /** Devolve os controles da vila ao visitante. */
  resumeExploring: () => void
}

/** Liga a visita às teclas da exploração e à captura do mouse. */
export function useClinicTour({ mode, nurseNearby, releaseMouse, resumeExploring }: ClinicTourOptions) {
  const [visit, dispatch] = useReducer(visitReducer, initialVisit)
  const { place, hasBook } = visit
  const away = place.at === 'away'

  useEffect(() => {
    if (mode !== 'exploring' || !away) return
    const interact = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const start = (type: 'talk' | 'openBook') => {
        dispatch({ type })
        releaseMouse()
      }
      if (event.code === 'KeyE' && nurseNearby) start('talk')
      if (event.code === 'KeyL' && hasBook) start('openBook')
    }
    window.addEventListener('keydown', interact)
    return () => window.removeEventListener('keydown', interact)
  }, [mode, away, nurseNearby, hasBook, releaseMouse])

  /** Encaminha a escolha do visitante. Quando ela encerra a visita, a exploração continua no mesmo gesto. */
  const act = (action: VisitAction) => {
    dispatch(action)
    if (!away && visitReducer(visit, action).place.at === 'away') resumeExploring()
  }
  /** Fecha tudo sem voltar a explorar, para quando a vila sai da tela. */
  const interrupt = useCallback(() => dispatch({ type: 'leave' }), [])

  return { visit, act, interrupt }
}
