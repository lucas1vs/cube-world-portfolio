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
  for (const text of speech) expect(text.length, text).toBeLessThanOrEqual(230)
})

test('as perguntas opcionais são poucas e as finais são no máximo cinco', () => {
  expect(tourLines.filter(({ aside }) => aside).length).toBeLessThanOrEqual(4)
  expect(questions.length).toBeLessThanOrEqual(5)
})

test('o livro tem os nove capítulos, em texto corrido, e aponta para o repositório do projeto', () => {
  expect(chapters).toHaveLength(9)
  for (const { title, paragraphs } of chapters) expect(paragraphs.length, title).toBeGreaterThanOrEqual(3)
  const project = projects.find(({ id }) => id === 'clinicagent')
  const repository = project?.kind === 'active' ? project.repository : ''
  expect(chapters.at(-1)?.links?.[0]?.href).toBe(repository)
})
