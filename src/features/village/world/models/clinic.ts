import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { planter, roundedBox, speckle } from './parts.ts'

const wall = speckle(0xf7f8f3, 0xfcfcf8, 0xf0f3ee)
const teal = 0x2ab5aa
const tealDark = 0x1f8a86
const tealLight = 0x7fe0d6
const cross = 0x2fb866
const screen = 0x17414a
const pulse = 0x7dffd0
const paving = speckle(0xdfe6e4, 0xd3dcda, 0xe8eeec)

/** Vidro grande com esquadria fina. O brilho em diagonal acompanha a fachada. */
const glazing = (step: number, along: 'x' | 'z') => (x: number, y: number, z: number) => {
  const at = along === 'x' ? x : z
  if (at % step === 0) return tealDark
  return (at + y) % 9 < 2 ? palette.glassLight : palette.glass
}

/** Batimento cardíaco do painel da fachada: altura da linha em cada coluna. */
const HEARTBEAT = [2, 2, 2, 2, 3, 2, 1, 4, 5, 0, 2, 2, 3, 2, 2, 2, 2, 2] as const

/**
 * Clínica: volumes baixos, brancos e de cantos redondos, com telhado plano e jardim.
 * A torre da recepção sobe como um farol, com uma grande cruz em cada face.
 */
export function buildClinic(): BufferGeometry {
  const grid = new VoxelGrid(66, 55, 54)

  // Ala térrea da sala de espera, com janelas de ponta a ponta e telhado-jardim.
  roundedBox(grid, { x: 3, y: 0, z: 8, w: 26, h: 17, d: 28, radius: 5, paint: wall })
  roundedBox(grid, { x: 2, y: 0, z: 7, w: 28, h: 3, d: 30, radius: 6, paint: palette.stoneLight })
  grid.box(8, 5, 35, 14, 9, 1, glazing(7, 'x'))
  grid.box(3, 5, 13, 1, 9, 18, glazing(6, 'z'))
  roundedBox(grid, { x: 1, y: 17, z: 6, w: 30, h: 2, d: 32, radius: 6, paint: teal })
  roundedBox(grid, { x: 3, y: 19, z: 8, w: 26, h: 1, d: 28, radius: 5, paint: speckle(palette.leaf[1], palette.leaf[2], palette.leaf[3]) })
  for (const [x, z, tone] of [[7, 33, palette.petals.pink], [12, 34, palette.petals.white], [17, 32, palette.petals.pink], [5, 26, palette.petals.white], [20, 34, palette.petals.white]] as const)
    grid.box(x, 20, z, 2, 1, 2, tone)
  grid.ellipsoid(9, 20, 28, 3.4, 3, 3.4, speckle(palette.leaf[2], palette.leaf[3]))

  // Ala de dois andares, com consultórios em cima e painel de batimentos na fachada.
  roundedBox(grid, { x: 39, y: 0, z: 8, w: 24, h: 27, d: 27, radius: 5, paint: wall })
  roundedBox(grid, { x: 38, y: 0, z: 7, w: 26, h: 3, d: 29, radius: 6, paint: palette.stoneLight })
  grid.box(44, 5, 34, 14, 7, 1, glazing(7, 'x'))
  grid.box(62, 5, 13, 1, 7, 17, glazing(6, 'z'))
  grid.box(44, 20, 34, 14, 5, 1, glazing(7, 'x'))
  grid.box(62, 20, 13, 1, 5, 17, glazing(6, 'z'))
  roundedBox(grid, { x: 37, y: 27, z: 6, w: 28, h: 2, d: 31, radius: 6, paint: teal })
  grid.box(41, 12, 35, 20, 8, 1, tealDark)
  grid.box(42, 13, 35, 18, 6, 1, screen)
  HEARTBEAT.forEach((height, i) => {
    const next = HEARTBEAT[i + 1] ?? height
    grid.box(42 + i, 13 + Math.min(height, next), 35, 1, Math.max(1, Math.abs(next - height)), 1, pulse)
  })
  // Painéis solares inclinados para a frente.
  for (const x of [43, 53])
    for (let i = 0; i < 6; i++) grid.box(x, 29, 24 - i, 8, 1 + i, 1, (px, y) => (y < 28 + i ? palette.stone : (px - x) % 4 === 3 ? 0x9fc4ea : 0x2d5fa8))

  // Torre da recepção.
  grid.box(24, 0, 10, 18, 31, 28, wall)
  grid.box(24, 0, 10, 18, 3, 29, palette.stoneLight)
  for (const x of [24, 40]) grid.box(x, 3, 37, 2, 28, 1, teal)
  grid.box(27, 20, 37, 12, 8, 1, glazing(6, 'x'))
  grid.box(27, 3, 37, 12, 13, 1, (x, y) => (x === 32 || x === 33 || y === 15 ? tealDark : (x + y) % 8 < 2 ? palette.glassLight : palette.glass))
  grid.box(23, 31, 9, 20, 2, 30, teal)

  // Farol da clínica: a torre continua acima do telhado com uma cruz em cada face.
  // A cruz é verde porque a vermelha é um emblema protegido.
  grid.box(25, 33, 15, 16, 20, 16, wall)
  for (const x of [24, 40]) for (const z of [14, 30]) grid.box(x, 33, z, 2, 20, 2, teal)
  for (const [from, to] of [[36, 50], [41, 45]] as const) {
    const half = from === 36 ? 2 : 7
    for (const z of [14, 31]) grid.box(33 - half, from, z, half * 2, to - from, 1, cross)
    for (const x of [24, 41]) grid.box(x, from, 23 - half, 1, to - from, half * 2, cross)
  }
  roundedBox(grid, { x: 23, y: 53, z: 13, w: 20, h: 2, d: 20, radius: 3, paint: teal })

  // Marquise da entrada sobre dois pilares e rampa clara.
  roundedBox(grid, { x: 21, y: 17, z: 36, w: 24, h: 2, d: 13, radius: 5, paint: teal })
  roundedBox(grid, { x: 21, y: 19, z: 36, w: 24, h: 1, d: 13, radius: 5, paint: wall })
  for (const x of [23, 41]) grid.box(x, 0, 45, 2, 17, 2, wall)
  grid.box(22, 0, 38, 22, 2, 12, paving)
  grid.box(27, 1, 38, 12, 1, 11, tealLight)

  // Espera ao ar livre: piso claro, banco, jardineira e guarda-sol.
  roundedBox(grid, { x: 2, y: 0, z: 38, w: 20, h: 2, d: 15, radius: 4, paint: paving })
  for (const x of [8, 17]) grid.box(x, 2, 39, 1, 2, 3, tealDark)
  grid.box(7, 4, 39, 12, 1, 4, tealLight)
  grid.box(7, 5, 38, 12, 4, 1, teal)
  planter(grid, 5, 2, 50, 14, palette.petals.pink)
  grid.box(4, 2, 45, 1, 14, 1, palette.white)
  for (let i = 0; i < 3; i++) grid.cylinder(6, 15 + i, 45, 5.5 - i * 1.7, 1, (x, _, z) => ((x + z) % 6 < 3 ? teal : palette.white))

  // Totem de autoatendimento ao lado da entrada.
  grid.box(48, 0, 40, 6, 2, 4, paving)
  grid.box(49, 2, 41, 4, 9, 2, wall)
  grid.box(49, 7, 43, 4, 4, 1, screen)
  grid.box(50, 8, 43, 2, 2, 1, pulse)

  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}
