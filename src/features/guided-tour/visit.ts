import type { TalkContent, TourContent } from '../../content/guidedTour.ts'

/**
 * Onde o visitante está na visita. É sempre um único lugar: por isso o guia nunca fala
 * com o livro aberto, e fechar um passo é o mesmo que entrar no seguinte.
 */
export type Place =
  | { at: 'away' }
  /** Voltou antes de terminar: escolhe entre continuar e recomeçar. */
  | { at: 'resuming' }
  /** Voltou já com o livro. */
  | { at: 'welcoming' }
  | { at: 'tour'; line: number }
  /** Resposta à pergunta opcional da fala `line`. */
  | { at: 'aside'; line: number; reply: number }
  | { at: 'questions' }
  | { at: 'answer'; question: number; reply: number }
  | { at: 'farewell'; line: number }
  | { at: 'book' }

export interface VisitState {
  place: Place
  /** Fala da apresentação em que a visita continua. No fim dela, vale `tourLines.length`. */
  reached: number
  hasBook: boolean
  /** Perguntas finais já respondidas. */
  asked: readonly number[]
  /** Capítulo em que o livro abre. */
  chapter: number
}

export type VisitAction =
  /** Falar com o guia. */
  | { type: 'talk' }
  | { type: 'advance' }
  /** Fazer a pergunta opcional da fala atual. */
  | { type: 'askAside' }
  | { type: 'resume' }
  | { type: 'restart' }
  | { type: 'seeQuestions' }
  | { type: 'ask'; question: number }
  | { type: 'finishQuestions' }
  | { type: 'openBook' }
  | { type: 'turnTo'; chapter: number }
  /** Fecha o que estiver aberto e volta para a vila. */
  | { type: 'leave' }

export const initialVisit: VisitState = { place: { at: 'away' }, reached: 0, hasBook: false, asked: [], chapter: 0 }

/** Se a conversa é uma visita guiada, com perguntas e livro, ou só algumas falas. */
export const isTour = (content: TalkContent | TourContent): content is TourContent => 'chapters' in content

/** Uma ação que não vale no lugar atual é ignorada, então a visita nunca chega a um estado sem saída. */
export function visitReducer(content: TalkContent | TourContent, state: VisitState, action: VisitAction): VisitState {
  return isTour(content) ? tourReducer(content, state, action) : talkReducer(content, state, action)
}

/** Conversa curta: percorre as falas e se despede. Quem volta a ouve do começo. */
function talkReducer({ tourLines }: TalkContent, state: VisitState, action: VisitAction): VisitState {
  const { place } = state
  if (action.type === 'talk' && place.at === 'away') return { ...state, place: { at: 'tour', line: 0 } }
  if (place.at !== 'tour') return state
  if (action.type === 'leave') return { ...state, place: { at: 'away' } }
  if (action.type !== 'advance') return state
  return { ...state, place: place.line + 1 < tourLines.length ? { at: 'tour', line: place.line + 1 } : { at: 'away' } }
}

function tourReducer(content: TourContent, state: VisitState, action: VisitAction): VisitState {
  const { chapters, questions, tourLines } = content
  const { place } = state
  const go = (next: Place): VisitState => ({ ...state, place: next })
  /** Mostra uma fala da apresentação e a guarda como ponto de retorno. */
  const show = (line: number): VisitState => ({
    ...state,
    reached: line,
    place: line < tourLines.length ? { at: 'tour', line } : { at: 'questions' },
  })

  switch (action.type) {
    case 'talk':
      if (place.at !== 'away') return state
      if (state.hasBook) return go({ at: 'welcoming' })
      return state.reached === 0 || state.reached >= tourLines.length ? show(state.reached) : go({ at: 'resuming' })
    case 'advance':
      return advance(content, state, show, go)
    case 'askAside':
      return place.at === 'tour' && tourLines[place.line]?.aside ? go({ at: 'aside', line: place.line, reply: 0 }) : state
    case 'resume':
      return place.at === 'resuming' ? show(state.reached) : state
    case 'restart':
      return place.at === 'resuming' || place.at === 'welcoming' ? show(0) : state
    case 'seeQuestions':
      return place.at === 'welcoming' ? go({ at: 'questions' }) : state
    case 'ask':
      return place.at === 'questions' && questions[action.question]
        ? go({ at: 'answer', question: action.question, reply: 0 })
        : state
    case 'finishQuestions':
      if (place.at !== 'questions') return state
      // Quem já tem o livro não o recebe de novo.
      return go(state.hasBook ? { at: 'away' } : { at: 'farewell', line: 0 })
    case 'openBook':
      return state.hasBook && (place.at === 'away' || place.at === 'welcoming') ? go({ at: 'book' }) : state
    case 'turnTo':
      return place.at === 'book' && chapters[action.chapter] ? { ...state, chapter: action.chapter } : state
    case 'leave':
      return place.at === 'away' ? state : go({ at: 'away' })
  }
}

function advance(
  { farewellLines, questions, tourLines }: TourContent,
  state: VisitState,
  show: (line: number) => VisitState,
  go: (next: Place) => VisitState,
): VisitState {
  const { place } = state
  switch (place.at) {
    case 'tour':
      return show(place.line + 1)
    case 'aside': {
      const replies = tourLines[place.line]?.aside?.answer.length ?? 0
      return place.reply + 1 < replies ? go({ ...place, reply: place.reply + 1 }) : show(place.line + 1)
    }
    case 'answer': {
      const replies = questions[place.question]?.answer.length ?? 0
      if (place.reply + 1 < replies) return go({ ...place, reply: place.reply + 1 })
      const asked = state.asked.includes(place.question) ? state.asked : [...state.asked, place.question]
      return { ...state, asked, place: { at: 'questions' } }
    }
    case 'farewell':
      if (place.line + 1 < farewellLines.length) return go({ at: 'farewell', line: place.line + 1 })
      return { ...state, hasBook: true, chapter: 0, place: { at: 'book' } }
    default:
      return state
  }
}
