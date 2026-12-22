import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, plate, speckle } from './parts.ts'

const { iron, ironDark, wood, woodDark, woodLight } = palette
const orange = 0xf0802f
const orangeDark = 0xd96a20
const red = 0xd9443c
const redDark = 0xb23430
const graphite = 0x4b5160
const graphiteLight = 0x5d6475
const stone = bricks(6, 3, 0x9ea3ab, 0x8b9099, 0xaeb3ba)
const planks = (x: number) => (x % 4 === 0 ? woodDark : x % 8 < 4 ? wood : woodLight)

/** Eixo do grande halter que forma o prédio. */
const AXIS = { y: 15, z: 22 } as const

/**
 * Academia: o próprio prédio é um halter deitado. O salão de madeira é a barra e as pontas são
 * anilhas gigantes; na frente, entre elas, fica o pátio de treino.
 */
export function buildGym(): BufferGeometry {
  const grid = new VoxelGrid(74, 44, 56)

  // Salão: base de pedra, tábuas entre pilares e teto metálico em arco.
  grid.box(15, 0, 8, 44, 17, 28, planks)
  grid.box(15, 0, 7, 44, 5, 30, stone)
  for (let z = 5; z < 40; z++) {
    const height = Math.round(Math.sqrt(Math.max(0, 16.5 ** 2 - (z - AXIS.z) ** 2)))
    if (height < 2) continue
    grid.box(15, 16, z, 44, Math.max(1, height - 2), 1, wood)
    grid.box(15, 14 + height, z, 44, 2, 1, (x) => ((x - 15) % 11 < 2 ? orange : x % 2 ? graphite : graphiteLight))
  }
  for (const x of [15, 26, 46, 57]) grid.box(x, 0, 36, 2, 17, 2, woodDark)
  grid.box(15, 15, 36, 44, 2, 2, ironDark)

  // Anilhas: a grande e a pequena de cada lado, com aro vermelho e ponta da barra.
  const disc = (radius: number, rim: number, face: number, faceDark: number) => (_: number, y: number, z: number) => {
    const distance = Math.hypot(y - AXIS.y, z - AXIS.z)
    if (distance > radius - 3) return rim
    return distance > radius - 4.2 ? ironDark : distance > 9 && distance < 10.5 ? faceDark : face
  }
  for (const [big, small, tip] of [[9, 4, 1], [59, 65, 70]] as const) {
    plate(grid, big, AXIS.y, AXIS.z, 21, 6, disc(21, red, graphite, iron))
    plate(grid, small, AXIS.y, AXIS.z, 14.5, 5, disc(14.5, orange, ironDark, graphite))
    plate(grid, tip, AXIS.y, AXIS.z, 4.4, 3, palette.stoneLight)
  }

  // Entrada larga, com batente vermelho e saco de pancada no interior escuro.
  grid.box(28, 0, 36, 18, 18, 2, red)
  grid.box(30, 0, 36, 14, 15, 2, ironDark)
  grid.carve(30, 2, 30, 14, 13, 8)
  grid.box(30, 2, 29, 14, 13, 1, speckle(0x6b3a22, 0x74412a))
  grid.box(36, 12, 32, 1, 3, 1, palette.stoneDark)
  grid.box(35, 5, 31, 3, 8, 3, (_, y) => (y === 10 ? 0xfff0d6 : redDark))
  // Janelas baixas com grade de ferro.
  for (const x of [18, 48]) {
    grid.box(x, 6, 36, 8, 8, 1, ironDark)
    grid.box(x + 1, 7, 36, 6, 6, 1, (i, y) => ((i - x) % 3 === 0 ? ironDark : (i + y) % 7 < 2 ? palette.glassLight : palette.glass))
  }
  // Emblema sobre a porta: um halter pequeno em relevo.
  grid.box(26, 18, 36, 22, 9, 2, ironDark)
  grid.box(29, 21, 38, 16, 2, 1, palette.stoneLight)
  for (const [x, h] of [[30, 4], [32, 7], [40, 7], [42, 4]] as const) grid.box(x, 22 - Math.floor(h / 2), 38, 2, h, 1, orange)

  // Pátio de treino: tablado com beirada de ferro e faixas de corrida.
  grid.box(5, 0, 38, 60, 2, 17, (x, _, z) => (z === 54 || x === 5 || x === 64 ? ironDark : Math.floor(x / 3) % 2 ? wood : woodLight))
  for (const x of [30, 43]) grid.box(x, 1, 38, 1, 1, 17, orange)

  // Supino com barra carregada.
  grid.box(15, 2, 45, 5, 3, 5, red)
  for (const x of [13, 21]) grid.box(x, 2, 45, 1, 9, 1, iron)
  grid.box(8, 10, 45, 19, 1, 1, palette.stoneLight)
  for (const [x, radius, tone] of [[9, 3.4, ironDark], [11, 2.6, orangeDark], [22, 2.6, orangeDark], [24, 3.4, ironDark]] as const)
    plate(grid, x, 10, 45, radius, 2, tone)

  // Kettlebell gigante, a escultura do pátio.
  grid.ellipsoid(60, 6, 47, 4.6, 4.6, 4.6, (_, y) => (y === 6 || y === 7 ? 0xfff0d6 : red))
  grid.box(57, 1, 44, 7, 2, 7, redDark)
  for (const x of [57, 62]) grid.box(x, 10, 46, 2, 4, 3, iron)
  grid.box(57, 14, 46, 7, 2, 3, iron)

  // Anilhas empilhadas, da maior para a menor.
  for (const [i, tone] of [ironDark, red, graphiteLight, orange].entries()) grid.cylinder(50, 2 + i, 43, 3.6 - i * 0.5, 1, tone)

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
