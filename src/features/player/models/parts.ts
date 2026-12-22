import type { Paint } from '../../village/voxel/VoxelGrid.ts'
import type { Vec3 } from '../../village/voxel/quads.ts'

/** Partes que se movem separadas. As mãos e os pés são soltos do corpo. */
export const ADVENTURER_PARTS = ['body', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot'] as const
export type AdventurerPart = (typeof ADVENTURER_PARTS)[number]

/**
 * Preenche blocos na posição do corpo: x = 0 é o centro, y = 0 é o chão e a frente é o lado de z menor.
 * Não depende do Three.js, então os retratos da seleção são gerados destes mesmos desenhos.
 */
export type Box = (x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint) => void

export interface PartDrawing {
  origin: Vec3
  size: Vec3
  draw: (box: Box) => void
}

export type AdventurerDrawing = Record<AdventurerPart, PartDrawing>

/*
 * Medidas comuns, as mesmas dos moradores: pés de 0 a 3, tronco de 4 a 10 e cabeça de 12 x 10 x 10
 * a partir de 10. A silhueta muda com roupa, cabelo e acessórios, não com a proporção.
 */

export const colors = {
  eyes: 0x2b2320,
  white: 0xfafaf5,
  cream: 0xfff4d8,
  steel: 0xc4ccd6,
  steelLight: 0xe3e9f0,
  steelDark: 0x8e98a6,
  iron: 0x4a4f5b,
  gold: 0xf7bf35,
  goldDark: 0xd1932a,
  leather: 0x7a4a28,
  leatherLight: 0x935d35,
  leatherDark: 0x54301b,
} as const

/** Tronco e cabeça, com folga em volta para chapéus, cabelos, capas e o que vai nas costas. */
export const body = (draw: (box: Box) => void): PartDrawing => ({ origin: [-12, 1, -9], size: [24, 32, 24], draw })

/** Repete cada bloco espelhado do outro lado do corpo. */
export const mirrored =
  (box: Box): Box =>
  (x, y, z, w, h, d, paint) => {
    box(x, y, z, w, h, d, paint)
    box(-x - w, y, z, w, h, d, paint)
  }

interface Face {
  skin: number
  brow?: number
  cheeks?: number
}

export function drawHead(box: Box, { skin, brow, cheeks }: Face) {
  const both = mirrored(box)
  box(-6, 10, -4, 12, 10, 10, skin)
  both(2, 12, -4, 1, 3, 1, colors.eyes)
  if (brow !== undefined) both(2, 16, -4, 2, 1, 1, brow)
  if (cheeks !== undefined) both(3, 11, -4, 2, 1, 1, cheeks)
}

const foot = (x: number, shoe: number, cuff: number): PartDrawing => ({
  origin: [x, 0, -3],
  size: [3, 3, 5],
  draw: (box) => {
    box(x, 0, -3, 3, 3, 5, shoe)
    box(x, 2, -3, 3, 1, 5, cuff)
  },
})
export const feet = (shoe: number, cuff: number) => ({ leftFoot: foot(-4, shoe, cuff), rightFoot: foot(1, shoe, cuff) })

/** Onde cada mão começa. O que ela segura é desenhado em volta, também na posição do corpo. */
const HANDS = { left: -9, right: 6 } as const

const hand = (side: keyof typeof HANDS, skin: number, cuff: number, hold?: (box: Box) => void): PartDrawing => ({
  origin: [HANDS[side] - 4, -1, -10],
  size: [11, 28, 16],
  draw: (box) => {
    box(HANDS[side], 5, -2, 3, 3, 3, skin)
    box(HANDS[side], 5, 0, 3, 3, 1, cuff)
    hold?.(box)
  },
})

interface Hands {
  skin: number
  cuff: number
  left?: (box: Box) => void
  right?: (box: Box) => void
}
export const hands = ({ skin, cuff, left, right }: Hands) => ({
  leftHand: hand('left', skin, cuff, left),
  rightHand: hand('right', skin, cuff, right),
})
