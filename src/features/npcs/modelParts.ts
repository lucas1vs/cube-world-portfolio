import { characterPart, type CharacterPart } from '../player/characterPart.ts'
import type { VoxelGrid } from '../village/voxel/VoxelGrid.ts'

/**
 * Partes que se movem separadas, como nas do visitante. Aqui a cabeça também é solta do tronco,
 * para o morador olhar em volta sem girar o corpo.
 */
export const NPC_PARTS = ['body', 'head', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot'] as const
export type NpcPart = (typeof NPC_PARTS)[number]
export type NpcModel = Record<NpcPart, CharacterPart> & {
  /** O que ele leva nos braços. Acompanha o tronco e só aparece enquanto `carrying` vale. */
  cargo?: CharacterPart
}

/** Altura do quadril em blocos: o tronco, a cabeça e as mãos se inclinam a partir daqui. */
export const HIP = 4

export const eyes = 0x2b2320
export const white = 0xfafaf5
export const offWhite = 0xe6ebe6
export const green = 0x2fb866
export const teal = 0x2ab5aa
export const steel = 0xc4ccd6
export const iron = 0x4a4f5b
export const ironDark = 0x353944
export const gold = 0xf7bf35
export const goldDark = 0xd1932a
export const leather = 0x7a4a28
export const leatherLight = 0x935d35
export const paper = 0xfff4d8

/*
 * Medidas comuns a todos, em blocos: pés de 0 a 3, tronco de 4 a 10 e cabeça de 12 x 10 x 10
 * a partir de 10. Cada morador muda a silhueta com roupa, cabelo e acessórios, não com a proporção.
 */

/** Grade da cabeça com folga em volta, para chapéu e cabelo. O rosto começa em (HEAD.x, HEAD.y, HEAD.z). */
export const HEAD = { x: 3, y: 1, z: 3 } as const
export const head = (draw: (grid: VoxelGrid) => void) =>
  characterPart([-9, 9, -7], [18, 24, 18], draw, [0, 10, 1])

export const face = (grid: VoxelGrid, skin: number, brow?: number) => {
  const { x, y, z } = HEAD
  grid.box(x, y, z, 12, 10, 10, skin)
  for (const eye of [3, 8]) {
    grid.box(x + eye, y + 2, z, 1, 3, 1, eyes)
    if (brow !== undefined) grid.box(x + eye - (eye === 3 ? 1 : 0), y + 6, z, 2, 1, 1, brow)
  }
}

const foot = (x: number, shoe: number, cuff: number) =>
  characterPart([x, 0, -3], [3, 3, 5], (grid) => {
    grid.box(0, 0, 0, 3, 3, 5, shoe)
    grid.box(0, 2, 1, 3, 1, 4, cuff)
  })
export const feet = (shoe: number, cuff: number) => ({ leftFoot: foot(-4, shoe, cuff), rightFoot: foot(1, shoe, cuff) })

/** Lado do corpo: -1 é a esquerda do personagem e 1 é a direita. */
type Side = -1 | 1

/** Mão de três blocos com punho, em uma grade com folga para o que ela segura. A mão começa em (4, 6, 6). */
export const hand = (side: Side, skin: number, cuff: number, hold?: (grid: VoxelGrid) => void, reach = 7.5) =>
  characterPart(
    [side * reach - 5.5, -1, -8],
    [11, 26, 12],
    (grid) => {
      grid.box(4, 6, 6, 3, 3, 3, skin)
      grid.box(4, 6, 8, 3, 3, 1, cuff)
      hold?.(grid)
    },
    [side * reach, 6.5, -0.5],
  )
