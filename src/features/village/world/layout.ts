import type { projects } from '../../../content/projects.ts'

/**
 * Planta da vila. Uma unidade equivale a cerca de um metro.
 * x cresce para a direita, z cresce na direção da entrada e o chão vem de `groundHeight`.
 */
export type Point = readonly [x: number, z: number]

export interface Placement {
  at: Point
  /** Quartos de volta no sentido anti-horário: os blocos ficam sempre alinhados ao mundo. */
  turns?: number
  scale?: number
}

export const WORLD = { minX: -64, maxX: 64, minZ: -84, maxZ: 48 } as const

/** Onde o aventureiro vai aparecer, já voltado para a vila. `heading` 0 olha para -z. */
export const SPAWN = { at: [0, 28] as Point, heading: 0 }

/** Eixo da estrada: atravessa a vila da entrada até o vale do fundo. */
export const ROAD: readonly Point[] = [
  [4, 48],
  [0, 34],
  [0, 16],
  [1, 2],
  [0, -8],
  [7, -18],
  [14, -28],
  [14, -46],
  [24, -68],
  [20, -84],
]
export const ROAD_HALF_WIDTH = 2.7

export const PLAZA = { at: [0, -5] as Point, radius: 6.8 }

/** Caminhos que ligam a praça à porta de cada construção. */
export const PATHS: readonly (readonly [Point, Point])[] = [
  [[0, -1], [-14, 0.5]],
  [[0, -1], [13, 0.5]],
  [[-2, -10], [-3, -19]],
]
export const PATH_HALF_WIDTH = 1.5

export type BuildingId = 'clinic' | 'bank' | 'gym'

export interface BuildingSite {
  id: BuildingId
  /** Projeto de `content/projects.ts` que a construção representa. */
  projectId: (typeof projects)[number]['id']
  at: Point
  /** Metade da largura e da profundidade do terreno plano reservado à construção. */
  halfSize: Point
}

export const BUILDINGS: readonly BuildingSite[] = [
  { id: 'clinic', projectId: 'clinicagent', at: [-14, -7], halfSize: [8.5, 7] },
  { id: 'bank', projectId: 'pfm', at: [-3, -27], halfSize: [9, 8] },
  { id: 'gym', projectId: 'fitness', at: [15, -7], halfSize: [9.5, 7] },
]

export const GATE: Point = [0, 24]

/** Áreas em que a vegetação espalhada não entra. */
export const CLEARING = { at: [0, -8] as Point, radiusX: 31, radiusZ: 33 }

export const TREES = {
  oak: [
    { at: [-19, 17], scale: 1.15 },
    { at: [-28, 1], scale: 1.1, turns: 1 },
    { at: [29, 3], turns: 2 },
    { at: [-20, -19], scale: 1.2, turns: 3 },
    { at: [24, -21], scale: 1.15, turns: 1 },
  ],
  lime: [
    { at: [19, 13], scale: 1.05, turns: 1 },
    { at: [-29, -10], turns: 2 },
    { at: [8, -39], scale: 1.1 },
  ],
  blossom: [
    { at: [-22, 5], scale: 0.8 },
    { at: [-15, -28], scale: 0.95, turns: 2 },
    { at: [22, 6], scale: 0.85, turns: 3 },
  ],
  pine: [
    { at: [-24, 9], scale: 1.05 },
    { at: [25, 19], scale: 1.1 },
    { at: [30, -8], scale: 1.2, turns: 1 },
    { at: [-30, -24], scale: 1.25 },
    { at: [-17, -38], scale: 1.15 },
    { at: [3, -44], scale: 1.05, turns: 1 },
    { at: [28, -32], scale: 1.2 },
  ],
} satisfies Record<string, readonly Placement[]>

export const BUSHES: readonly Placement[] = [
  { at: [-24, 1.5] },
  { at: [-6, 2.5], scale: 0.8 },
  { at: [6.5, 3.5], scale: 0.85, turns: 1 },
  { at: [27.5, 0], turns: 2 },
  { at: [-13, -21], scale: 1.1 },
  { at: [7.2, -21], scale: 0.9, turns: 3 },
  { at: [-8, 14], scale: 0.9, turns: 1 },
  { at: [8.5, 14.5] },
  { at: [-10.5, 21.5], scale: 1.1, turns: 2 },
  { at: [10.5, 21.5], scale: 0.9 },
]

export const ROCKS: readonly Placement[] = [
  { at: [6, 21.5] },
  { at: [-8.5, 27.5], scale: 1.1, turns: 1 },
  { at: [-22, 8], scale: 1.3, turns: 2 },
  { at: [11, 9], scale: 0.8, turns: 3 },
  { at: [10, -13], turns: 1 },
  { at: [-12, -14], scale: 0.9 },
  { at: [19, -31], scale: 1.6, turns: 2 },
  { at: [26, 12], scale: 1.4 },
]

/** Canteiros: flores agrupadas perto de caminhos e fachadas, em vez de soltas pelo mapa. */
export const FLOWER_BEDS: readonly { at: Point; radius: number; petal: 'pink' | 'yellow' | 'white' | 'violet' }[] = [
  { at: [-5.6, 27.5], radius: 1.8, petal: 'yellow' },
  { at: [5.8, 28], radius: 1.8, petal: 'pink' },
  { at: [-7, 19], radius: 2, petal: 'violet' },
  { at: [7.5, 19.5], radius: 2, petal: 'white' },
  { at: [-5, 12], radius: 1.8, petal: 'white' },
  { at: [5.5, 11], radius: 1.9, petal: 'yellow' },
  { at: [-9.5, 5], radius: 1.8, petal: 'pink' },
  { at: [10, 6.5], radius: 2, petal: 'violet' },
  { at: [-22, 4], radius: 2, petal: 'white' },
  { at: [-11, -17.5], radius: 1.8, petal: 'yellow' },
  { at: [5, -16], radius: 1.4, petal: 'pink' },
  { at: [23, 5], radius: 2, petal: 'yellow' },
]

export const LAMPS: readonly Placement[] = [
  { at: [-3.9, 5] },
  { at: [6.4, -10.5] },
  { at: [-5, -12] },
  { at: [10, -25] },
]

export const BENCHES: readonly Placement[] = [
  { at: [-5.6, -6.5], turns: 1 },
  { at: [5.6, -6.5], turns: 3 },
]

export const FOUNTAIN: Placement = { at: PLAZA.at }

export const SIGNPOST: Placement = { at: [4.3, 5.4] }

export const BARRELS: readonly Placement[] = [
  { at: [-10.3, 23] },
  { at: [-11.2, 22.4], scale: 0.85 },
  { at: [18.5, -2.2], scale: 0.9 },
]
export const CRATES: readonly Placement[] = [
  { at: [10.4, 22.9] },
  { at: [11.5, 22.5], scale: 0.8, turns: 1 },
  { at: [17.4, -2.2], scale: 0.9 },
]

/** Escrivaninha do banqueiro, no alto da escadaria, ao lado da porta do cofre. */
export const LEDGER_DESK: Placement = { at: [-1.9, -22.15] }

/** Bandeiras: uma por construção, na cor dela, e duas no alto do portal. */
export const FLAGS: readonly (Placement & { color: number; stripe: number })[] = [
  { at: [-17.4, 2.6], color: 0x2ab5aa, stripe: 0xfbfaf3 },
  { at: [4.6, -17.6], color: 0x2f5597, stripe: 0xf7bf35 },
  { at: [10.4, 3.2], color: 0xf0802f, stripe: 0x353944 },
]
export const GATE_FLAGS: readonly Placement[] = [
  { at: [-7.9, 24], scale: 0.6 },
  { at: [7.9, 24], scale: 0.6 },
]

/** Trecho de cerca, de ponta a ponta e sempre reto em x ou z. */
export type FenceSection = readonly [Point, Point]

export const FENCES: readonly FenceSection[] = [
  [[-22, 24], [-10, 24]],
  [[10, 24], [22, 24]],
  [[-22, 24], [-22, 14]],
  [[22, 24], [22, 14]],
]

/**
 * Canteiro da obra da academia: o pátio entre a construção e a cerca, que só os trabalhadores usam.
 * A cerca encosta nas duas pontas da construção e, com o portão, fecha a volta toda.
 */
export const SITE_FENCES: readonly FenceSection[] = [
  [[7.2, -5.25], [7.2, -1.25]],
  [[7, -1.25], [13, -1.25]],
  [[17, -1.25], [23, -1.25]],
  [[22.8, -1.25], [22.8, -5.25]],
]
/** Chão do canteiro, de terra pisada. */
export const SITE_YARD = { at: [15, -3.2] as Point, halfSize: [8, 2.2] as Point }
export const SITE_GATE: Placement = { at: [15, -1.25] }
/** Placa pendurada na viga sobre a entrada: `height` é medida a partir do chão. */
export const SITE_SIGN = { at: [15, -4.84], height: 4.35 } as const satisfies Placement & { height: number }
export const WORKBENCH: Placement = { at: [9.2, -2.3] }
export const PLANK_PILES: readonly Placement[] = [{ at: [12.4, -2] }]
/** Onde o carregador pega as pedras, no pátio, e onde as deixa, dentro do salão. */
export const STONE_PILES: readonly Placement[] = [{ at: [10.75, -3.9] }, { at: [15, -9.7], turns: 1 }]
export const MASON_WALL: Placement = { at: [20.1, -2.25] }
