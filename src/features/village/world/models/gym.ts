import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, frontWindow, sideWindow, speckle } from './parts.ts'

const orange = bricks(6, 3, 0xf58b3a, 0xf0802f, 0xf99a4b)
const cream = 0xfff0d6
const roofLight = 0x5b6478
const roofDark = 0x474e60
const red = 0xd9443c
const { iron, ironDark, wood, woodDark } = palette

/** Peso redondo visto de lado, com o eixo em x. */
function plate(grid: VoxelGrid, x: number, cy: number, cz: number, radius: number, w: number, color: number) {
  for (let y = Math.floor(cy - radius); y <= cy + radius; y++)
    for (let z = Math.floor(cz - radius); z <= cz + radius; z++)
      if (Math.hypot(y - cy, z - cz) <= radius) grid.box(x, y, z, w, 1, 1, color)
}

/** Academia: galpão laranja de teto curvo, halter gigante no alto e pátio de treino na frente. */
export function buildGym(): BufferGeometry {
  const grid = new VoxelGrid(72, 60, 56)

  // Galpão.
  grid.box(4, 0, 4, 54, 4, 32, bricks(5, 2, iron, ironDark, 0x565c6a))
  grid.box(5, 4, 5, 52, 17, 30, orange)
  for (const x of [5, 21, 38, 54]) for (const z of [4, 35]) grid.box(x, 4, z, 3, 17, 1, cream)
  grid.box(4, 19, 4, 54, 2, 32, cream)

  // Teto em arco, com faixas e empenas claras.
  for (let z = 0; z < 38; z++) {
    const rise = Math.round(13 * Math.sqrt(Math.max(0, 1 - ((z - 18.5) / 19) ** 2)))
    grid.box(5, 21, z + 1, 52, rise, 1, orange)
    grid.box(2, 20 + rise, z + 1, 58, 2, 1, (x) => (Math.floor(x / 5) % 2 ? roofLight : roofDark))
    if (rise > 1) for (const x of [2, 59]) grid.box(x, 20 + rise, z + 1, 1, 2, 1, cream)
  }

  // Letreiro: halter sobre suportes, na beira do teto.
  for (const x of [22, 38]) grid.box(x, 28, 27, 2, 12, 3, ironDark)
  grid.box(14, 40, 27, 34, 3, 3, palette.stoneLight)
  for (const [x, radius, color] of [[16, 5, iron], [19, 7.5, red], [40, 7.5, red], [43, 5, iron]] as const)
    plate(grid, x, 41, 28, radius, 3, color)

  // Portão aberto, com o interior escuro e um saco de pancada.
  grid.box(23, 1, 35, 16, 17, 1, cream)
  grid.box(24, 2, 35, 14, 15, 1, ironDark)
  grid.carve(24, 4, 30, 14, 13, 6)
  grid.box(24, 4, 29, 14, 13, 1, speckle(0x7c3f22, 0x86472a))
  grid.box(24, 3, 30, 14, 1, 6, palette.dirt[1])
  grid.box(30, 13, 32, 1, 4, 1, palette.stoneDark)
  grid.box(29, 6, 31, 3, 8, 3, (_, y) => (y === 11 ? cream : red))
  frontWindow(grid, { x: 9, y: 9, z: 35, w: 11, h: 7, frame: iron })
  frontWindow(grid, { x: 42, y: 9, z: 35, w: 11, h: 7, frame: iron })
  sideWindow(grid, { x: 4, y: 9, z: 14, w: 12, h: 7, frame: iron })
  sideWindow(grid, { x: 57, y: 9, z: 14, w: 12, h: 7, frame: iron })

  // Pátio de treino em tablado de madeira.
  grid.box(3, 0, 36, 58, 2, 17, (x) => (Math.floor(x / 3) % 2 ? wood : palette.woodLight))
  // Supino com barra carregada.
  grid.box(9, 2, 42, 4, 3, 9, red)
  for (const x of [7, 14]) grid.box(x, 2, 42, 1, 9, 1, iron)
  grid.box(2, 10, 42, 19, 1, 1, palette.stoneLight)
  for (const x of [3, 18]) plate(grid, x, 10, 42, 3.2, 2, ironDark)
  // Estante de halteres coloridos.
  grid.box(44, 2, 40, 14, 1, 4, woodDark)
  grid.box(44, 6, 40, 14, 1, 3, woodDark)
  for (const x of [44, 57]) grid.box(x, 2, 40, 1, 6, 4, woodDark)
  for (const [i, color] of [red, 0x3f9fe8, palette.gold, 0x55b944].entries()) {
    grid.box(45 + i * 3, 3, 41, 2, 2, 3, color)
    grid.box(45 + i * 3, 7, 40, 2, 2, 3, color)
  }
  // Barra fixa.
  for (const x of [62, 70]) grid.box(x, 0, 30, 1, 17, 1, iron)
  grid.box(62, 16, 30, 9, 1, 1, palette.stoneLight)

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
