import type { ContentLink, TalkContent, TourContent } from '../../content/guidedTour.ts'
import { isTour, type VisitAction, type VisitState } from './visit.ts'

export interface Choice {
  label: string
  action: VisitAction
  /** Assunto já visto. Pode ser escolhido de novo. */
  seen?: boolean
}

export interface Speech {
  /** Muda a cada fala, mesmo que o texto se repita. */
  id: string
  text: string
  /** Endereços citados na fala. */
  links?: readonly ContentLink[] | undefined
  choices: readonly Choice[]
  /** Nome do botão que avança. Sem ele, é preciso escolher uma das opções. */
  next?: string
}

const NEXT = 'Continuar'
const goodbye: Choice = { label: 'Até logo', action: { type: 'leave' } }

/** O que o morador diz no momento atual, ou `null` quando ele não está falando. */
export function currentSpeech(content: TalkContent | TourContent, visit: VisitState): Speech | null {
  if (isTour(content)) return tourSpeech(content, visit)
  if (visit.place.at !== 'tour') return null
  const { line } = visit.place
  return {
    id: `talk-${line}`,
    text: content.tourLines[line]?.text ?? '',
    links: content.tourLines[line]?.links,
    choices: [],
    next: line === content.tourLines.length - 1 ? goodbye.label : NEXT,
  }
}

function tourSpeech(
  { farewellLines, greetings, questions, questionsIntro, tourLines }: TourContent,
  { place, asked, hasBook }: VisitState,
): Speech | null {
  switch (place.at) {
    case 'away':
    case 'book':
      return null
    case 'resuming':
      return {
        id: 'resuming',
        text: greetings.resume,
        choices: [
          { label: 'Continuar a visita', action: { type: 'resume' } },
          { label: 'Começar de novo', action: { type: 'restart' } },
          goodbye,
        ],
      }
    case 'welcoming':
      return {
        id: 'welcoming',
        text: greetings.welcome,
        choices: [
          { label: 'Abrir o livro', action: { type: 'openBook' } },
          { label: 'Fazer uma pergunta', action: { type: 'seeQuestions' } },
          { label: 'Rever a apresentação', action: { type: 'restart' } },
          goodbye,
        ],
      }
    case 'tour': {
      const line = tourLines[place.line]
      return {
        id: `tour-${place.line}`,
        text: line?.text ?? '',
        links: line?.links,
        choices: line?.aside ? [{ label: line.aside.question, action: { type: 'askAside' } }] : [],
        next: NEXT,
      }
    }
    case 'aside':
      return {
        id: `aside-${place.line}-${place.reply}`,
        text: tourLines[place.line]?.aside?.answer[place.reply] ?? '',
        choices: [],
        next: NEXT,
      }
    case 'questions':
      return {
        id: `questions-${asked.length}`,
        text: asked.length === 0 && !hasBook ? questionsIntro.first : questionsIntro.again,
        choices: [
          ...questions.map(({ question }, index) => ({
            label: question,
            action: { type: 'ask', question: index } as const,
            seen: asked.includes(index),
          })),
          { label: 'Por enquanto é só', action: { type: 'finishQuestions' } },
        ],
      }
    case 'answer':
      return {
        id: `answer-${place.question}-${place.reply}`,
        text: questions[place.question]?.answer[place.reply] ?? '',
        choices: [],
        next: NEXT,
      }
    case 'farewell':
      return {
        id: `farewell-${place.line}`,
        text: farewellLines[place.line]?.text ?? '',
        links: farewellLines[place.line]?.links,
        choices: [],
        next: place.line === farewellLines.length - 1 ? 'Receber o livro' : NEXT,
      }
  }
}
