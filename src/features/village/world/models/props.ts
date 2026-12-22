import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks, speckle } from './parts.ts'

const { wood, woodLight, woodDark, iron, ironDark, lantern, stoneLight, stoneDark, stone } = palette

/** Comprimento de um módulo de cerca, em unidades do mundo. */
export const FENCE_LENGTH = 2

/** Módulo de cerca ao longo de x, com um mourão e duas travessas. */
export function buildFence(): BufferGeometry {
  const grid = new VoxelGrid(16, 14, 4)
  for (const y of [5, 9]) grid.box(0, y, 1, 16, 2, 1, (x) => (x % 7 === 3 ? wood : woodLight))
  grid.box(6, 0, 0, 3, 12, 3, wood)
  grid.box(6, 12, 0, 3, 1, 3, woodLight)
  grid.set(7, 13, 1, woodLight)
  return buildVoxelGeometry(grid, { voxelSize: FENCE_LENGTH / 16, sunken: 1 })
}

/** Poste com lanterna pendurada. */
export function buildLamp(): BufferGeometry {
  const grid = new VoxelGrid(13, 30, 7)
  grid.box(1, 0, 1, 5, 3, 5, stoneDark)
  grid.box(2, 3, 2, 3, 24, 3, wood)
  grid.box(2, 25, 2, 10, 2, 3, woodDark)
  for (let i = 0; i < 4; i++) grid.box(5 + i, 21 + i, 3, 1, 1, 1, woodDark)
  grid.box(9, 23, 3, 1, 2, 1, iron)
  grid.box(7, 22, 1, 5, 1, 5, ironDark)
  grid.box(8, 18, 2, 3, 4, 3, lantern)
  for (const [x, z] of [[7, 1], [11, 1], [7, 5], [11, 5]] as const) grid.box(x, 17, z, 1, 5, 1, ironDark)
  grid.box(7, 17, 1, 5, 1, 5, ironDark)
  return buildVoxelGeometry(grid, { voxelSize: 0.125, sunken: 1 })
}

export function buildBench(): BufferGeometry {
  const grid = new VoxelGrid(18, 10, 7)
  for (const x of [1, 15]) grid.box(x, 0, 1, 2, 4, 5, ironDark)
  for (const z of [1, 3, 5]) grid.box(0, 4, z, 18, 1, 1, z === 3 ? wood : woodLight)
  grid.box(0, 4, 2, 18, 1, 1, wood)
  for (const y of [6, 8]) grid.box(0, y, 0, 18, 1, 1, woodLight)
  for (const x of [1, 15]) grid.box(x, 4, 0, 2, 5, 1, ironDark)
  return buildVoxelGeometry(grid, { voxelSize: 0.125 })
}

/** Placa de direções: três tábuas em ponta, sem texto. */
export function buildSignpost(): BufferGeometry {
  const grid = new VoxelGrid(23, 26, 7)
  grid.box(10, 0, 2, 3, 25, 3, wood)
  grid.box(9, 25, 1, 5, 1, 5, woodDark)
  const boards = [
    { y: 18, toLeft: true, color: 0x3fbdb1 },
    { y: 13, toLeft: false, color: 0xf58b3a },
    { y: 8, toLeft: true, color: palette.gold },
  ]
  for (const { y, toLeft, color } of boards) {
    grid.box(toLeft ? 3 : 7, y, 5, 13, 4, 1, woodLight)
    // A ponta colorida tem a cor da construção para onde a placa aponta.
    for (const [i, inset] of [0, 0, 1].entries()) grid.box(toLeft ? 2 - i : 20 + i, y + inset, 5, 1, 4 - inset * 2, 1, color)
  }
  return buildVoxelGeometry(grid, { voxelSize: 0.125, sunken: 1 })
}

export function buildBarrel(): BufferGeometry {
  const grid = new VoxelGrid(9, 10, 9)
  for (let y = 0; y < 10; y++)
    grid.cylinder(4, y, 4, y === 0 || y === 9 ? 3.3 : 4.1, 1, y === 2 || y === 7 ? iron : (x, _, z) => ((x + z) % 3 ? wood : woodLight))
  grid.cylinder(4, 9, 4, 2.4, 1, woodDark)
  return buildVoxelGeometry(grid, { voxelSize: 0.125 })
}

export function buildCrate(): BufferGeometry {
  const grid = new VoxelGrid(9, 9, 9)
  grid.box(0, 0, 0, 9, 9, 9, woodDark)
  grid.box(1, 1, 0, 7, 7, 9, (_, y) => (y % 3 === 0 ? wood : woodLight))
  grid.box(0, 1, 1, 9, 7, 7, (_, y) => (y % 3 === 0 ? wood : woodLight))
  grid.box(1, 8, 1, 7, 1, 7, (x) => (x % 3 === 0 ? wood : woodLight))
  return buildVoxelGeometry(grid, { voxelSize: 0.125 })
}

/** Fonte da praça: bacia redonda, coluna e um cristal azul no alto. */
export function buildFountain(): BufferGeometry {
  const grid = new VoxelGrid(27, 26, 27)
  const rim = bricks(3, 2, stoneLight, stone, 0xdfe2e6)
  const water = speckle(palette.water, palette.water, palette.waterLight)
  grid.cylinder(13, 0, 13, 13, 2, stoneDark)
  grid.cylinder(13, 2, 13, 12, 3, rim)
  grid.cylinder(13, 4, 13, 10, 1, water)
  grid.cylinder(13, 5, 13, 2.4, 6, rim)
  grid.cylinder(13, 11, 13, 5.4, 1, stone)
  grid.cylinder(13, 12, 13, 6, 1, stoneLight)
  grid.cylinder(13, 12, 13, 4.6, 1, water)
  for (const [x, z] of [[19, 13], [7, 13], [13, 19], [13, 7]] as const) grid.box(x, 5, z, 1, 8, 1, palette.waterLight)
  grid.cylinder(13, 13, 13, 1.5, 2, stoneLight)
  for (let y = 0; y < 9; y++)
    grid.cylinder(13, 15 + y, 13, y < 3 ? 1 + y * 0.5 : 2 - (y - 3) * 0.32, 1, (x, _, z) => (x + z + y) % 3 ? 0x6fd6ff : 0xc9f3ff)
  return buildVoxelGeometry(grid, { voxelSize: 0.2, sunken: 1 })
}

const LETTERS: Record<string, readonly string[]> = {
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
}

/** Escreve em blocos na face da frente. Letras sem desenho viram espaço. */
function carveText(grid: VoxelGrid, text: string, x: number, y: number, z: number, color: number) {
  let cursor = x
  for (const letter of text) {
    const rows = LETTERS[letter]
    rows?.forEach((row, line) => [...row].forEach((dot, i) => dot === '#' && grid.set(cursor + i, y + 4 - line, z, color)))
    cursor += (rows?.[0]?.length ?? 1) + 1
  }
}

/** Portal de entrada: pilares de tronco sobre pedra e, no alto, a placa com o nome do mundo sob um telhado. */
export function buildGate(): BufferGeometry {
  const grid = new VoxelGrid(112, 64, 16)
  const log = (x: number, y: number, z: number) => ((x + z) % 4 === 0 || y % 11 === 0 ? woodDark : wood)
  for (const x of [8, 98]) {
    grid.box(x - 2, 0, 2, 10, 4, 12, bricks(4, 2, stone, stoneDark, stoneLight))
    grid.box(x - 1, 4, 3, 8, 2, 10, stoneLight)
    grid.box(x, 6, 5, 6, 44, 6, log)
    grid.box(x - 1, 34, 4, 8, 2, 8, woodDark)
    // Lanterna de cada pilar.
    grid.box(x + 1, 26, 11, 4, 1, 4, ironDark)
    grid.box(x + 1, 21, 11, 4, 5, 4, lantern)
    grid.box(x + 1, 20, 11, 4, 1, 4, ironDark)
  }
  // Mãos-francesas entre os pilares e a placa.
  for (let i = 0; i < 6; i++) {
    grid.box(14 + i, 37 + i, 7, 2, 2, 2, woodDark)
    grid.box(96 - i, 37 + i, 7, 2, 2, 2, woodDark)
  }

  grid.box(12, 43, 7, 88, 9, 3, (_, y) => (y % 3 === 1 ? wood : woodLight))
  for (const y of [43, 51]) grid.box(12, y, 7, 88, 1, 4, woodDark)
  carveText(grid, 'CUBE WORLD', 37, 45, 10, 0xffe9a8)

  for (let step = 0; step < 6; step++)
    grid.box(1 + step * 2, 52 + step, 2 + step, 110 - step * 4, 1, 12 - step * 2, step % 2 ? 0xd9553d : 0xe8694a)
  grid.box(12, 58, 7, 88, 1, 2, 0xb8402f)
  return buildVoxelGeometry(grid, { voxelSize: 0.17, sunken: 1 })
}

/** Nuvem baixa e larga, de base reta. */
export function buildCloud(): BufferGeometry {
  const grid = new VoxelGrid(24, 6, 12)
  const paint = (_: number, y: number) => (y === 0 ? 0xdff2fc : 0xffffff)
  grid.ellipsoid(11, 0, 6, 10.5, 2.6, 5, paint)
  grid.ellipsoid(8, 1, 6, 5, 3.8, 3.8, paint)
  grid.ellipsoid(15, 1, 5, 4.4, 2.8, 3.4, paint)
  return buildVoxelGeometry(grid, { voxelSize: 1.5, floating: true })
}
