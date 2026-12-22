import { expect, test } from 'vitest'
import { NPC_RADIUS } from '../../npcs/behavior.ts'
import { PLAYER } from '../../player/movement.ts'
import { talkerNear } from './interactions.ts'
import { SPAWN } from './layout.ts'
import { RESIDENTS } from './residents.ts'

test('só a enfermeira conversa, e só de perto', () => {
  const touching = PLAYER.radius + NPC_RADIUS
  for (const { id, at } of RESIDENTS) expect(talkerNear(at[0] + touching, at[1])).toBe(id === 'nurse' ? 'nurse' : null)
  expect(talkerNear(...SPAWN.at)).toBeNull()
  const nurse = RESIDENTS.find(({ id }) => id === 'nurse')?.at ?? [0, 0]
  expect(talkerNear(nurse[0] + 5, nurse[1])).toBeNull()
})
