import { useCallback, useEffect, useReducer } from 'react'
import type { ExplorationMode } from '../player/useExploration.ts'
import { SPEAKER_IDS, type SpeakerId } from './guides.ts'
import { activeGuide, bookAtHand, initialTours, toursReducer } from './tours.ts'
import type { VisitAction } from './visit.ts'

interface GuidedToursOptions {
  mode: ExplorationMode
  /** Quem está ao alcance da conversa. */
  nearby: SpeakerId | null
  /** Solta os controles da vila durante a visita. */
  pauseExploring: () => void
  /** Devolve os controles da vila ao visitante. */
  resumeExploring: () => void
}

/** Liga as visitas às teclas e aos botões da exploração. */
export function useGuidedTours({ mode, nearby, pauseExploring, resumeExploring }: GuidedToursOptions) {
  const [tours, dispatch] = useReducer(toursReducer, initialTours)
  const active = activeGuide(tours)
  const book = bookAtHand(tours, nearby)

  const available = mode === 'exploring' && !active
  const start = useCallback(
    (guide: SpeakerId, type: 'talk' | 'openBook') => {
      dispatch({ guide, action: { type } })
      pauseExploring()
    },
    [pauseExploring],
  )
  /** Começa a conversa com quem está ao lado. Sem efeito longe de todos. */
  const talk = useCallback(() => {
    if (available && nearby) start(nearby, 'talk')
  }, [available, nearby, start])
  /** Abre o livro à mão. Sem efeito antes de receber o primeiro. */
  const read = useCallback(() => {
    if (available && book) start(book, 'openBook')
  }, [available, book, start])

  useEffect(() => {
    if (!available) return
    const interact = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'KeyE') talk()
      if (event.code === 'KeyL') read()
    }
    window.addEventListener('keydown', interact)
    return () => window.removeEventListener('keydown', interact)
  }, [available, talk, read])

  /** Encaminha a escolha do visitante. Quando ela encerra a visita, a exploração continua no mesmo gesto. */
  const act = (action: VisitAction) => {
    if (!active) return
    const next = { guide: active, action }
    dispatch(next)
    if (!activeGuide(toursReducer(tours, next))) resumeExploring()
  }
  /** Fecha tudo sem voltar a explorar, para quando a vila sai da tela. */
  const interrupt = useCallback(() => {
    for (const guide of SPEAKER_IDS) dispatch({ guide, action: { type: 'leave' } })
  }, [])

  return { visits: tours.visits, active, book, talk, read, act, interrupt }
}
