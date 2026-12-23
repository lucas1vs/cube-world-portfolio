import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks } from './parts.ts'
import { FENCE_LENGTH, writeText } from './props.ts'

/** Objetos soltos da obra da academia, no bloco menor dos demais objetos da vila. */
const VOXEL = 0.125

const { iron, ironDark, stone, stoneDark, stoneLight, wood, woodDark, woodLight } = palette
const mortar = 0xd8d2c2
const rope = 0xd9bf86
const ropeDark = 0xb99a5f
/** Panos na cor do projeto, que separam a cerca da obra das outras da vila. */
const cloth = 0xf0802f
const clothDark = 0xd96a20
const twisted = (x: number) => (x % 3 === 0 ? ropeDark : rope)

/** Módulo da cerca da obra: estacas de alturas desiguais, corda frouxa, um pano amarrado e uma tábua crua. Baixo, para a obra ficar à vista. */
export function buildSiteFence(): BufferGeometry {
  const grid = new VoxelGrid(16, 10, 5)
  grid.box(3, 0, 1, 2, 9, 2, wood)
  grid.box(11, 0, 1, 2, 8, 2, woodDark)
  grid.box(0, 3, 3, 16, 2, 1, (x) => (x % 9 === 4 ? wood : woodLight))
  // A corda desce entre as estacas e recomeça na mesma altura no módulo seguinte.
  for (let x = 0; x < 16; x++) grid.set(x, x >= 6 && x <= 9 ? 6 : 7, 3, twisted(x))
  for (const x of [3, 11]) grid.box(x, 7, 0, 2, 1, 4, twisted)
  grid.box(7, 4, 4, 2, 3, 1, (_, y) => (y === 4 ? clothDark : cloth))
  return buildVoxelGeometry(grid, { voxelSize: FENCE_LENGTH / 16, sunken: 1 })
}

/** Portão baixo da obra, com as duas folhas fechadas e presas por uma tranca de madeira. */
export function buildSiteGate(): BufferGeometry {
  const grid = new VoxelGrid(34, 13, 5)
  for (const x of [0, 31]) {
    grid.box(x, 0, 0, 3, 12, 3, wood)
    grid.box(x, 12, 0, 3, 1, 3, woodDark)
    grid.box(x, 9, 0, 3, 1, 4, twisted)
  }
  for (const [x, y] of [[4, 8], [9, 7], [14, 8], [19, 8], [24, 7], [29, 8]] as const) grid.box(x - 1, 1, 1, 3, y, 1, y === 7 ? wood : woodLight)
  for (const y of [2, 6]) grid.box(3, y, 2, 28, 1, 1, woodDark)
  for (let i = 0; i < 10; i++) for (const x of [4 + i, 29 - i]) grid.set(x, 2 + Math.floor(i / 2), 2, woodDark)
  grid.box(11, 4, 3, 12, 2, 1, wood)
  for (const x of [13, 20]) grid.box(x, 3, 3, 1, 4, 2, iron)
  return buildVoxelGeometry(grid, { voxelSize: VOXEL, sunken: 1 })
}

const SIGN_VOXEL = 0.1

/** Placa pendurada por cordas na viga da entrada, com um halter entalhado sobre o aviso. */
export function buildSiteSign(): BufferGeometry {
  const grid = new VoxelGrid(34, 19, 3)
  grid.box(0, 1, 0, 34, 13, 2, (_, y) => (y % 4 === 3 ? 0xd59a58 : 0xe0ae6e))
  for (const y of [0, 13]) grid.box(0, y, 0, 34, 1, 3, woodDark)
  for (const x of [0, 33]) grid.box(x, 0, 0, 1, 14, 3, woodDark)
  writeText(grid, 'EM OBRAS', 2, 2, 2, ironDark)
  grid.box(11, 10, 2, 12, 1, 1, ironDark)
  for (const [x, h] of [[12, 3], [13, 5], [20, 5], [21, 3]] as const) grid.box(x, 10 - Math.floor(h / 2), 2, 1, h, 1, cloth)
  for (const x of [5, 28]) grid.box(x, 14, 1, 1, 5, 1, rope)
  return buildVoxelGeometry(grid, { voxelSize: SIGN_VOXEL })
}

/** Bancada de carpintaria: viga sobre dois cavaletes baixos, na altura do martelo, com pregos, serrote e aparas. */
export function buildWorkbench(): BufferGeometry {
  const grid = new VoxelGrid(18, 6, 8)
  for (const x of [2, 14]) {
    for (const z of [0, 5]) grid.box(x, 0, z, 2, 2, 1, woodDark)
    grid.box(x, 1, 0, 2, 1, 6, wood)
  }
  grid.box(0, 2, 0, 18, 2, 5, (x) => (x === 0 || x === 17 ? 0xe0ae6e : x % 7 === 0 ? wood : woodLight))
  for (const x of [2, 8]) grid.set(x, 4, 1, iron)
  // Serrote deitado do lado de quem olha.
  grid.box(10, 4, 3, 2, 1, 2, woodDark)
  for (let i = 0; i < 4; i++) grid.box(12 + i, 4, 3, 1, 1, i < 3 ? 2 : 1, 0xc4ccd6)
  for (const [x, z] of [[4, 6], [7, 7], [10, 6], [12, 7]] as const) grid.box(x, 0, z, 2, 1, 1, 0xe7c48f)
  return buildVoxelGeometry(grid, { voxelSize: VOXEL })
}

/** Pilha de blocos de pedra, de onde o carregador tira e onde ele deixa a carga. */
export function buildStonePile(): BufferGeometry {
  const grid = new VoxelGrid(9, 9, 9)
  const block = (x: number, y: number, z: number, w: number, d: number, tone: number) => {
    grid.box(x, y, z, w, 3, d, tone)
    grid.box(x, y, z, w, 1, d, stoneDark)
  }
  block(0, 0, 0, 4, 9, stone)
  block(5, 0, 0, 4, 4, stoneLight)
  block(4, 0, 4, 5, 5, 0xc4bda9)
  block(1, 3, 1, 7, 3, 0xc4bda9)
  block(0, 3, 5, 5, 4, stoneLight)
  block(5, 3, 4, 4, 5, stone)
  block(2, 6, 2, 5, 4, stone)
  return buildVoxelGeometry(grid, { voxelSize: VOXEL })
}

/** Tábuas empilhadas sobre calços, com as pontas desencontradas. */
export function buildPlankPile(): BufferGeometry {
  const grid = new VoxelGrid(18, 7, 6)
  for (const x of [3, 13]) grid.box(x, 0, 0, 2, 1, 6, woodDark)
  const tones = [woodLight, wood, 0xd59a58] as const
  for (let layer = 0; layer < 3; layer++)
    for (const [i, z] of [0, 2, 4].entries()) {
      const slide = (layer * 2 + i) % 3
      if (layer < 2 || i > 0) grid.box(slide, 1 + layer * 2, z, 16, 2, 2, (x, y) => (x === slide || x === slide + 15 ? 0xe7c48f : y % 2 ? (tones[(layer + i) % 3] ?? wood) : woodDark))
    }
  return buildVoxelGeometry(grid, { voxelSize: VOXEL })
}

/** Mureta que o pedreiro levanta: a massa fresca e a caixa de argamassa ao pé dela. */
export function buildMasonWall(): BufferGeometry {
  const grid = new VoxelGrid(9, 7, 12)
  grid.box(4, 0, 0, 5, 4, 12, bricks(4, 2, stone, stoneLight, 0xc4bda9))
  grid.box(4, 4, 3, 5, 1, 7, mortar)
  grid.box(4, 4, 0, 5, 2, 3, stone)
  // Caixa de massa, do outro lado.
  grid.box(0, 0, 5, 4, 3, 7, woodDark)
  grid.box(1, 1, 6, 2, 2, 5, mortar)
  return buildVoxelGeometry(grid, { voxelSize: VOXEL })
}
