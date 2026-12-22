import { GUIDE_IDS, GUIDES, type GuideId } from './guides.ts'
import { initialVisit, visitReducer, type VisitAction, type VisitState } from './visit.ts'

/** Todas as visitas da vila. Cada uma tem o próprio estado, e só uma pode estar aberta por vez. */
export interface ToursState {
  visits: Readonly<Record<GuideId, VisitState>>
  /** Último livro aberto: é ele que a tecla L reabre longe dos guias. */
  lastBook: GuideId | null
}

export interface ToursAction {
  guide: GuideId
  action: VisitAction
}

export const initialTours: ToursState = { visits: { nurse: initialVisit, banker: initialVisit }, lastBook: null }

/** Com quem o visitante está agora, conversando ou lendo. */
export const activeGuide = ({ visits }: ToursState) => GUIDE_IDS.find((id) => visits[id].place.at !== 'away') ?? null

/** Livro que a tecla L abre: o do guia ao lado, se já foi entregue, ou o último lido. */
export const bookAtHand = ({ visits, lastBook }: ToursState, nearby: GuideId | null) =>
  nearby && visits[nearby].hasBook ? nearby : lastBook

/** Encaminha a ação para uma visita. Enquanto outra estiver aberta, nada acontece. */
export function toursReducer(state: ToursState, { guide, action }: ToursAction): ToursState {
  const active = activeGuide(state)
  if (active && active !== guide) return state
  const visit = visitReducer(GUIDES[guide].content, state.visits[guide], action)
  if (visit === state.visits[guide]) return state
  return {
    visits: { ...state.visits, [guide]: visit },
    lastBook: visit.place.at === 'book' ? guide : state.lastBook,
  }
}
