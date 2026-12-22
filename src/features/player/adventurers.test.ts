import { expect, test } from 'vitest'
import { adventurerHeight, adventurerParts, ADVENTURERS } from './adventurers.ts'
import { CHARACTER_VOXEL } from './characterPart.ts'
import { ADVENTURER_PARTS } from './models/parts.ts'
import { ADVENTURER_ROSTER } from './roster.ts'

const ids = ADVENTURER_ROSTER.map(({ id }) => id)

test('há oito aventureiros, quatro homens e quatro mulheres, cada um com nome e modelo próprios', () => {
  expect(new Set(ids).size).toBe(8)
  expect(new Set(ADVENTURER_ROSTER.map(({ name }) => name)).size).toBe(8)
  for (const group of ['male', 'female']) expect(ADVENTURER_ROSTER.filter((entry) => entry.group === group)).toHaveLength(4)
  expect(Object.keys(ADVENTURERS).sort()).toEqual([...ids].sort())
})

test.each(ids)('%s tem todas as partes, apoia os pés no chão e cabe na escala da vila', (id) => {
  const parts = adventurerParts(id)
  for (const name of ADVENTURER_PARTS) expect(parts[name].geometry.index?.count, name).toBeGreaterThan(0)
  expect(parts.leftFoot.position[1]).toBe(0)
  expect(parts.rightFoot.position[1]).toBe(0)
  // Do topo da cabeça, em 20 blocos, até o maior chapéu.
  expect(adventurerHeight(id)).toBeGreaterThan(20 * CHARACTER_VOXEL)
  expect(adventurerHeight(id)).toBeLessThan(33 * CHARACTER_VOXEL)
})

test.each(ids)('nenhuma peça de %s é cortada pela borda da grade', (id) => {
  for (const [name, { origin, size, draw }] of Object.entries(ADVENTURERS[id]()))
    draw((...box) => {
      for (const axis of [0, 1, 2] as const) {
        const start = box[axis] - origin[axis]
        const length = box[axis + 3] as number
        expect(start, `${name}: ${box.slice(0, 6).join(', ')}`).toBeGreaterThanOrEqual(0)
        expect(start + length, `${name}: ${box.slice(0, 6).join(', ')}`).toBeLessThanOrEqual(size[axis])
      }
    })
})

test('os oito modelos são diferentes entre si, e voltar a um deles reaproveita a malha', () => {
  const shape = (id: (typeof ids)[number]) => Array.from(adventurerParts(id).body.geometry.getAttribute('position').array).join()
  expect(new Set(ids.map(shape)).size).toBe(8)
  expect(adventurerParts('mage')).toBe(adventurerParts('mage'))
})
