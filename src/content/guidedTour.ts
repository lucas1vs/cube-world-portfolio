/** Formato do conteúdo das conversas da vila. Cada projeto traz os próprios textos em `content/<projeto>/`. */

export interface ContentLink {
  label: string
  href: string
}

export interface TalkLine {
  text: string
  /** Links mostrados junto da fala. */
  links?: readonly ContentLink[]
}

/** Conversa curta: só falas em sequência, sem perguntas nem livro. */
export interface TalkContent {
  tourLines: readonly TalkLine[]
}

export interface TourLine extends TalkLine {
  /** Escolha opcional desta fala. Quem não quiser responder ou perguntar só continua. */
  aside?: { question: string; answer: readonly string[] }
}

export interface Question {
  question: string
  answer: readonly string[]
}

export interface Chapter {
  title: string
  /** Ideia central do capítulo, em uma frase. */
  lead: string
  paragraphs: readonly string[]
  links?: readonly ContentLink[]
}

/** Visita guiada completa, com perguntas e um livro no fim. */
export interface TourContent {
  tourLines: readonly TourLine[]
  questions: readonly Question[]
  questionsIntro: { first: string; again: string }
  greetings: {
    /** Ao voltar antes de terminar a apresentação. */
    resume: string
    /** Ao voltar depois de receber o livro. */
    welcome: string
  }
  farewellLines: readonly TalkLine[]
  bookTitle: string
  chapters: readonly Chapter[]
}
