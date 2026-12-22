import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, sideWindow, speckle } from './parts.ts'

const marble = speckle(0xf6ecd4, 0xf2e6ca, 0xfaf2de)
const wall = bricks(6, 3, 0xdcc79c, 0xd5be90, 0xe3d0a8)
const navy = 0x2f5597
const navyDark = 0x24427a
const { gold, goldDark } = palette

/** Banco: templo de mármore com colunas, porta de cofre e uma grande cúpula dourada. */
export function buildBank(): BufferGeometry {
  const grid = new VoxelGrid(66, 74, 60)
  const center = 32.5

  // Escadaria.
  for (let step = 0; step < 5; step++)
    grid.box(2 + step, step, 2 + step, 62 - step * 2, 1, 56 - step * 2, step % 2 ? palette.stoneLight : palette.stone)

  // Corpo principal, com pilastras e janelas altas nas laterais.
  grid.box(9, 5, 9, 48, 26, 34, wall)
  for (const z of [9, 20, 31]) for (const x of [8, 56]) grid.box(x, 5, z, 2, 26, 3, marble)
  for (const z of [13, 24]) for (const x of [8, 57]) sideWindow(grid, { x, y: 12, z, w: 6, h: 13, frame: gold })

  // Colunata.
  for (const x of [10, 19, 43, 52]) {
    grid.box(x, 5, 46, 5, 2, 5, gold)
    grid.box(x + 1, 7, 46, 3, 21, 5, marble)
    grid.box(x, 7, 47, 5, 21, 3, marble)
    grid.box(x, 28, 46, 5, 1, 5, gold)
    grid.box(x - 1, 29, 45, 7, 2, 7, marble)
  }

  // Porta de cofre: disco de aço com volante dourado.
  grid.box(24, 5, 43, 18, 20, 1, navyDark)
  for (let x = 0; x < 66; x++)
    for (let y = 5; y < 26; y++) {
      const radius = Math.hypot(x - center, y - 14.5)
      if (radius <= 8.6) grid.set(x, y, 44, radius > 7.2 ? gold : radius > 5.6 ? palette.stoneDark : palette.stoneLight)
      if (radius <= 3.8 && radius > 2.6) grid.set(x, y, 45, gold)
      if (radius <= 1.2) grid.box(x, y, 45, 1, 1, 2, goldDark)
      if (radius <= 3 && (Math.abs(x - center) < 1 || Math.abs(y - 14.5) < 1)) grid.set(x, y, 45, gold)
    }
  // Estandartes ao lado da porta.
  for (const x of [16, 46]) {
    grid.box(x - 1, 25, 43, 5, 1, 2, gold)
    grid.box(x - 1, 11, 43, 5, 14, 1, navy)
    grid.box(x + 1, 9, 43, 1, 2, 1, navy)
    grid.box(x + 1, 16, 44, 1, 5, 1, gold)
  }

  // Entablamento e frontão com moeda.
  grid.box(7, 31, 7, 52, 3, 46, marble)
  grid.box(6, 34, 6, 54, 1, 48, gold)
  for (let step = 0; step < 12; step++) {
    const w = 52 - step * 4
    grid.box(7 + step * 2, 35 + step, 41, w, 1, 11, marble)
    grid.box(6 + step * 2, 35 + step, 40, 2, 1, 13, gold)
    grid.box(6 + step * 2 + w, 35 + step, 40, 2, 1, 13, gold)
  }
  for (let x = 24; x < 42; x++)
    for (let y = 34; y < 46; y++) {
      const radius = Math.hypot(x - center, y - 39.5)
      if (radius <= 4.4) grid.set(x, y, 52, radius > 3.3 ? goldDark : gold)
      if (radius <= 2.6 && Math.abs(x - center) < 1) grid.set(x, y, 53, goldDark)
    }

  // Tambor e cúpula.
  grid.cylinder(center, 35, 24, 15.5, 2, marble)
  grid.cylinder(center, 37, 24, 14, 8, (x, y, z) => {
    const angle = Math.round((Math.atan2(z - 24, x - center) / Math.PI) * 24)
    return angle % 4 === 0 || y === 37 || y === 44 ? 0xfaf2de : navy
  })
  grid.cylinder(center, 45, 24, 15.5, 1, gold)
  for (let y = 0; y < 15; y++) {
    const radius = 14.4 * Math.sqrt(1 - (y / 15) ** 2)
    grid.cylinder(center, 46 + y, 24, radius, 1, (x, _, z) => {
      const rib = Math.round((Math.atan2(z - 24, x - center) / Math.PI) * 24) % 6 === 0
      return rib ? goldDark : y > 9 ? 0xffd763 : gold
    })
  }
  grid.cylinder(center, 61, 24, 3, 4, marble)
  grid.cylinder(center, 65, 24, 3.6, 1, gold)
  grid.cylinder(center, 66, 24, 2, 2, gold)
  grid.box(32, 68, 24, 2, 4, 1, goldDark)

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
