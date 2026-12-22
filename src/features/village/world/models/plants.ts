import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { speckle } from './parts.ts'

const SMALL_VOXEL = 0.125

/** Flor de cinco pétalas, com caule e folhas. */
export function buildFlower(petal: number): BufferGeometry {
  const grid = new VoxelGrid(3, 6, 3)
  grid.box(1, 0, 1, 1, 4, 1, palette.leaf[1])
  grid.set(0, 1, 1, palette.leaf[2])
  grid.set(2, 2, 1, palette.leaf[2])
  for (const [x, z] of [[0, 1], [2, 1], [1, 0], [1, 2]] as const) grid.set(x, 4, z, petal)
  grid.set(1, 4, 1, petal)
  grid.set(1, 5, 1, petal === palette.petals.yellow ? 0xff9f3d : palette.petals.yellow)
  return buildVoxelGeometry(grid, { voxelSize: SMALL_VOXEL })
}

/** Tufo de capim com lâminas de alturas diferentes. */
export function buildGrassTuft(): BufferGeometry {
  const grid = new VoxelGrid(7, 5, 5)
  const blades = [[0, 2, 2], [1, 1, 4], [2, 3, 3], [3, 2, 5], [4, 0, 3], [5, 3, 4], [6, 2, 2]] as const
  for (const [x, z, h] of blades)
    grid.box(x, 0, z, 1, h, 1, (_, y) => (y >= h - 1 ? palette.grass[4] : y > 1 ? palette.grass[3] : palette.grass[1]))
  return buildVoxelGeometry(grid, { voxelSize: SMALL_VOXEL })
}

export function buildRock(): BufferGeometry {
  const grid = new VoxelGrid(9, 6, 8)
  const stone = speckle(palette.stone, palette.stoneDark, palette.stone, palette.stoneLight)
  grid.ellipsoid(3.6, 1, 3.8, 3.8, 3.8, 3.4, stone)
  grid.ellipsoid(6.8, 0.6, 5, 2.2, 2.2, 2.6, stone)
  for (const [x, z] of [[3, 3], [4, 3], [3, 4]] as const) grid.set(x, 4, z, palette.leaf[2])
  return buildVoxelGeometry(grid, { voxelSize: 0.2, sunken: 1 })
}
