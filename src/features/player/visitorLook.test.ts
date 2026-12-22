import { expect, test } from 'vitest'
import { confirmLook, NICKNAME_LIMIT, nicknameProblem, normalizeNickname } from './visitorLook.ts'

test('aceita nomes comuns, com acento, número e espaço no meio', () => {
  for (const name of ['Lu', 'João', 'Ana 7', "D'Ávila", 'ユキ', 'x'.repeat(NICKNAME_LIMIT)]) expect(nicknameProblem(name), name).toBeNull()
})

test('recusa apelido vazio, só com espaços ou caracteres invisíveis, sem letra nem número, ou longo demais', () => {
  for (const name of ['', '   ', '\t\n', '\u200b\u200b', '\u00a0', '---', 'x'.repeat(NICKNAME_LIMIT + 1)])
    expect(nicknameProblem(name), JSON.stringify(name)).not.toBeNull()
})

test('espaços sobrando não contam no limite nem aparecem na vila', () => {
  const padded = `  ${'x'.repeat(NICKNAME_LIMIT)}  `
  expect(nicknameProblem(padded)).toBeNull()
  expect(normalizeNickname('  Lia   da  Mata ')).toBe('Lia da Mata')
})

test('só confirma com um personagem do elenco e um apelido válido', () => {
  expect(confirmLook({ adventurer: 'mage', nickname: ' Lucas ' })).toEqual({ adventurer: 'mage', nickname: 'Lucas' })
  expect(confirmLook({ adventurer: 'mage', nickname: ' ' })).toBeNull()
  expect(confirmLook({ adventurer: 'dragon', nickname: 'Lucas' })).toBeNull()
  expect(confirmLook({ adventurer: '', nickname: 'Lucas' })).toBeNull()
})
