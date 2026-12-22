import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../village/voxel/buildGeometry.ts'
import type { Vec3 } from '../village/voxel/quads.ts'
import { VoxelGrid } from '../village/voxel/VoxelGrid.ts'

/** Partes que se movem separadas. As mãos e os pés são soltos do corpo, como nas silhuetas da seleção. */
export type AdventurerPart = 'body' | 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot'

export type AdventurerParts = Record<AdventurerPart, { geometry: BufferGeometry; position: Vec3 }>

const VOXEL = 0.09

const skin = 0xf2bd8f
const hair = 0x7a4524
const steel = 0xc4ccd6
const steelDark = 0x8e98a6
const tunic = 0x2f7fd1
const tunicDark = 0x2563a8
const leather = 0x7a4a28
const gold = 0xf7bf35
const crest = 0xe0483e

/**
 * Monta uma parte e guarda onde ela fica no corpo. `origin` é o canto da grade em blocos,
 * com o personagem centrado em x = 0, os pés em y = 0 e a frente voltada para -z.
 */
function part(origin: Vec3, size: Vec3, draw: (grid: VoxelGrid) => void) {
  const grid = new VoxelGrid(...size)
  draw(grid)
  return {
    geometry: buildVoxelGeometry(grid, { voxelSize: VOXEL, floating: true }),
    position: [(origin[0] + size[0] / 2) * VOXEL, origin[1] * VOXEL, (origin[2] + size[2] / 2) * VOXEL] as const,
  }
}

const boot = (x: number) =>
  part([x, 0, -3], [3, 3, 5], (grid) => {
    grid.box(0, 0, 0, 3, 3, 5, leather)
    grid.box(0, 2, 0, 3, 1, 5, 0x935d35)
  })

/** Espadachim: mesmos volumes da silhueta `adventurer-sword.svg`, agora com cores e rosto. */
function buildSwordsman(): AdventurerParts {
  return {
    body: part([-7, 4, -5], [14, 19, 13], (grid) => {
      // Tronco com cinto e capa curta.
      grid.box(3, 0, 3, 8, 6, 5, tunic)
      grid.box(3, 1, 3, 8, 1, 5, leather)
      grid.box(6, 1, 3, 2, 1, 1, gold)
      grid.box(3, 0, 8, 8, 6, 1, crest)
      // Cabeça, com cabelo atrás e dos lados.
      grid.box(1, 6, 1, 12, 10, 10, skin)
      grid.box(1, 7, 7, 12, 9, 4, hair)
      for (const x of [1, 12]) grid.box(x, 9, 3, 1, 7, 4, hair)
      for (const x of [4, 9]) grid.box(x, 8, 1, 1, 3, 1, 0x2b2320)
      // Elmo com aba e crista.
      grid.box(0, 12, 0, 14, 5, 12, steel)
      grid.box(0, 12, 0, 14, 1, 12, steelDark)
      grid.box(6, 12, 0, 2, 5, 1, gold)
      grid.box(6, 17, 1, 2, 2, 10, crest)
    }),
    rightHand: part([6, 3, -5], [3, 19, 6], (grid) => {
      grid.box(0, 2, 3, 3, 3, 3, skin)
      grid.box(0, 2, 5, 3, 3, 1, tunicDark)
      // Espada erguida à frente da mão.
      grid.box(1, 1, 2, 1, 4, 1, leather)
      grid.box(0, 5, 2, 3, 1, 1, gold)
      grid.box(1, 6, 2, 1, 12, 1, steel)
    }),
    leftHand: part([-9, 2, -4], [5, 8, 5], (grid) => {
      grid.box(2, 3, 2, 3, 3, 3, skin)
      grid.box(2, 3, 4, 3, 3, 1, tunicDark)
      // Escudo com borda de metal.
      grid.box(0, 0, 1, 5, 8, 1, steelDark)
      grid.box(1, 1, 1, 3, 6, 1, tunic)
      grid.box(2, 3, 0, 1, 2, 1, gold)
    }),
    leftFoot: boot(-4),
    rightFoot: boot(1),
  }
}

/** Personagens disponíveis. A futura seleção só precisa escolher uma destas chaves. */
export const ADVENTURERS = { sword: buildSwordsman } satisfies Record<string, () => AdventurerParts>

export type AdventurerId = keyof typeof ADVENTURERS
