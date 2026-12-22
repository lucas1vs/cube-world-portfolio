import { describe, expect, test } from 'vitest'
import { currentSpeech } from './conversation.ts'
import { GUIDE_IDS, GUIDES } from './guides.ts'
import { initialVisit, visitReducer, type VisitAction, type VisitState } from './visit.ts'

describe.each(GUIDE_IDS)('visita: %s', (id) => {
  const { content } = GUIDES[id]
  const { chapters, farewellLines, questions, tourLines } = content
  const step = (state: VisitState, action: VisitAction) => visitReducer(content, state, action)
  const run = (state: VisitState, ...actions: VisitAction[]) => actions.reduce(step, state)
  const advance = (times: number): VisitAction[] => Array.from({ length: times }, () => ({ type: 'advance' }))

  const talking = run(initialVisit, { type: 'talk' })
  const atQuestions = run(talking, ...advance(tourLines.length))
  const withBook = run(atQuestions, { type: 'finishQuestions' }, ...advance(farewellLines.length))
  const firstAside = tourLines.findIndex(({ aside }) => aside)

  describe('apresentação', () => {
    test('começa na primeira fala, avança uma por vez e termina nas perguntas', () => {
      expect(talking.place).toEqual({ at: 'tour', line: 0 })
      expect(run(talking, ...advance(1)).place).toEqual({ at: 'tour', line: 1 })
      expect(atQuestions.place).toEqual({ at: 'questions' })
      expect(atQuestions.hasBook).toBe(false)
    })

    test('a pergunta opcional pode ser ignorada, e a resposta volta para a fala seguinte', () => {
      const line = run(talking, ...advance(firstAside))
      const next = { at: 'tour', line: firstAside + 1 }
      expect(run(line, { type: 'advance' }).place).toEqual(next)

      const asked = run(line, { type: 'askAside' })
      expect(asked.place).toEqual({ at: 'aside', line: firstAside, reply: 0 })
      expect(run(asked, ...advance(tourLines[firstAside]?.aside?.answer.length ?? 0)).place).toEqual(next)
    })

    test('uma fala sem pergunta opcional não aceita perguntar', () => {
      expect(run(talking, { type: 'askAside' })).toBe(talking)
    })

    test('quem sai no meio pode continuar de onde parou ou recomeçar', () => {
      const back = run(talking, ...advance(5), { type: 'leave' }, { type: 'talk' })
      expect(back.place).toEqual({ at: 'resuming' })
      expect(run(back, { type: 'resume' }).place).toEqual({ at: 'tour', line: 5 })
      expect(run(back, { type: 'restart' }).place).toEqual({ at: 'tour', line: 0 })
    })

    test('quem sai durante uma resposta opcional volta para a mesma fala', () => {
      const left = run(talking, ...advance(firstAside), { type: 'askAside' }, { type: 'leave' }, { type: 'talk' }, { type: 'resume' })
      expect(left.place).toEqual({ at: 'tour', line: firstAside })
    })

    test('quem sai nas perguntas ou na despedida volta para as perguntas, ainda sem o livro', () => {
      for (const state of [atQuestions, run(atQuestions, { type: 'finishQuestions' })]) {
        const back = run(state, { type: 'leave' }, { type: 'talk' })
        expect(back.place).toEqual({ at: 'questions' })
        expect(back.hasBook).toBe(false)
      }
    })
  })

  describe('perguntas finais', () => {
    test.each(questions.map(({ question, answer }, index) => ({ question, answer, index })))(
      'responde e volta para a seleção: $question',
      ({ answer, index }) => {
        const asked = run(atQuestions, { type: 'ask', question: index })
        expect(asked.place).toEqual({ at: 'answer', question: index, reply: 0 })
        const back = run(asked, ...advance(answer.length))
        expect(back.place).toEqual({ at: 'questions' })
        expect(back.asked).toEqual([index])
      },
    )

    test('uma pergunta pode ser repetida e uma inexistente é ignorada', () => {
      const again: VisitAction[] = [{ type: 'ask', question: 0 }, ...advance(questions[0]?.answer.length ?? 0)]
      expect(run(atQuestions, ...again, ...again).asked).toEqual([0])
      expect(run(atQuestions, { type: 'ask', question: questions.length })).toBe(atQuestions)
    })

    test('dá para seguir para a despedida sem perguntar nada', () => {
      expect(run(atQuestions, { type: 'finishQuestions' }).place).toEqual({ at: 'farewell', line: 0 })
    })
  })

  describe('livro', () => {
    test('só é entregue no fim da despedida, que se fecha no mesmo passo', () => {
      expect(run(atQuestions, { type: 'openBook' })).toBe(atQuestions)
      expect(run(initialVisit, { type: 'openBook' })).toBe(initialVisit)
      expect(withBook.place).toEqual({ at: 'book' })
      expect(withBook.hasBook).toBe(true)
    })

    test('reabre no mesmo capítulo, pela vila ou pelo guia, sem repetir a apresentação', () => {
      const closed = run(withBook, { type: 'turnTo', chapter: 3 }, { type: 'leave' })
      expect(closed.place).toEqual({ at: 'away' })
      for (const path of [[{ type: 'openBook' }], [{ type: 'talk' }, { type: 'openBook' }]] satisfies VisitAction[][]) {
        expect(run(closed, ...path)).toMatchObject({ place: { at: 'book' }, chapter: 3 })
      }
    })

    test('não vira além do primeiro e do último capítulo, nem fechado', () => {
      expect(run(withBook, { type: 'turnTo', chapter: -1 })).toBe(withBook)
      expect(run(withBook, { type: 'turnTo', chapter: chapters.length })).toBe(withBook)
      const closed = run(withBook, { type: 'leave' })
      expect(run(closed, { type: 'turnTo', chapter: 2 })).toBe(closed)
    })

    test('quem já tem o livro pode rever a visita e perguntar, e termina de volta na vila', () => {
      const welcomed = run(withBook, { type: 'leave' }, { type: 'talk' })
      expect(welcomed.place).toEqual({ at: 'welcoming' })
      expect(run(welcomed, { type: 'seeQuestions' }, { type: 'finishQuestions' }).place).toEqual({ at: 'away' })
      const reviewed = run(welcomed, { type: 'restart' }, ...advance(tourLines.length), { type: 'finishQuestions' })
      expect(reviewed).toMatchObject({ place: { at: 'away' }, hasBook: true })
    })
  })

  test('nenhum caminho fica preso: todo estado alcançável tem saída, e o guia se cala com o livro aberto', () => {
    const actions: VisitAction[] = [
      { type: 'talk' },
      { type: 'advance' },
      { type: 'askAside' },
      { type: 'resume' },
      { type: 'restart' },
      { type: 'seeQuestions' },
      ...questions.map((_, question) => ({ type: 'ask', question }) as const),
      { type: 'finishQuestions' },
      { type: 'openBook' },
      { type: 'leave' },
    ]
    // A ordem e o conjunto das perguntas já feitas não mudam o caminho, então ficam fora da chave.
    const key = ({ place, reached, hasBook }: VisitState) => JSON.stringify([place, reached, hasBook])
    const seen = new Map([[key(initialVisit), initialVisit]])
    for (const state of seen.values()) {
      for (const action of actions) {
        const next = step(state, action)
        if (!seen.has(key(next))) seen.set(key(next), next)
      }
      const { at } = state.place
      const speech = currentSpeech(content, state)
      expect(speech === null).toBe(at === 'away' || at === 'book')
      if (speech) {
        expect(speech.text).not.toBe('')
        if (speech.next) expect(step(state, { type: 'advance' })).not.toBe(state)
        else expect(speech.choices.length).toBeGreaterThan(0)
        for (const { action } of speech.choices) expect(step(state, action)).not.toBe(state)
      }
      if (at !== 'away') expect(step(state, { type: 'leave' }).place).toEqual({ at: 'away' })
    }
    expect(new Set([...seen.values()].map(({ place }) => place.at)).size).toBe(9)
  })
})
