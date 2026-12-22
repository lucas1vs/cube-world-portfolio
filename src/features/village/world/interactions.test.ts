import { expect, test } from 'vitest'
import { isGuide } from '../../guided-tour/guides.ts'
import { NPC_RADIUS } from '../../npcs/behavior.ts'
import { PLAYER } from '../../player/movement.ts'
import { talkerNear } from './interactions.ts'
import { SPAWN } from './layout.ts'
import { RESIDENTS } from './residents.ts'

test('só os guias conversam, e só de perto', () => {
  const touching = PLAYER.radius + NPC_RADIUS
  for (const { id, at } of RESIDENTS) {
    const guide = isGuide(id)
    expect(talkerNear(at[0] + touching, at[1])).toBe(guide ? id : null)
    if (guide) expect(talkerNear(at[0] + 5, at[1])).toBeNull()
  }
  expect(talkerNear(...SPAWN.at)).toBeNull()
})
