import { questions, questionsIntro } from '../../content/clinicagent/questions.ts'
import { farewellLines, greetings, tourLines } from '../../content/clinicagent/tour.ts'
import type { VisitAction, VisitState } from './visit.ts'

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
  choices: readonly Choice[]
  /** Nome do botão que avança. Sem ele, é preciso escolher uma das opções. */
  next?: string
}

const NEXT = 'Continuar'
const goodbye: Choice = { label: 'Até logo', action: { type: 'leave' } }

/** O que a enfermeira diz no momento atual, ou `null` quando ela não está falando. */
export function currentSpeech({ place, asked, hasBook }: VisitState): Speech | null {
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
        text: farewellLines[place.line] ?? '',
        choices: [],
        next: place.line === farewellLines.length - 1 ? 'Receber o livro' : NEXT,
      }
  }
}
