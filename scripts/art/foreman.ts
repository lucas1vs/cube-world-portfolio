import { hex, renderFaces, svgDocument, VoxelGrid } from './voxels.ts'

const SIZE = 160

const SKIN = hex('#d99a6c')
const NOSE = hex('#c9875b')
const BEARD = hex('#cfcabd')
const BEARD_DARK = hex('#b3ad9f')
const EYES = hex('#2b2320')
const WHITE = hex('#fafaf5')
const SHIRT = hex('#f0e2c4')
const ORANGE = hex('#f0802f')
const ORANGE_DARK = hex('#d96a20')
const STEEL = hex('#c4ccd6')
const STONE = hex('#b4b8bf')
const GOLD = hex('#f7bf35')
const GOLD_DARK = hex('#d1932a')
const WOOD = hex('#a86d38')
const PLAN = hex('#3d74a8')
const PAPER = hex('#fff4d8')

/** Retrato do mestre de obras: os mesmos blocos e cores do modelo em `src/features/npcs/crew.ts`. */
export function foremanPortrait() {
  const grid = new VoxelGrid()
  // Camisa e colete laranja.
  grid.box(-5, 0, -2, 10, 10, 5, ORANGE)
  grid.box(-2, 0, -3, 4, 10, 1, SHIRT)
  for (const x of [-4, 2]) grid.box(x, 0, -3, 2, 10, 1, ORANGE)
  for (const x of [-3, 2]) grid.box(x, 0, -3, 1, 10, 1, ORANGE_DARK)
  // Rosto, sobrancelhas, barba e bigode.
  grid.box(-6, 10, -4, 12, 10, 10, SKIN)
  for (const x of [-3, 2]) grid.box(x, 12, -4, 1, 3, 1, EYES)
  for (const x of [-4, 2]) grid.box(x, 16, -4, 2, 1, 1, BEARD_DARK)
  for (const x of [-7, 6]) grid.box(x, 11, -1, 1, 6, 5, BEARD_DARK)
  grid.box(-5, 9, -5, 10, 2, 5, BEARD)
  grid.box(-4, 11, -5, 8, 1, 1, WHITE)
  grid.box(-1, 12, -5, 2, 1, 1, NOSE)
  // Capacete de aba com friso, rebites e crista.
  grid.box(-8, 18, -6, 16, 1, 15, STEEL)
  grid.box(-7, 19, -5, 14, 2, 12, GOLD_DARK)
  for (const x of [-6, -2, 1, 5]) grid.box(x, 19, -6, 1, 1, 1, GOLD)
  grid.box(-6, 21, -4, 12, 2, 10, STEEL)
  grid.box(-5, 23, -3, 10, 1, 8, STONE)
  grid.box(-1, 21, -5, 2, 4, 12, GOLD)
  // Prancheta com a planta da academia.
  grid.box(4, 0, -7, 8, 8, 1, WOOD)
  grid.box(5, 0, -8, 6, 7, 1, PLAN)
  for (const x of [6, 9]) grid.box(x, 1, -8, 1, 4, 1, PAPER)
  for (const y of [1, 4]) grid.box(6, y, -8, 4, 1, 1, PAPER)

  const camera = { x: 14, y: 30, z: -90, focal: 500, centerX: 156, centerY: 4, width: SIZE, height: SIZE }
  return svgDocument(SIZE, SIZE, renderFaces(grid, camera))
}
