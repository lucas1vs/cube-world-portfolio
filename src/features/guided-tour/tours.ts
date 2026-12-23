import { isGuide, SPEAKER_IDS, SPEAKERS, type GuideId, type SpeakerId } from './guides.ts'
import { initialVisit, visitReducer, type VisitAction, type VisitState } from './visit.ts'

/** Todas as conversas da vila. Cada uma tem o próprio estado, e só uma pode estar aberta por vez. */
export interface ToursState {
  visits: Readonly<Record<SpeakerId, VisitState>>
  /** Último livro aberto: é ele que a tecla L reabre longe dos guias. */
  lastBook: GuideId | null
}

export interface ToursAction {
  /** Com quem: um guia ou alguém que só conversa. */
  guide: SpeakerId
  action: VisitAction
}

export const initialTours: ToursState = { visits: { nurse: initialVisit, banker: initialVisit, foreman: initialVisit }, lastBook: null }

/** Com quem o visitante está agora, conversando ou lendo. */
export const activeGuide = ({ visits }: ToursState) => SPEAKER_IDS.find((id) => visits[id].place.at !== 'away') ?? null

/** Livro que a tecla L abre: o do guia ao lado, se já foi entregue, ou o último lido. */
export const bookAtHand = ({ visits, lastBook }: ToursState, nearby: SpeakerId | null) =>
  isGuide(nearby) && visits[nearby].hasBook ? nearby : lastBook

/** Encaminha a ação para uma visita. Enquanto outra estiver aberta, nada acontece. */
export function toursReducer(state: ToursState, { guide, action }: ToursAction): ToursState {
  const active = activeGuide(state)
  if (active && active !== guide) return state
  const visit = visitReducer(SPEAKERS[guide].content, state.visits[guide], action)
  if (visit === state.visits[guide]) return state
  return {
    visits: { ...state.visits, [guide]: visit },
    lastBook: visit.place.at === 'book' && isGuide(guide) ? guide : state.lastBook,
  }
}
