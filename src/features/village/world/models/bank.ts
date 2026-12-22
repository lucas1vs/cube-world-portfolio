import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, coin, sideWindow, speckle } from './parts.ts'

const marble = speckle(0xf0ead9, 0xebe4d0, 0xf6f1e3)
const wall = bricks(8, 4, 0xc3c5cb, 0xb8bbc2, 0xcdd0d5)
const navy = 0x2f5597
const navyDark = 0x24427a
const slate = speckle(navy, 0x2a4d8a, 0x3560a6)
const { gold, goldDark } = palette
const goldLight = 0xffd763

/**
 * Banco: templo alto e simétrico de pedra e mármore sobre uma escadaria. A porta é um cofre redondo,
 * a moeda ocupa o frontão e a cúpula dourada é o ponto mais alto da vila.
 */
export function buildBank(): BufferGeometry {
  const grid = new VoxelGrid(70, 86, 62)
  const center = 34.5

  // Escadaria em toda a volta.
  for (let step = 0; step < 5; step++)
    grid.box(2 + step, step, 2 + step, 66 - step * 2, 1, 58 - step * 2, step % 2 ? palette.stoneLight : palette.stone)

  // Corpo de pedra com cantos reforçados e janelas estreitas, como em uma casa-forte.
  grid.box(9, 5, 9, 52, 31, 35, wall)
  for (const x of [8, 58]) for (const z of [8, 24, 41]) grid.box(x, 5, z, 4, 31, 4, marble)
  for (const z of [14, 31]) for (const x of [8, 61]) sideWindow(grid, { x, y: 13, z, w: 6, h: 16, frame: gold })
  grid.box(8, 5, 8, 54, 3, 37, palette.stoneDark)

  // Porta de cofre: disco de aço com pinos na borda e volante de quatro braços.
  const doorY = 18.5
  for (let x = 20; x < 50; x++)
    for (let y = 5; y < 34; y++) {
      const radius = Math.hypot(x - center, y - doorY)
      if (radius <= 13.6) grid.box(x, y, 44, 1, 1, 2, radius > 11.8 ? gold : navyDark)
      if (radius > 11.8) continue
      grid.box(x, y, 45, 1, 1, 2, radius > 10 ? palette.stoneDark : radius > 6.5 ? palette.stoneLight : palette.stone)
      const spoke = Math.abs(x - center) < 1 || Math.abs(y - doorY) < 1
      if ((radius <= 5.6 && radius > 4) || (radius <= 7.4 && spoke)) grid.set(x, y, 47, gold)
      if (radius <= 2) grid.box(x, y, 47, 1, 1, 2, goldDark)
    }
  for (let i = 0; i < 8; i++) {
    const angle = ((i + 0.5) / 8) * Math.PI * 2
    grid.box(Math.round(center + Math.cos(angle) * 8.8) - 1, Math.round(doorY + Math.sin(angle) * 8.8) - 1, 47, 2, 2, 1, gold)
  }

  // Quatro colunas largas, com base e capitel dourados.
  for (const x of [8, 16, 47, 55]) {
    grid.box(x, 5, 49, 7, 2, 7, goldDark)
    grid.box(x + 1, 7, 49, 5, 26, 7, marble)
    grid.box(x, 7, 50, 7, 26, 5, marble)
    grid.box(x, 33, 49, 7, 1, 7, gold)
    grid.box(x, 34, 49, 7, 2, 7, marble)
  }
  // Estandartes azuis entre as colunas e a porta.
  for (const x of [11, 53]) {
    grid.box(x, 14, 44, 5, 17, 1, navy)
    grid.box(x, 30, 44, 5, 1, 2, gold)
    grid.box(x + 1, 21, 45, 3, 3, 1, gold)
  }

  // Entablamento e telhado azul de duas águas, com a moeda no frontão.
  grid.box(6, 36, 6, 58, 3, 51, marble)
  grid.box(5, 39, 5, 60, 1, 53, gold)
  for (let step = 0; step < 14; step++) {
    const w = 56 - step * 4
    grid.box(7 + step * 2, 40 + step, 7, w, 1, 48, marble)
    for (const x of [5 + step * 2, 7 + step * 2 + w]) {
      grid.box(x, 40 + step, 6, 2, 1, 51, slate)
      grid.box(x, 40 + step, 56, 2, 1, 1, gold)
    }
  }
  coin(grid, center, 47.5, 57, 8, 3, { face: goldLight, rim: goldDark })

  // Tambor com janelas azuis e cúpula dourada, coroada por uma moeda.
  const domeZ = 26
  grid.cylinder(center, 40, domeZ, 18.5, 9, marble)
  grid.cylinder(center, 49, domeZ, 17, 8, (x, y, z) => {
    const angle = Math.round((Math.atan2(z - domeZ, x - center) / Math.PI) * 24)
    return angle % 4 === 0 || y === 49 || y === 56 ? 0xf6f1e3 : navy
  })
  grid.cylinder(center, 57, domeZ, 18.6, 1, gold)
  for (let y = 0; y < 16; y++)
    grid.cylinder(center, 58 + y, domeZ, 17.2 * Math.sqrt(1 - (y / 16.5) ** 2), 1, (x, _, z) => {
      const rib = Math.round((Math.atan2(z - domeZ, x - center) / Math.PI) * 24) % 6 === 0
      return rib ? goldDark : y > 10 ? goldLight : gold
    })
  grid.cylinder(center, 73, domeZ, 4, 2, marble)
  coin(grid, center, 79, domeZ + 1, 5, 3, { face: goldLight, rim: goldDark })

  // Pilhas de moedas nos pedestais que ladeiam a escada.
  for (const x of [22, 45]) {
    grid.box(x - 1, 3, 51, 6, 5, 6, marble)
    grid.cylinder(x + 1.5, 8, 53.5, 2.4, 4, (_, y) => (y % 2 ? gold : goldDark))
  }

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
