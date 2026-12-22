import { hex, renderFaces, svgDocument, VoxelGrid } from './voxels.ts'

const SIZE = 160

const SKIN = hex('#f4cba6')
const COAT = hex('#6b4128')
const COAT_DARK = hex('#50301f')
const VEST = hex('#dca038')
const HAIR = hex('#b9b4a6')
const EYES = hex('#2b2320')
const WHITE = hex('#fafaf5')
const GOLD = hex('#f7bf35')
const GOLD_DARK = hex('#d1932a')
const LEDGER = hex('#8a3f24')
const PAPER = hex('#fff4d8')
const TIE = hex('#2f5597')

/** Retrato do banqueiro: os mesmos blocos e cores do modelo em `src/features/npcs/models.ts`. */
export function bankerPortrait() {
  const grid = new VoxelGrid()
  // Casaca, colete e gravata.
  grid.box(-5, 0, -2, 10, 10, 5, COAT)
  grid.box(-2, 0, -3, 4, 10, 1, VEST)
  for (const x of [-3, 2]) grid.box(x, 0, -3, 1, 10, 1, COAT_DARK)
  grid.box(-1, 7, -4, 2, 3, 1, TIE)
  // Rosto, cabelo dos lados e sobrancelhas.
  grid.box(-6, 10, -4, 12, 10, 10, SKIN)
  for (const x of [-3, 2]) grid.box(x, 12, -4, 1, 3, 1, EYES)
  for (const x of [-7, 6]) grid.box(x, 11, -1, 1, 6, 5, HAIR)
  for (const x of [-4, 2]) grid.box(x, 16, -4, 2, 1, 1, HAIR)
  // Bigode de pontas viradas, nariz e monóculo.
  grid.box(-4, 11, -5, 8, 1, 1, WHITE)
  for (const x of [-5, 4]) grid.box(x, 11, -5, 1, 2, 1, WHITE)
  grid.box(-1, 12, -5, 2, 1, 1, SKIN)
  grid.box(-4, 15, -5, 3, 1, 1, GOLD)
  for (const x of [-5, -1]) grid.box(x, 12, -5, 1, 3, 1, GOLD)
  // Cartola com fita dourada.
  grid.box(-7, 19, -5, 14, 1, 13, COAT_DARK)
  grid.box(-4, 20, -3, 8, 7, 8, COAT)
  grid.box(-4, 20, -3, 8, 2, 8, GOLD)
  grid.box(-5, 27, -4, 10, 1, 10, COAT_DARK)
  // Livro-caixa junto ao peito.
  grid.box(3, 0, -7, 8, 9, 3, LEDGER)
  grid.box(4, 8, -6, 7, 1, 1, PAPER)
  for (const x of [3, 9]) grid.box(x, 7, -7, 2, 2, 1, GOLD)
  grid.box(6, 3, -8, 3, 4, 1, GOLD)
  grid.box(7, 4, -8, 1, 2, 1, GOLD_DARK)

  const camera = { x: 14, y: 30, z: -90, focal: 470, centerX: 147, centerY: 6, width: SIZE, height: SIZE }
  return svgDocument(SIZE, SIZE, renderFaces(grid, camera))
}
