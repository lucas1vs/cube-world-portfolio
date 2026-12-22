import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, frontWindow, gableRoof, planter, sideWindow, speckle, tiles } from './parts.ts'

const wall = speckle(0xf7f6ee, 0xfbfaf3, 0xf1f1e8)
const beam = 0x2c8f8b
const roof = tiles(0x4cc9bd, 0x36b0a6, 0x2a9690)
const trim = 0xe9fbf6
const cross = 0x35b562
const base = bricks(4, 2, palette.stone, palette.stoneLight, palette.stoneDark)

/** Clínica: casa clara de telhado turquesa, com ala de entrada, cruz verde e torre com lanterna. */
export function buildClinic(): BufferGeometry {
  const grid = new VoxelGrid(64, 54, 46)

  // Salão principal, com vigas aparentes.
  grid.box(5, 0, 8, 46, 5, 24, base)
  grid.box(6, 5, 9, 44, 15, 22, wall)
  for (const x of [6, 48]) for (const z of [9, 29]) grid.box(x, 5, z, 2, 15, 2, beam)
  grid.box(6, 18, 9, 44, 2, 22, beam)
  gableRoof(grid, { x: 6, y: 20, z: 9, w: 44, d: 22, ridge: 'x', overhang: 3, wall, roof, trim })
  frontWindow(grid, { x: 9, y: 9, z: 31, w: 9, h: 8, frame: beam })
  planter(grid, 9, 6, 32, 9, palette.petals.pink)
  sideWindow(grid, { x: 50, y: 9, z: 12, w: 7, h: 8, frame: beam })
  sideWindow(grid, { x: 5, y: 9, z: 16, w: 7, h: 8, frame: beam })

  // Ala de entrada, com a empena voltada para a praça.
  grid.box(21, 0, 30, 20, 5, 8, base)
  grid.box(22, 5, 30, 18, 17, 7, wall)
  for (const x of [22, 38]) grid.box(x, 5, 36, 2, 17, 1, beam)
  gableRoof(grid, { x: 22, y: 22, z: 20, w: 18, d: 17, ridge: 'z', overhang: 3, wall, roof, trim })
  // Cruz verde: a cruz vermelha é um emblema protegido.
  grid.box(27, 19, 37, 8, 9, 1, trim)
  grid.box(30, 20, 38, 2, 6, 1, cross)
  grid.box(28, 22, 38, 6, 2, 1, cross)

  // Porta dupla de vidro, degraus e toldo listrado.
  grid.box(25, 3, 37, 12, 12, 1, beam)
  grid.box(26, 3, 37, 10, 11, 1, (x, y) => (x === 30 || x === 31 ? beam : (x + y) % 8 < 2 ? palette.glassLight : palette.glass))
  grid.box(23, 0, 38, 16, 2, 5, palette.stoneLight)
  grid.box(23, 2, 38, 16, 1, 3, palette.stone)
  for (let step = 0; step < 5; step++)
    grid.box(23, 17 - Math.floor(step / 2), 38 + step, 16, 1, 1, (x) => (Math.floor((x - 23) / 2) % 2 ? 0x3fbdb1 : palette.white))

  // Torre redonda com lanterna, que marca a clínica de longe.
  grid.cylinder(53, 0, 27, 7, 5, base)
  grid.cylinder(53, 5, 27, 6, 25, wall)
  for (const y of [5, 19, 29]) grid.cylinder(53, y, 27, 6.6, 1, beam)
  frontWindow(grid, { x: 51, y: 9, z: 34, w: 5, h: 7, frame: beam })
  frontWindow(grid, { x: 51, y: 21, z: 34, w: 5, h: 7, frame: beam })
  for (let y = 0; y < 14; y++) grid.cylinder(53, 30 + y, 27, 8.4 * (1 - y / 14) ** 0.85 + 0.3, 1, roof)
  // Cruz verde na ponta, visível de qualquer lado da vila.
  grid.box(53, 43, 27, 1, 3, 1, palette.gold)
  grid.box(52, 46, 27, 3, 7, 2, cross)
  grid.box(50, 48, 27, 7, 3, 2, cross)

  // Chaminé de pedra.
  grid.box(12, 24, 14, 5, 15, 5, bricks(3, 2, palette.stone, palette.stoneDark, palette.stoneLight))
  grid.box(11, 38, 13, 7, 2, 7, palette.stoneDark)
  grid.carve(13, 38, 15, 3, 2, 3)

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
