import { describe, expect, test } from 'vitest'
import * as clinicBook from './clinicagent/book.ts'
import * as clinicQuestions from './clinicagent/questions.ts'
import * as clinicTour from './clinicagent/tour.ts'
import { tourLines as foremanLines } from './fitness/talk.ts'
import type { TourContent } from './guidedTour.ts'
import * as pfmBook from './pfm/book.ts'
import * as pfmQuestions from './pfm/questions.ts'
import * as pfmTour from './pfm/tour.ts'
import { profile } from './profile.ts'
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
      ...farewellLines.map(({ text }) => text),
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
    const repository = project && project.kind !== 'construction' ? project.repository : ''
    expect(chapters.at(-1)?.links?.[0]?.href).toBe(repository)
  })

  test('a despedida e o livro terminam com os contatos do Lucas', () => {
    for (const links of [farewellLines.at(-1)?.links, chapters.at(-1)?.links]) {
      expect(links?.slice(-3).map(({ href }) => href)).toEqual([`mailto:${profile.email}`, profile.github, profile.linkedin])
    }
  })
})

describe('precisão do conteúdo do ClinicAgent', () => {
  const { tourLines, questions, farewellLines, chapters } = { ...clinicTour, ...clinicQuestions, ...clinicBook }
  const visit = [...tourLines.flatMap(({ text, aside }) => [text, ...(aside?.answer ?? [])]), ...farewellLines.map(({ text }) => text)]
  const book = chapters.flatMap(({ lead, paragraphs }) => [lead, ...paragraphs])
  const sentences = [...visit, ...book, ...questions.flatMap(({ answer }) => answer)].flatMap((text) => text.split(/(?<=[.!?])\s+/))

  /** O que o projeto não tem. Citar é permitido, desde que a frase diga que não existe. */
  test.each([
    ['integração com o WhatsApp', /whatsapp/i],
    ['tela pública de conversa', /(tela|interface|página)\b.*\b(conversa|chat)|vers[ãõ]\S+ pública/i],
    ['aviso automático à equipe', /(avis|notific|alert)\S*.*\bequipe|\bequipe\b.*(avisad|notificad|alertad)/i],
    ['envio de lembretes', /lembrete.*(envi|mensage)/i],
  ])('não apresenta como disponível: %s', (_, topic) => {
    for (const sentence of sentences.filter((text) => topic.test(text))) expect(sentence).toMatch(/\b(não|nem|sem)\b/i)
  })

  test('não promete funcionalidades futuras', () => {
    const promise = /próxim[oa]s? (passo|etapa)|por vir|em breve|futuramente|o plano é|ainda não|ainda falta|ainda há o que/i
    expect(sentences.filter((sentence) => promise.test(sentence))).toEqual([])
  })

  test('a visita e o livro dizem que a conversa funciona em um ambiente de demonstração', () => {
    for (const texts of [visit, book]) expect(texts.some((text) => /ambiente de demonstração/i.test(text))).toBe(true)
  })
})

test('a primeira fala de cada guia apresenta o projeto, e não a construção da vila', () => {
  expect(pfmTour.tourLines[0]?.text).toBe(
    'Ah, uma visita! Que bom receber você. Este é o PFM, um projeto de gestão financeira pessoal criado pelo Lucas Domingos.',
  )
  expect(clinicTour.tourLines[0]?.text).toContain('Este é o ClinicAgent, um projeto')
})

test('o mestre de obras diz em poucas falas que a academia ainda não está pronta', () => {
  expect(foremanLines).toHaveLength(4)
  for (const { text } of foremanLines) expect(text.length, text).toBeLessThanOrEqual(200)
  expect(foremanLines.map(({ text }) => text).join(' ')).toMatch(/Estamos levantando.*Ainda tem bastante trabalho.*entrada continua fechada.*o Fitness, um projeto.*ainda em construção/)
  expect(foremanLines.at(-1)?.links?.map(({ href }) => href)).toEqual([`mailto:${profile.email}`, profile.github, profile.linkedin])
})

test('só o Fitness está em construção; ClinicAgent e PFM continuam concluídos', () => {
  expect(projects.map(({ id, kind }) => [id, kind])).toEqual([
    ['clinicagent', 'finished'],
    ['pfm', 'finished'],
    ['fitness', 'construction'],
  ])
})
