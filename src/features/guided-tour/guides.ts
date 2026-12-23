import * as clinicBook from '../../content/clinicagent/book.ts'
import * as clinicQuestions from '../../content/clinicagent/questions.ts'
import * as clinicTour from '../../content/clinicagent/tour.ts'
import * as fitnessTalk from '../../content/fitness/talk.ts'
import type { TalkContent, TourContent } from '../../content/guidedTour.ts'
import * as pfmBook from '../../content/pfm/book.ts'
import * as pfmQuestions from '../../content/pfm/questions.ts'
import * as pfmTour from '../../content/pfm/tour.ts'
import type { BookProps } from '../book/Book.tsx'
import type { NpcId } from '../npcs/models.ts'
import bankerPortrait from './banker-portrait.svg'
import foremanPortrait from './foreman-portrait.svg'
import nursePortrait from './nurse-portrait.svg'

interface Speaker {
  /** Nome mostrado na caixa de conversa. */
  name: string
  /** Aviso da tecla E ao chegar perto. */
  invitation: string
  portrait: string
  content: TalkContent
}

/** Quem conversa e, no fim, entrega o livro de um projeto. */
interface Guide extends Speaker {
  project: string
  cover: BookProps['cover']
  content: TourContent
}

/** Moradores que apresentam um projeto. Uma nova visita é um conteúdo e mais uma entrada aqui. */
export const GUIDES = {
  nurse: {
    name: 'Enfermeira',
    invitation: 'Conversar com a enfermeira',
    portrait: nursePortrait,
    project: 'ClinicAgent',
    cover: 'red',
    content: { ...clinicTour, ...clinicQuestions, ...clinicBook },
  },
  banker: {
    name: 'Banqueiro',
    invitation: 'Conversar com o banqueiro',
    portrait: bankerPortrait,
    project: 'PFM',
    cover: 'ledger',
    content: { ...pfmTour, ...pfmQuestions, ...pfmBook },
  },
} as const satisfies Partial<Record<NpcId, Guide>>

/** Todos os que conversam: os guias e quem só troca algumas falas. */
export const SPEAKERS = {
  ...GUIDES,
  foreman: {
    name: 'Mestre de obras',
    invitation: 'Conversar com o mestre de obras',
    portrait: foremanPortrait,
    content: fitnessTalk,
  },
} as const satisfies Partial<Record<NpcId, Speaker | Guide>>

export type SpeakerId = keyof typeof SPEAKERS
export const SPEAKER_IDS: readonly SpeakerId[] = ['nurse', 'banker', 'foreman']

export const isSpeaker = (id: NpcId | null): id is SpeakerId => id !== null && id in SPEAKERS

export type GuideId = keyof typeof GUIDES
export const GUIDE_IDS: readonly GuideId[] = ['nurse', 'banker']

export const isGuide = (id: NpcId | null): id is GuideId => id !== null && id in GUIDES
