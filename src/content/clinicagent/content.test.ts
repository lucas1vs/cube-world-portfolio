import { expect, test } from 'vitest'
import { projects } from '../projects.ts'
import { chapters } from './book.ts'
import { questions, questionsIntro } from './questions.ts'
import { farewellLines, greetings, tourLines } from './tour.ts'

const speech = [
  ...tourLines.flatMap(({ text, aside }) => [text, ...(aside?.answer ?? [])]),
  ...questions.flatMap(({ answer }) => answer),
  ...Object.values(questionsIntro),
  ...Object.values(greetings),
  ...farewellLines,
]

test('cada fala cabe na caixa de conversa', () => {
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
  const project = projects.find(({ id }) => id === 'clinicagent')
  const repository = project?.kind === 'active' ? project.repository : ''
  expect(chapters.at(-1)?.links?.[0]?.href).toBe(repository)
})
