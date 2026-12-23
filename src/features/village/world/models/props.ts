import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../../voxel/buildGeometry.ts'
import { VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { palette } from '../palette.ts'
import { bricks } from './parts.ts'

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

/** Escrivaninha do banqueiro: livro-caixa aberto, livros guardados, tinteiro com pena, moedas e balança. */
export function buildLedgerDesk(): BufferGeometry {
  const grid = new VoxelGrid(21, 21, 9)
  const { gold, goldDark, white } = palette
  // Dois gaveteiros e um tampo com friso dourado.
  for (const x of [1, 14]) {
    grid.box(x, 0, 1, 6, 8, 7, wood)
    grid.box(x, 0, 1, 6, 1, 7, woodDark)
    for (const y of [2, 5]) {
      grid.box(x + 1, y, 8, 4, 2, 1, woodLight)
      grid.box(x + 2, y + 1, 8, 2, 1, 1, gold)
    }
  }
  grid.box(7, 1, 1, 7, 7, 1, woodDark)
  grid.box(0, 8, 0, 21, 1, 9, woodDark)
  grid.box(0, 9, 0, 21, 1, 9, wood)
  grid.box(0, 8, 8, 21, 1, 1, goldDark)
  // Livro aberto, com as linhas das contas e a fita vermelha.
  grid.box(5, 10, 2, 10, 1, 6, 0x8a3f24)
  grid.box(6, 11, 2, 8, 1, 5, (x, _, z) => (x === 9 || x === 10 ? 0xe2cf9f : z % 2 ? 0x9a8a6a : 0xfff4d8))
  grid.box(10, 11, 7, 1, 1, 1, 0xc23b34)
  // Registros empilhados, com lombadas de cores diferentes.
  for (const [i, color] of [0x2f5597, 0x8a3f24, 0x3c6b45].entries()) {
    grid.box(0, 10 + i * 2, 1, 4, 2, 6, color)
    grid.box(0, 10 + i * 2, 7, 4, 1, 1, i % 2 ? gold : goldDark)
    grid.box(0, 11 + i * 2, 7, 4, 1, 1, color)
  }
  // Tinteiro e pena.
  grid.box(4, 10, 0, 2, 2, 2, ironDark)
  for (let i = 0; i < 4; i++) grid.box(5 + Math.floor(i / 2), 12 + i, 0, 1, 1, 1, white)
  // Balança de pratos e uma pilha de moedas.
  grid.box(15, 10, 1, 4, 1, 3, goldDark)
  grid.box(17, 11, 2, 1, 8, 1, gold)
  grid.box(13, 18, 2, 8, 1, 1, gold)
  for (const x of [13, 20]) grid.box(x, 15, 2, 1, 3, 1, goldDark)
  grid.box(12, 14, 1, 3, 1, 3, gold)
  grid.box(18, 14, 1, 3, 1, 3, gold)
  grid.box(17, 10, 5, 3, 3, 3, (_, y) => (y % 2 ? goldDark : gold))
  return buildVoxelGeometry(grid, { voxelSize: 0.1 })
}

/** Medidas da grade da fonte, iguais na pedra e na água para as duas se encaixarem. */
const FOUNTAIN_GRID = [27, 26, 27] as const
const FOUNTAIN_OPTIONS = { voxelSize: 0.2, sunken: 1 } as const
/** Onde cada fio de água desce, em blocos. */
const STREAMS = [[19, 13], [7, 13], [13, 19], [13, 7]] as const
const WATER_LEVEL = 5

/** Pontos em que os fios tocam a bacia, em unidades, a partir do centro da fonte. */
export const FOUNTAIN_SPLASHES = STREAMS.map(
  ([x, z]) =>
    [
      (x + 0.5 - FOUNTAIN_GRID[0] / 2) * FOUNTAIN_OPTIONS.voxelSize,
      (WATER_LEVEL - FOUNTAIN_OPTIONS.sunken) * FOUNTAIN_OPTIONS.voxelSize,
      (z + 0.5 - FOUNTAIN_GRID[2] / 2) * FOUNTAIN_OPTIONS.voxelSize,
    ] as const,
)

/** Fonte da praça: bacia redonda, coluna e um cristal azul no alto. A água é um modelo à parte. */
export function buildFountain(): BufferGeometry {
  const grid = new VoxelGrid(...FOUNTAIN_GRID)
  const rim = bricks(3, 2, stoneLight, stone, 0xdfe2e6)
  grid.cylinder(13, 0, 13, 13, 2, stoneDark)
  grid.cylinder(13, 2, 13, 12, 3, rim)
  for (let x = 0; x < 27; x++) for (let z = 0; z < 27; z++) if (Math.hypot(x - 13, z - 13) <= 10) grid.carve(x, 4, z, 1, 1, 1)
  grid.cylinder(13, 5, 13, 2.4, 6, rim)
  grid.cylinder(13, 11, 13, 5.4, 1, stone)
  grid.cylinder(13, 12, 13, 6, 1, stoneLight)
  for (let x = 0; x < 27; x++) for (let z = 0; z < 27; z++) if (Math.hypot(x - 13, z - 13) <= 4.6) grid.carve(x, 12, z, 1, 1, 1)
  grid.cylinder(13, 13, 13, 1.5, 2, stoneLight)
  for (let y = 0; y < 9; y++)
    grid.cylinder(13, 15 + y, 13, y < 3 ? 1 + y * 0.5 : 2 - (y - 3) * 0.32, 1, (x, _, z) => (x + z + y) % 3 ? 0x6fd6ff : 0xc9f3ff)
  return buildVoxelGeometry(grid, FOUNTAIN_OPTIONS)
}

/** Água da fonte: espelho da bacia, prato de cima e os quatro fios que caem dele. */
export function buildFountainWater(): BufferGeometry {
  const grid = new VoxelGrid(...FOUNTAIN_GRID)
  grid.cylinder(13, WATER_LEVEL - 1, 13, 10, 1, palette.water)
  grid.cylinder(13, 12, 13, 4.6, 1, palette.water)
  for (const [x, z] of STREAMS) grid.box(x, WATER_LEVEL, z, 1, 8, 1, palette.waterLight)
  return buildVoxelGeometry(grid, FOUNTAIN_OPTIONS)
}

const FLAG_VOXEL = 0.14
const FLAG_POLE = { height: 40, cloth: 27 } as const
/** Altura da base do tecido em um mastro sem escala. */
export const FLAG_CLOTH_HEIGHT = (FLAG_POLE.cloth - 1) * FLAG_VOXEL

/** Mastro de madeira com base de pedra e ponta dourada. */
export function buildFlagpole(): BufferGeometry {
  const grid = new VoxelGrid(5, FLAG_POLE.height, 5)
  grid.box(0, 0, 0, 5, 3, 5, bricks(3, 2, stone, stoneDark))
  grid.box(2, 3, 2, 1, FLAG_POLE.height - 5, 1, (_, y) => (y % 9 === 0 ? woodDark : wood))
  grid.box(1, FLAG_POLE.height - 3, 1, 3, 2, 3, palette.gold)
  grid.box(2, FLAG_POLE.height - 1, 2, 1, 1, 1, palette.goldDark)
  return buildVoxelGeometry(grid, { voxelSize: FLAG_VOXEL, sunken: 1 })
}

/** Tecido em duas cores com ponta em V. Começa em x = 0, no mastro, e cada coluna tem vértices para a onda. */
export function buildFlagCloth(color: number, stripe: number): BufferGeometry {
  const [w, h] = [14, 9]
  const grid = new VoxelGrid(w, h, 1)
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      if (x >= w - 4 + Math.abs(y - 4)) continue
      // A variação mínima entre colunas impede que elas virem uma face só, que não dobraria.
      grid.set(x, y, 0, (y >= 3 && y <= 5 ? stripe : color) ^ (x % 2))
    }
  return buildVoxelGeometry(grid, { voxelSize: FLAG_VOXEL, floating: true }).translate((w / 2 + 0.5) * FLAG_VOXEL, 0, 0)
}

const LETTERS: Record<string, readonly string[]> = {
  A: ['###', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
}

/** Escreve em blocos na face da frente. Letras sem desenho viram espaço. */
export function writeText(grid: VoxelGrid, text: string, x: number, y: number, z: number, color: number) {
  let cursor = x
  for (const letter of text) {
    const rows = LETTERS[letter]
    rows?.forEach((row, line) => [...row].forEach((dot, i) => dot === '#' && grid.set(cursor + i, y + 4 - line, z, color)))
    cursor += (rows?.[0]?.length ?? 1) + 1
  }
}

/** Altura do telhado do portal sobre os pilares, onde ficam as bandeiras. */
export const GATE_TOP = 58 * 0.17

/** Portal de entrada: pilares de tronco sobre pedra e, no alto, a placa com o nome do mundo sob um telhado. */
export function buildGate(): BufferGeometry {
  const grid = new VoxelGrid(114, 64, 16)
  const log = (x: number, y: number, z: number) => ((x + z) % 4 === 0 || y % 11 === 0 ? woodDark : wood)
  for (const x of [6, 102]) {
    grid.box(x - 1, 0, 3, 8, 5, 10, bricks(4, 2, stone, stoneDark, stoneLight))
    grid.box(x, 5, 5, 6, 53, 6, log)
    grid.box(x - 1, 37, 4, 8, 2, 8, woodDark)
    // Lanterna de cada pilar.
    grid.box(x + 1, 28, 11, 4, 1, 4, ironDark)
    grid.box(x + 1, 23, 11, 4, 5, 4, lantern)
    grid.box(x + 1, 22, 11, 4, 1, 4, ironDark)
  }
  // Mãos-francesas entre os pilares e a placa.
  for (let i = 0; i < 6; i++) {
    grid.box(12 + i, 42 + i, 7, 2, 2, 2, woodDark)
    grid.box(100 - i, 42 + i, 7, 2, 2, 2, woodDark)
  }

  grid.box(10, 48, 7, 94, 9, 3, (_, y) => (y % 3 === 1 ? wood : woodLight))
  for (const y of [48, 56]) grid.box(10, y, 7, 94, 1, 4, woodDark)
  writeText(grid, 'LUCAS WORLD', 36, 50, 10, 0xffe9a8)

  for (let step = 0; step < 4; step++)
    grid.box(6 + step * 2, 57 + step, 3 + step, 102 - step * 4, 1, 10 - step * 2, step % 2 ? 0xd9553d : 0xe8694a)
  grid.box(13, 61, 7, 88, 1, 2, 0xb8402f)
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
