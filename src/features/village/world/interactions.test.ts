import { expect, test } from 'vitest'
import { isSpeaker } from '../../guided-tour/guides.ts'
import { NPC_RADIUS } from '../../npcs/behavior.ts'
import { PLAYER } from '../../player/movement.ts'
import { talkerNear } from './interactions.ts'
import { SITE_GATE, SPAWN } from './layout.ts'
import { RESIDENTS } from './residents.ts'

test('só os guias e o mestre de obras conversam, e só de perto', () => {
  const touching = PLAYER.radius + NPC_RADIUS
  for (const { id, at } of RESIDENTS) {
    const speaker = isSpeaker(id)
    expect(talkerNear(at[0] + touching, at[1])).toBe(speaker ? id : null)
    if (speaker) expect(talkerNear(at[0] + 5, at[1])).toBeNull()
  }
  expect(talkerNear(...SPAWN.at)).toBeNull()
})

test('da cerca da obra não se conversa com os trabalhadores, só com o mestre junto ao portão', () => {
  for (let x = 7; x <= 23; x += 0.5) expect([null, 'foreman']).toContain(talkerNear(x, -0.45))
  expect(talkerNear(SITE_GATE.at[0] + 0.5, 0.4)).toBe('foreman')
})
