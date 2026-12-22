import { hex, renderFaces, svgDocument, VoxelGrid } from './voxels.ts'

const SIZE = 160

const SKIN = hex('#d99a6c')
const HAIR = hex('#4a2a22')
const EYES = hex('#2b2320')
const WHITE = hex('#fafaf5')
const OFF_WHITE = hex('#dfe6df')
const GREEN = hex('#2fb866')
const TEAL = hex('#2ab5aa')
const IRON = hex('#353944')

/** Retrato da enfermeira: os mesmos blocos e cores do modelo em `src/features/npcs/models.ts`. */
export function nursePortrait() {
  const grid = new VoxelGrid()
  // Ombros, jaleco e estetoscópio.
  grid.box(-4, 0, -2, 8, 10, 5, WHITE)
  grid.box(-1, 0, -2, 2, 10, 1, TEAL)
  for (const x of [-3, 2]) grid.box(x, 4, -3, 1, 6, 1, IRON)
  // Rosto.
  grid.box(-6, 10, -4, 12, 10, 10, SKIN)
  for (const x of [-3, 2]) grid.box(x, 12, -4, 1, 3, 1, EYES)
  // Cabelo com franja de lado.
  grid.box(-6, 12, 2, 12, 9, 5, HAIR)
  for (const x of [-7, 6]) grid.box(x, 10, -2, 1, 10, 8, HAIR)
  grid.box(-6, 19, -4, 12, 2, 10, HAIR)
  grid.box(-6, 17, -5, 7, 3, 1, HAIR)
  // Touca com a cruz.
  grid.box(-5, 21, -3, 10, 1, 7, OFF_WHITE)
  grid.box(-5, 22, -3, 10, 4, 5, WHITE)
  grid.box(-5, 21, -4, 10, 1, 1, GREEN)
  grid.box(-1, 22, -4, 2, 4, 1, GREEN)
  grid.box(-2, 23, -4, 4, 2, 1, GREEN)

  const camera = { x: -14, y: 30, z: -90, focal: 560, centerX: -9, centerY: -4, width: SIZE, height: SIZE }
  return svgDocument(SIZE, SIZE, renderFaces(grid, camera))
}
