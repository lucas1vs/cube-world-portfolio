import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid, type Paint } from '../../voxel/VoxelGrid.ts'
import { hash, patches, pick } from '../noise.ts'
import { palette } from '../palette.ts'

type Tones = readonly [number, number, number, number]

const TREE_VOXEL = 0.4
const bark: Paint = (x, y, z) => (hash(x, Math.floor(y / 3), z) > 0.6 ? palette.wood : palette.woodDark)

/** Folhagem clara no alto e escura embaixo, com manchas para dar volume. */
const foliage =
  (tones: Tones, bottom: number, top: number): Paint =>
  (x, y, z) =>
    pick(tones, (y - bottom) / (top - bottom) + (patches(x + y, z, 2.5) - 0.5) * 0.45)

/** 1 para as árvores da vila e 0,5 para as da mata: mesma silhueta, com um quarto das faces. */
export type TreeDetail = 1 | 0.5

/** Árvore de copa larga: volumes achatados e sobrepostos em torno de um tronco com raízes. */
export function buildLeafyTree(tones: Tones, detail: TreeDetail = 1): BufferGeometry {
  const size = (blocks: number) => Math.round(blocks * detail)
  const grid = new VoxelGrid(size(23), size(24), size(23))
  const leaves = foliage(tones, 7 * detail, 22 * detail)
  const blob = (x: number, y: number, z: number, rx: number, ry: number, rz: number) =>
    grid.ellipsoid(x * detail, y * detail, z * detail, rx * detail, ry * detail, rz * detail, leaves)

  grid.box(size(10), 0, size(10), size(3), size(13), size(3), bark)
  if (detail === 1) {
    for (const [x, z] of [[9, 11], [13, 11], [11, 9], [11, 13]] as const) grid.box(x, 0, z, 1, 3, 1, bark)
    grid.box(6, 9, 11, 4, 1, 1, bark)
    grid.box(13, 8, 11, 4, 1, 1, bark)
  }
  blob(11, 16, 11, 7.6, 5.4, 7.4)
  blob(5.5, 12, 12, 5, 3.6, 4.8)
  blob(16.8, 11.5, 9.5, 5, 3.5, 5)
  blob(12.5, 11.5, 16.8, 4.6, 3.2, 4.6)
  blob(9.5, 20.4, 10, 4.4, 2.8, 4.2)
  return buildVoxelGeometry(grid, { voxelSize: TREE_VOXEL / detail, sunken: 1 })
}

/** Pinheiro em saias que afinam até a ponta. */
export function buildPine(detail: TreeDetail = 1): BufferGeometry {
  const size = (blocks: number) => Math.round(blocks * detail)
  const grid = new VoxelGrid(size(17), size(32), size(17))
  const center = size(8)
  grid.box(center - size(1), 0, center - size(1), size(3), size(8), size(3), bark)
  const tiers = [
    { y: 5, radius: 7.8, h: 7 },
    { y: 11, radius: 6.4, h: 6 },
    { y: 16, radius: 5, h: 6 },
    { y: 21, radius: 3.6, h: 5 },
    { y: 25, radius: 2.3, h: 6 },
  ]
  for (const { y, radius, h } of tiers)
    for (let i = 0; i < size(h); i++) {
      const rise = i / size(h)
      const reach = radius * detail * (1 - i / (size(h) + 1.5 * detail))
      grid.cylinder(center, size(y) + i, center, Math.max(0.5, reach), 1, (x, level, z) =>
        pick(palette.pine, 0.1 + rise * 0.55 + hash(x, level, z) * 0.3),
      )
    }
  return buildVoxelGeometry(grid, { voxelSize: TREE_VOXEL / detail, sunken: 1 })
}

export function buildBush(): BufferGeometry {
  const grid = new VoxelGrid(13, 8, 11)
  const leaves = foliage(palette.leaf, 0, 7)
  grid.ellipsoid(6, 2.5, 5, 4.6, 4.2, 4.4, leaves)
  grid.ellipsoid(2.6, 1.4, 6, 2.8, 2.6, 2.8, leaves)
  grid.ellipsoid(9.8, 1.6, 4.4, 2.8, 2.8, 3, leaves)
  for (const [x, y, z] of [[4, 6, 7], [8, 5, 8], [3, 4, 8], [6, 4, 9], [10, 4, 6]] as const) {
    if (grid.has(x, y, z)) grid.set(x, y, z, 0xf2554d)
  }
  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
