import { describe, expect, test } from 'vitest'
import * as clinicBook from './clinicagent/book.ts'
import * as clinicQuestions from './clinicagent/questions.ts'
import * as clinicTour from './clinicagent/tour.ts'
import type { TourContent } from './guidedTour.ts'
import * as pfmBook from './pfm/book.ts'
import * as pfmQuestions from './pfm/questions.ts'
import * as pfmTour from './pfm/tour.ts'
import { projects } from './projects.ts'

const tours: { id: string; content: TourContent }[] = [
  { id: 'clinicagent', content: { ...clinicTour, ...clinicQuestions, ...clinicBook } },
  { id: 'pfm', content: { ...pfmTour, ...pfmQuestions, ...pfmBook } },
]

describe.each(tours)('conteúdo da visita: $id', ({ id, content }) => {
  const { tourLines, questions, questionsIntro, greetings, farewellLines, chapters } = content

  test('cada fala cabe na caixa de conversa', () => {
    const speech = [
      ...tourLines.flatMap(({ text, aside }) => [text, ...(aside?.answer ?? [])]),
      ...questions.flatMap(({ answer }) => answer),
      ...Object.values(questionsIntro),
      ...Object.values(greetings),
      ...farewellLines,
    ]
    for (const text of speech) expect(text.length, text).toBeLessThanOrEqual(200)
  })

  test('as perguntas opcionais são poucas e as finais são no máximo cinco', () => {
    expect(tourLines.filter(({ aside }) => aside).length).toBeLessThanOrEqual(4)
    expect(questions.length).toBeLessThanOrEqual(5)
  })

  test('os capítulos têm uma ideia central e parágrafos curtos, sem blocos densos', () => {
    for (const { title, lead, paragraphs } of chapters) {
      expect(lead.length, title).toBeLessThanOrEqual(80)
      expect(paragraphs.length, title).toBeGreaterThanOrEqual(3)
      expect(paragraphs.join('').length, title).toBeLessThanOrEqual(900)
      for (const paragraph of paragraphs) expect(paragraph.length, paragraph).toBeLessThanOrEqual(290)
    }
  })

  test('o livro tem os nove capítulos e aponta para o repositório do projeto', () => {
    expect(chapters).toHaveLength(9)
    const project = projects.find((candidate) => candidate.id === id)
    const repository = project && project.kind !== 'idea' ? project.repository : ''
    expect(chapters.at(-1)?.links?.[0]?.href).toBe(repository)
  })
})
