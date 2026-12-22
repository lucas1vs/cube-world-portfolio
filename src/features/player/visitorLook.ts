import { isAdventurer, type AdventurerId } from './roster.ts'

/** O que o visitante escolhe antes de entrar. Vale até a página ser recarregada. */
export interface VisitorLook {
  adventurer: AdventurerId
  nickname: string
}

export const INITIAL_LOOK: VisitorLook = { adventurer: 'knight', nickname: '' }

/** Cabe em uma linha acima do personagem, mesmo com a câmera perto. */
export const NICKNAME_LIMIT = 16

/** Tira caracteres invisíveis e espaços repetidos ou nas pontas. */
export const normalizeNickname = (text: string) =>
  text
    .replace(/\s+/gu, ' ')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .trim()

/** Motivo da recusa, pronto para mostrar ao visitante, ou `null` se o apelido vale. */
export function nicknameProblem(text: string): string | null {
  const nickname = normalizeNickname(text)
  if (nickname === '') return 'Diga como quer ser chamado na vila.'
  if (!/[\p{L}\p{N}]/u.test(nickname)) return 'Use pelo menos uma letra ou um número.'
  if (nickname.length > NICKNAME_LIMIT) return `Use no máximo ${NICKNAME_LIMIT} caracteres.`
  return null
}

/** Escolha pronta para entrar na vila, ou `null` se falta algo. */
export function confirmLook({ adventurer, nickname }: { adventurer: string; nickname: string }): VisitorLook | null {
  if (!isAdventurer(adventurer) || nicknameProblem(nickname)) return null
  return { adventurer, nickname: normalizeNickname(nickname) }
}
