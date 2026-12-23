import { expect, test } from 'vitest'
import { GUIDE_IDS, GUIDES, SPEAKERS, type GuideId } from './guides.ts'
import { activeGuide, bookAtHand, initialTours, toursReducer, type ToursState } from './tours.ts'
import { initialVisit, type VisitAction } from './visit.ts'

const act = (state: ToursState, guide: GuideId, ...actions: VisitAction[]) =>
  actions.reduce((current, action) => toursReducer(current, { guide, action }), state)
const advance = (times: number): VisitAction[] => Array.from({ length: times }, () => ({ type: 'advance' }))

/** Faz a visita inteira, até fechar o livro recebido. */
const complete = (state: ToursState, guide: GuideId) => {
  const { tourLines, farewellLines } = GUIDES[guide].content
  const reading = act(state, guide, { type: 'talk' }, ...advance(tourLines.length), { type: 'finishQuestions' }, ...advance(farewellLines.length))
  return act(reading, guide, { type: 'leave' })
}
const other = (guide: GuideId): GuideId => (guide === 'nurse' ? 'banker' : 'nurse')

test.each(GUIDE_IDS)('o que acontece na visita de um guia não muda a do outro: %s', (guide) => {
  const midway = act(initialTours, other(guide), { type: 'talk' }, ...advance(3), { type: 'leave' })
  const before = midway.visits[other(guide)]
  const done = complete(midway, guide)
  expect(done.visits[guide].hasBook).toBe(true)
  expect(done.visits[other(guide)]).toBe(before)
  expect(before).toEqual({ ...initialVisit, reached: 3 })
})

test('com uma visita aberta, ações da outra são ignoradas', () => {
  const talking = act(initialTours, 'banker', { type: 'talk' })
  expect(activeGuide(talking)).toBe('banker')
  expect(act(talking, 'nurse', { type: 'talk' }, { type: 'leave' })).toBe(talking)
  expect(activeGuide(act(talking, 'banker', { type: 'leave' }))).toBeNull()
})

test('L abre o último livro lido, ou o do guia ao lado se ele já entregou o seu', () => {
  expect(bookAtHand(initialTours, 'banker')).toBeNull()
  const one = complete(initialTours, 'nurse')
  expect(bookAtHand(one, null)).toBe('nurse')
  expect(bookAtHand(one, 'banker')).toBe('nurse')

  const both = complete(one, 'banker')
  expect(bookAtHand(both, null)).toBe('banker')
  expect(bookAtHand(both, 'nurse')).toBe('nurse')
  const reread = act(both, 'nurse', { type: 'openBook' }, { type: 'turnTo', chapter: 4 }, { type: 'leave' })
  expect(bookAtHand(reread, null)).toBe('nurse')
  expect([reread.visits.nurse.chapter, reread.visits.banker.chapter]).toEqual([4, 0])
})

test('a conversa curta termina sozinha, não entrega livro e não muda as visitas', () => {
  const midway = act(initialTours, 'nurse', { type: 'talk' }, ...advance(3), { type: 'leave' })
  const lines = SPEAKERS.foreman.content.tourLines.length
  const talk = (...actions: VisitAction[]) =>
    actions.reduce((state, action) => toursReducer(state, { guide: 'foreman', action }), midway)

  expect(activeGuide(talk({ type: 'talk' }, ...advance(lines - 1)))).toBe('foreman')
  const done = talk({ type: 'talk' }, ...advance(lines))
  expect(done).toEqual(midway)
  expect(bookAtHand(done, 'foreman')).toBeNull()
  for (const type of ['askAside', 'resume', 'restart', 'seeQuestions', 'finishQuestions', 'openBook'] as const) {
    const talking = talk({ type: 'talk' })
    expect(toursReducer(talking, { guide: 'foreman', action: { type } })).toBe(talking)
  }
})
