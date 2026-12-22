import { hex, renderFaces, svgDocument, VoxelGrid } from './voxels.ts'

const WIDTH = 240
const HEIGHT = 300

const BODY = hex('#4b8a67')
const LIGHT = hex('#62a77f')
const GEAR = hex('#38705a')

/** Corpo comum: cabeça grande, tronco curto e mãos e pés soltos. Frente voltada para -z. */
function addBody(grid: VoxelGrid) {
  grid.box(-6, 10, -4, 12, 10, 10, LIGHT)
  grid.box(-4, 4, -2, 8, 6, 5, BODY)
  grid.box(-7, 5, -2, 3, 3, 3, LIGHT)
  grid.box(4, 5, -2, 3, 3, 3, LIGHT)
  grid.box(-4, 0, -3, 3, 3, 5, GEAR)
  grid.box(1, 0, -3, 3, 3, 5, GEAR)
}

function sword(grid: VoxelGrid) {
  // Elmo com crista, espada e escudo.
  grid.box(-7, 16, -5, 14, 5, 12, GEAR)
  grid.box(-1, 21, -4, 2, 2, 10, LIGHT)
  grid.box(6, 8, -3, 1, 13, 1, LIGHT)
  grid.box(5, 8, -3, 3, 1, 1, GEAR)
  grid.box(-9, 3, -4, 5, 7, 1, BODY)
}

function staff(grid: VoxelGrid) {
  // Chapéu pontudo e cajado.
  grid.box(-8, 18, -6, 16, 1, 14, GEAR)
  grid.box(-5, 19, -3, 10, 3, 8, GEAR)
  grid.box(-3, 22, -1, 6, 3, 5, GEAR)
  grid.box(-1, 25, 0, 3, 2, 3, GEAR)
  grid.box(6, 0, -3, 1, 18, 1, BODY)
  grid.box(5, 18, -4, 3, 3, 3, LIGHT)
}

function bow(grid: VoxelGrid) {
  // Capuz, aljava e arco.
  grid.box(-7, 13, -3, 14, 8, 11, GEAR)
  grid.box(-3, 21, 0, 6, 1, 7, GEAR)
  grid.box(3, 8, 4, 3, 12, 2, BODY)
  grid.box(-8, 3, -3, 1, 8, 1, LIGHT)
  for (const y of [1, 11]) grid.box(-7, y, -3, 1, 2, 1, LIGHT)
}

export function adventurerArt() {
  const camera = { x: -22, y: 34, z: -110, focal: 1000, centerX: -78, centerY: -22, width: WIDTH, height: HEIGHT }
  return Object.entries({ sword, staff, bow }).map(([name, addGear]) => {
    const grid = new VoxelGrid()
    addBody(grid)
    addGear(grid)
    return { name, svg: svgDocument(WIDTH, HEIGHT, renderFaces(grid, camera)) }
  })
}
