/** Formato do conteúdo de uma visita guiada. Cada projeto traz os próprios textos em `content/<projeto>/`. */

export interface TourLine {
  text: string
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
  links?: readonly { label: string; href: string }[]
}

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
  farewellLines: readonly string[]
  bookTitle: string
  chapters: readonly Chapter[]
}
