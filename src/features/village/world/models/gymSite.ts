import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { hash } from '../noise.ts'
import { palette } from '../palette.ts'
import { bricks, speckle } from './parts.ts'

const { iron, stone, stoneDark, stoneLight, wood, woodDark, woodLight } = palette
const rope = 0xd9bf86
const rubble = bricks(6, 3, stone, 0xa9a79f, stoneLight, 0xbdb7a8)
const footing = bricks(8, 2, stoneDark, 0x979a9f)
const planks = (_: number, y: number, z: number) => (y % 3 === 0 ? woodDark : hash(Math.floor(y / 3), Math.floor(z / 9)) > 0.5 ? wood : woodLight)
const longPlanks = (x: number, y: number) => (y % 3 === 0 ? woodDark : hash(Math.floor(y / 3), Math.floor(x / 11)) > 0.5 ? wood : woodLight)

/** Fiadas de pedra ainda sem o topo acertado: a altura muda a cada pedra, nunca abaixo de `least`. */
const unfinished = (at: number, least: number, extra: number) => least + Math.floor(hash(Math.floor(at / 6), 17) * (extra + 1)) * 3

/**
 * Obra da futura academia, um salão largo de pedra e madeira. O lado esquerdo está mais adiantado,
 * com paredes e telhado começados; o direito ainda é só pedra, pilares e andaime.
 */
export function buildGymSite(): BufferGeometry {
  const grid = new VoxelGrid(74, 44, 56)
  addWalls(grid)
  addFrame(grid)
  addScaffold(grid)
  return buildVoxelGeometry(grid, { voxelSize: 0.25, sunken: 1 })
}

function addWalls(grid: VoxelGrid) {
  // Fundação e contrapiso de terra batida.
  grid.box(5, 0, 8, 64, 2, 28, footing)
  grid.box(8, 1, 11, 58, 1, 22, speckle(0xb58a55, 0xc0955e, 0xa97f4c))

  // Fundo: tábuas até o alto à esquerda, que descem em degraus até a pedra nua.
  for (let x = 5; x < 69; x++) {
    grid.box(x, 2, 8, 1, x < 45 ? 9 : unfinished(x, 6, 1), 3, rubble)
    const boards = x < 30 ? 13 : x < 37 ? 9 : x < 45 ? 4 : 0
    grid.box(x, 11, 9, 1, boards, 1, longPlanks)
  }
  // Lados: o esquerdo já fechado e o direito ainda em fiadas.
  grid.box(5, 2, 8, 3, 9, 28, rubble)
  grid.box(6, 11, 8, 1, 13, 19, planks)
  grid.box(6, 11, 27, 1, 7, 6, planks)
  for (let z = 8; z < 36; z++) grid.box(66, 2, z, 3, unfinished(z, 6, 1), 1, rubble)

  // Frente: parede baixa com a estrutura à mostra, e o vão largo da entrada.
  grid.box(5, 2, 33, 23, 9, 3, rubble)
  grid.box(5, 11, 33, 23, 1, 3, woodDark)
  for (let x = 47; x < 69; x++) grid.box(x, 2, 33, 1, unfinished(x + 3, 6, 1), 3, rubble)
  for (const x of [26, 44]) {
    grid.box(x, 2, 32, 4, 17, 5, rubble)
    grid.box(x, 2, 32, 4, 2, 5, footing)
    grid.box(x, 19, 32, 4, 1, 5, stoneDark)
  }
}

function addFrame(grid: VoxelGrid) {
  // Madeira nova, mais clara que as tábuas das paredes.
  const beam = (x: number, y: number, z: number) => (hash(Math.floor((x + z) / 9), Math.floor(y / 9), 7) > 0.6 ? 0xbb7f43 : woodLight)
  // Pilares e vigas de amarração.
  for (const x of [5, 27, 44, 66]) for (const z of [8, 33]) grid.box(x, 2, z, 3, 22, 3, beam)
  grid.box(4, 24, 8, 66, 3, 3, beam)
  grid.box(4, 24, 33, 47, 3, 3, beam)
  for (const x of [5, 27, 44]) grid.box(x, 24, 8, 3, 3, 28, beam)
  grid.box(30, 20, 33, 14, 3, 3, wood)
  // Montantes da parede da frente e escoras em diagonal.
  for (const x of [12, 19]) grid.box(x, 12, 34, 2, 12, 2, woodLight)
  for (let i = 0; i < 5; i++) grid.box(8 + i, 12 + i * 2, 34, 2, 2, 1, woodDark)
  for (const [x, step] of [[30, 1], [43, -1]] as const) for (let i = 0; i < 4; i++) grid.box(x + i * step, 16 + i, 34, 1, 2, 2, woodLight)
  for (let i = 0; i < 9; i++) grid.box(65 - i, 23 - i * 2, 9, 2, 2, 2, woodLight)

  // Tesouras do telhado de duas águas, com cumeeira e terças só até a metade.
  const slope = (step: number) => 27 + Math.floor(step * 0.8)
  for (const x of [5, 16, 27, 44])
    for (let step = 0; step < 14; step++) for (const z of [8 + step, 34 - step]) grid.box(x, slope(step), z, 2, 2, 2, beam)
  for (const x of [5, 27, 44]) grid.box(x, 27, 21, 2, 11, 2, woodDark)
  grid.box(3, 38, 21, 45, 2, 2, woodDark)
  // A do meio ainda não tem viga embaixo: uma terça de cada lado a prende às vizinhas.
  for (const step of [2, 7]) for (const z of [8 + step, 34 - step]) grid.box(5, slope(step) + 2, z, 41, 1, 2, woodLight)
  // Tábuas já pregadas: a água do fundo quase pronta e a da frente começada, com pontas desiguais.
  for (let step = 0; step < 14; step++) {
    const row = Math.floor(step / 2)
    const tone = row % 2 ? wood : woodLight
    grid.box(4, slope(step) + 3, 8 + step, 21 + Math.floor(hash(row, 3) * 5) * 2, 1, 1, tone)
    if (step < 7) grid.box(4, slope(step) + 3, 35 - step, 10 + Math.floor(hash(row, 5) * 4) * 2, 1, 1, tone)
  }
}

function addScaffold(grid: VoxelGrid) {
  const deck = (x: number, _: number, z: number) => (z % 2 ? woodLight : x % 11 === 0 ? woodDark : 0xb97d43)
  // Postes amarrados com corda, dois andares e guarda-corpo.
  for (const x of [48, 57, 66])
    for (const z of [37, 42]) {
      grid.box(x, 0, z, 2, x === 48 ? 31 : 27, 1, wood)
      for (const y of [11, 20]) grid.box(x, y, z, 2, 1, 1, rope)
    }
  grid.box(47, 12, 37, 22, 1, 6, deck)
  grid.box(47, 21, 37, 22, 1, 6, deck)
  for (const y of [16, 25]) grid.box(47, y, 42, 22, 1, 1, woodDark)
  for (let i = 0; i < 9; i++) grid.box(49 + i, 3 + i, 42, 1, 1, 1, woodDark)
  for (let i = 0; i < 8; i++) grid.box(65 - i, 13 + i, 42, 1, 1, 1, woodDark)
  // Escada até o primeiro andar.
  for (const x of [60, 64]) grid.box(x, 0, 43, 1, 16, 1, woodLight)
  for (let y = 2; y < 15; y += 2) grid.box(61, y, 43, 3, 1, 1, wood)
  // Pedras, balde e tábuas esperando em cima.
  grid.box(51, 13, 38, 4, 2, 3, rubble)
  grid.box(52, 15, 38, 2, 1, 3, stoneLight)
  grid.cylinder(61, 13, 39, 1.2, 2, iron)
  grid.box(58, 22, 38, 9, 1, 2, woodLight)
  // Pau de carga com um bloco suspenso ao lado da entrada.
  grid.box(43, 29, 37, 8, 1, 1, woodDark)
  grid.box(44, 19, 37, 1, 10, 1, rope)
  grid.box(42, 16, 37, 5, 3, 3, (x) => (x === 44 ? rope : stone))
}
