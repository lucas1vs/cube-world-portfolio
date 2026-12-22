import { Vector3, type BufferGeometry } from 'three'
import { expect, test } from 'vitest'
import { buildVoxelGeometry } from './buildGeometry.ts'
import { VoxelGrid } from './VoxelGrid.ts'

const faces = (geometry: BufferGeometry) => (geometry.index?.count ?? 0) / 6

test('um bloco apoiado no chão tem cinco faces, e um bloco no alto tem seis', () => {
  const grid = new VoxelGrid(1, 1, 1)
  grid.set(0, 0, 0, 0xff0000)

  expect(faces(buildVoxelGeometry(grid, { voxelSize: 1 }))).toBe(5)
  expect(faces(buildVoxelGeometry(grid, { voxelSize: 1, floating: true }))).toBe(6)
})

test('une faces vizinhas da mesma cor e descarta as que ficam entre blocos', () => {
  const same = new VoxelGrid(4, 3, 4)
  same.box(0, 0, 0, 4, 3, 4, 0xff0000)
  expect(faces(buildVoxelGeometry(same, { voxelSize: 1 }))).toBe(5)

  const twoColors = new VoxelGrid(2, 1, 1)
  twoColors.set(0, 0, 0, 0xff0000)
  twoColors.set(1, 0, 0, 0x00ff00)
  expect(faces(buildVoxelGeometry(twoColors, { voxelSize: 1 }))).toBe(8)
})

test('todo triângulo é visível pelo lado de fora do modelo', () => {
  const grid = new VoxelGrid(5, 5, 5)
  grid.ellipsoid(2, 2, 2, 2.2, 2.2, 2.2, 0xff0000)
  const geometry = buildVoxelGeometry(grid, { voxelSize: 0.5, floating: true })
  const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')]
  const index = Array.from(geometry.index?.array ?? [])

  expect(index.length).toBeGreaterThan(0)
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(position, index[i + k] ?? 0))
    if (!a || !b || !c) throw new Error('Triângulo incompleto.')
    const winding = b.sub(a).cross(c.sub(a))
    expect(winding.dot(new Vector3().fromBufferAttribute(normal, index[i] ?? 0))).toBeGreaterThan(0)
  }
})
