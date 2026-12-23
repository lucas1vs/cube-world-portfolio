import { expect, test } from 'vitest'
import { groupByArea } from './areas.ts'
import type { Placement } from './layout.ts'
import { forestTrees, grassTufts } from './vegetation.ts'

test('cada cópia fica em exatamente um grupo, sem mudar de lugar', () => {
  for (const placements of [grassTufts(), forestTrees().oak]) {
    const groups = groupByArea(placements)
    expect(groups.length).toBeGreaterThan(1)
    expect(groups.flat()).toHaveLength(placements.length)
    expect(new Set(groups.flat())).toEqual(new Set(placements))
  }
})

test('junta o que está perto e separa o que está longe, dos dois lados do zero', () => {
  const [near, beside, far]: [Placement, Placement, Placement] = [{ at: [-3, -3] }, { at: [-5, -1] }, { at: [3, 3] }]
  expect(groupByArea([near, far, beside])).toEqual([[near, beside], [far]])
})
