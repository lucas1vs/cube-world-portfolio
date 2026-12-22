import { characterPart, type CharacterPart } from '../player/characterPart.ts'
import type { VoxelGrid } from '../village/voxel/VoxelGrid.ts'

/**
 * Partes que se movem separadas, como nas do visitante. Aqui a cabeça também é solta do tronco,
 * para o morador olhar em volta sem girar o corpo.
 */
export const NPC_PARTS = ['body', 'head', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot'] as const
export type NpcPart = (typeof NPC_PARTS)[number]
export type NpcModel = Record<NpcPart, CharacterPart>

/** Altura do quadril em blocos: o tronco, a cabeça e as mãos se inclinam a partir daqui. */
export const HIP = 4

const eyes = 0x2b2320
const white = 0xfafaf5
const offWhite = 0xe6ebe6
const green = 0x2fb866
const teal = 0x2ab5aa
const steel = 0xc4ccd6
const iron = 0x4a4f5b
const ironDark = 0x353944
const gold = 0xf7bf35
const goldDark = 0xd1932a
const leather = 0x7a4a28
const leatherLight = 0x935d35
const paper = 0xfff4d8

/*
 * Medidas comuns a todos, em blocos: pés de 0 a 3, tronco de 4 a 10 e cabeça de 12 x 10 x 10
 * a partir de 10. Cada morador muda a silhueta com roupa, cabelo e acessórios, não com a proporção.
 */

/** Grade da cabeça com folga em volta, para chapéu e cabelo. O rosto começa em (HEAD.x, HEAD.y, HEAD.z). */
const HEAD = { x: 3, y: 1, z: 3 } as const
const head = (draw: (grid: VoxelGrid) => void) =>
  characterPart([-9, 9, -7], [18, 24, 18], draw, [0, 10, 1])

const face = (grid: VoxelGrid, skin: number, brow?: number) => {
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
const feet = (shoe: number, cuff: number) => ({ leftFoot: foot(-4, shoe, cuff), rightFoot: foot(1, shoe, cuff) })

/** Lado do corpo: -1 é a esquerda do personagem e 1 é a direita. */
type Side = -1 | 1

/** Mão de três blocos com punho, em uma grade com folga para o que ela segura. A mão começa em (4, 6, 6). */
const hand = (side: Side, skin: number, cuff: number, hold?: (grid: VoxelGrid) => void, reach = 7.5) =>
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

/** Clínica: jaleco longo e aberto na barra, estetoscópio, touca com cruz verde e prancheta. */
function buildNurse(): NpcModel {
  const skin = 0xc98a5e
  const hair = 0x4a2a22
  return {
    body: characterPart([-6, 3, -4], [12, 8, 9], (grid) => {
      grid.box(2, 1, 2, 8, 7, 5, white)
      // Barra do jaleco mais larga que o tronco.
      grid.box(1, 0, 1, 10, 3, 7, white)
      grid.box(1, 0, 1, 10, 1, 7, green)
      grid.box(5, 0, 1, 2, 3, 1, teal)
      grid.box(5, 3, 2, 2, 5, 1, teal)
      // Estetoscópio e crachá.
      for (const x of [4, 7]) grid.box(x, 4, 1, 1, 4, 1, ironDark)
      grid.box(4, 3, 1, 2, 1, 1, ironDark)
      grid.set(4, 3, 0, steel)
      grid.box(8, 5, 1, 2, 1, 1, green)
    }),
    head: head((grid) => {
      face(grid, skin)
      const { x, y, z } = HEAD
      // Cabelo chanel, com franja de lado e coque.
      grid.box(x, y + 2, z + 6, 12, 9, 5, hair)
      for (const side of [x - 1, x + 12]) grid.box(side, y, z + 2, 1, 10, 8, hair)
      grid.box(x, y + 9, z, 12, 2, 10, hair)
      grid.box(x, y + 7, z - 1, 7, 3, 1, hair)
      grid.box(x + 3, y + 5, z + 11, 6, 5, 3, hair)
      grid.box(x + 3, y + 7, z + 11, 6, 1, 3, green)
      // Touca alta com a cruz verde, a mesma cor do farol da clínica.
      grid.box(x + 1, y + 11, z + 1, 10, 1, 7, offWhite)
      grid.box(x + 1, y + 12, z + 1, 10, 4, 5, white)
      grid.box(x + 1, y + 11, z, 10, 1, 1, green)
      grid.box(x + 5, y + 12, z, 2, 4, 1, green)
      grid.box(x + 4, y + 13, z, 4, 2, 1, green)
    }),
    leftHand: hand(-1, skin, white, (grid) => {
      // Prancheta apoiada na mão, com a folha voltada para ela.
      grid.box(2, 5, 4, 7, 8, 1, leatherLight)
      grid.box(3, 6, 5, 5, 6, 1, paper)
      for (const y of [7, 9]) grid.box(4, y, 5, 3, 1, 1, teal)
      grid.box(4, 12, 4, 3, 1, 2, steel)
    }),
    rightHand: hand(1, skin, white),
    ...feet(white, green),
  }
}

/** Banco: livro-caixa junto ao peito, cartola, monóculo, bigode, casaca com cauda, relógio de bolso e bengala. */
function buildBanker(): NpcModel {
  const skin = 0xf4cba6
  const coat = 0x6b4128
  const coatDark = 0x50301f
  const vest = 0xdca038
  const mustache = 0xb9b4a6
  const ledger = 0x8a3f24
  return {
    body: characterPart([-6, 1, -4], [12, 10, 11], (grid) => {
      grid.box(2, 3, 2, 8, 7, 5, coat)
      grid.box(4, 3, 1, 4, 7, 2, vest)
      grid.box(3, 4, 1, 1, 6, 1, coatDark)
      grid.box(8, 4, 1, 1, 6, 1, coatDark)
      grid.box(4, 9, 1, 4, 1, 1, white)
      grid.box(5, 7, 0, 2, 2, 1, 0x2f5597)
      for (const y of [4, 6]) grid.set(5, y, 0, gold)
      // Relógio de bolso preso ao colete pela corrente, e cauda da casaca.
      grid.box(6, 6, 0, 2, 1, 1, goldDark)
      grid.box(7, 4, 0, 2, 2, 1, gold)
      grid.set(7, 5, 0, white)
      grid.box(2, 3, 7, 8, 7, 1, coat)
      for (const x of [2, 7]) grid.box(x, 0, 7, 3, 5, 2, coatDark)
    }),
    head: head((grid) => {
      face(grid, skin, mustache)
      const { x, y, z } = HEAD
      grid.box(x, y, z + 7, 12, 8, 4, mustache)
      for (const side of [x - 1, x + 12]) grid.box(side, y + 1, z + 3, 1, 6, 5, mustache)
      // Bigode largo de pontas viradas e monóculo.
      grid.box(x + 2, y + 1, z - 1, 8, 1, 1, white)
      for (const tip of [x + 1, x + 10]) grid.box(tip, y + 1, z - 1, 1, 2, 1, white)
      grid.box(x + 5, y + 2, z - 1, 2, 1, 1, skin)
      for (const [i, j, w, h] of [[7, 1, 3, 1], [7, 5, 3, 1], [6, 2, 1, 3], [10, 2, 1, 3]] as const)
        if (j > 1) grid.box(x + i, y + j, z - 1, w, h, 1, gold)
      // Cartola com fita dourada.
      grid.box(x - 1, y + 9, z - 1, 14, 1, 13, coatDark)
      grid.box(x + 2, y + 10, z + 1, 8, 8, 8, coat)
      grid.box(x + 1, y + 17, z, 10, 1, 10, coatDark)
      grid.box(x + 2, y + 10, z + 1, 8, 2, 8, gold)
    }),
    leftHand: hand(-1, white, coatDark, (grid) => {
      // Livro-caixa: folhas entre duas capas de couro, lombada com frisos, cantoneiras, moeda e fita.
      grid.box(1, 3, 2, 9, 11, 4, ledger)
      grid.box(1, 4, 3, 8, 9, 2, paper)
      grid.box(1, 13, 3, 8, 1, 2, paper)
      grid.box(1, 3, 3, 8, 1, 2, paper)
      for (const y of [5, 11]) grid.box(9, y, 2, 1, 1, 4, gold)
      for (const [x, y] of [[1, 3], [1, 12], [7, 3], [7, 12]] as const) grid.box(x, y, 2, 2, 2, 1, gold)
      grid.box(4, 6, 1, 3, 5, 1, gold)
      grid.box(3, 7, 1, 5, 3, 1, gold)
      grid.box(5, 7, 1, 1, 3, 1, goldDark)
      grid.box(3, 1, 3, 1, 3, 1, 0xc23b34)
    }),
    rightHand: hand(1, white, coatDark, (grid) => {
      grid.box(5, 1, 5, 1, 10, 1, coatDark)
      grid.box(4, 10, 4, 3, 2, 3, gold)
      grid.set(5, 1, 5, gold)
    }),
    ...feet(0x3b2519, coatDark),
  }
}

/** Academia: ombros largos, regata laranja, faixa na testa, topete, apito, toalha e halter. */
function buildTrainer(): NpcModel {
  const skin = 0x9a603d
  const hair = 0x241c1c
  const crest = 0xf2cf63
  const orange = 0xf0802f
  const red = 0xd9443c
  return {
    body: characterPart([-7, 3, -4], [14, 9, 10], (grid) => {
      // Short, cintura e um peito bem mais largo que o dos outros.
      grid.box(3, 0, 2, 8, 3, 6, ironDark)
      for (const x of [3, 10]) grid.box(x, 0, 2, 1, 3, 6, orange)
      grid.box(2, 3, 2, 10, 2, 6, orange)
      grid.box(1, 5, 1, 12, 3, 7, orange)
      for (const x of [0, 12]) grid.box(x, 5, 2, 2, 3, 5, skin)
      grid.box(4, 7, 1, 6, 1, 1, skin)
      // Raio no peito, apito e toalha nas costas.
      grid.box(6, 5, 0, 2, 1, 1, paper)
      grid.box(5, 6, 0, 2, 1, 1, paper)
      for (const x of [4, 9]) grid.box(x, 5, 0, 1, 2, 1, ironDark)
      grid.box(8, 4, 0, 2, 1, 1, gold)
      grid.box(2, 8, 1, 2, 1, 7, white)
      grid.box(10, 8, 1, 2, 1, 7, white)
      grid.box(2, 5, 8, 10, 4, 1, white)
      grid.box(2, 6, 8, 10, 1, 1, red)
    }),
    head: head((grid) => {
      face(grid, skin, hair)
      const { x, y, z } = HEAD
      grid.box(x + 3, y + 1, z, 6, 1, 1, 0x7a4629)
      grid.box(x, y + 4, z + 7, 12, 6, 3, hair)
      // Faixa com nó atrás, lados raspados e topete em crista.
      grid.box(x - 1, y + 6, z - 1, 14, 2, 12, red)
      grid.box(x + 7, y + 4, z + 11, 2, 4, 1, red)
      grid.box(x + 4, y + 3, z + 11, 2, 5, 1, red)
      grid.box(x, y + 9, z, 12, 1, 10, 0x5f3a29)
      grid.box(x + 4, y + 10, z - 1, 4, 3, 11, crest)
      grid.box(x + 4, y + 13, z - 1, 4, 2, 7, crest)
      grid.box(x + 4, y + 15, z, 4, 1, 3, crest)
    }),
    leftHand: hand(-1, skin, red, undefined, 8.5),
    rightHand: hand(
      1,
      skin,
      red,
      (grid) => {
        // Halter atravessado na mão, na mesma forma do prédio.
        grid.box(5, 7, 1, 1, 1, 11, steel)
        for (const z of [2, 10]) grid.box(3, 5, z, 5, 5, 2, ironDark)
        for (const z of [4, 9]) grid.box(4, 6, z, 3, 3, 1, orange)
      },
      8.5,
    ),
    ...feet(red, white),
  }
}

/** Aventureiro: óculos na testa, cachecol, cajado e uma mochila maior que o tronco. */
function buildExplorer(): NpcModel {
  const skin = 0xeab183
  const hair = 0xc4572a
  const hairDark = 0xa04420
  const jacket = 0x4c7a3d
  const jacketDark = 0x3a6130
  const canvas = 0xc9a066
  return {
    body: characterPart([-8, 3, -4], [16, 18, 15], (grid) => {
      grid.box(4, 1, 2, 8, 6, 5, jacket)
      grid.box(4, 0, 2, 8, 2, 5, jacketDark)
      grid.box(4, 2, 2, 8, 1, 5, leather)
      grid.box(7, 2, 1, 2, 1, 1, gold)
      for (const x of [5, 10]) grid.box(x, 2, 1, 1, 5, 1, leatherLight)
      // Cachecol vermelho com a ponta caída na frente.
      grid.box(3, 6, 1, 10, 2, 7, 0xd9443c)
      grid.box(5, 3, 0, 2, 4, 1, 0xd9443c)
      grid.box(5, 3, 0, 2, 1, 1, paper)
      // Mochila com bolsos, saco de dormir enrolado em cima e lanterna pendurada.
      grid.box(3, 0, 8, 10, 10, 5, canvas)
      grid.box(3, 7, 8, 10, 3, 6, leatherLight)
      grid.box(5, 1, 13, 6, 4, 1, leatherLight)
      grid.box(7, 4, 13, 2, 1, 2, gold)
      grid.box(1, 10, 8, 14, 4, 5, 0x3f7fb8)
      for (const x of [4, 11]) grid.box(x, 10, 8, 1, 4, 5, leather)
      for (const x of [1, 14]) grid.box(x, 11, 9, 1, 2, 3, paper)
      grid.box(13, 5, 9, 1, 1, 1, iron)
      grid.box(13, 1, 9, 3, 1, 3, iron)
      grid.box(13, 2, 9, 3, 2, 3, 0xffe27a)
      grid.box(13, 4, 9, 3, 1, 3, iron)
    }),
    head: head((grid) => {
      face(grid, skin, hairDark)
      const { x, y, z } = HEAD
      // Cabelo ruivo espetado.
      grid.box(x, y + 5, z + 6, 12, 5, 4, hair)
      for (const side of [x - 1, x + 12]) grid.box(side, y + 3, z + 3, 1, 7, 6, hair)
      grid.box(x, y + 9, z, 12, 2, 10, hair)
      for (const [i, k, h] of [[0, 2, 2], [3, 0, 3], [6, 2, 4], [9, 1, 2], [2, 6, 3], [7, 6, 2]] as const)
        grid.box(x + i, y + 11, z + k, 3, h, 3, h > 2 ? hair : hairDark)
      grid.box(x + 4, y, z - 1, 4, 1, 1, hairDark)
      // Óculos de proteção na testa.
      grid.box(x - 1, y + 7, z - 1, 14, 2, 1, leather)
      for (const lens of [x + 1, x + 7]) {
        grid.box(lens, y + 6, z - 2, 4, 4, 1, goldDark)
        grid.box(lens + 1, y + 7, z - 2, 2, 2, 1, 0x8fdcf0)
      }
    }),
    leftHand: hand(-1, leatherLight, jacketDark),
    rightHand: hand(1, leatherLight, jacketDark, (grid) => {
      // Cajado de caminhada com um cristal na ponta.
      grid.box(5, 1, 5, 1, 21, 1, leather)
      for (const [x, z] of [[4, 5], [6, 5], [5, 4], [5, 6]] as const) grid.box(x, 19, z, 1, 2, 1, leatherLight)
      grid.box(5, 22, 5, 1, 3, 1, 0xa6e8fa)
      grid.box(4, 22, 5, 3, 1, 1, 0x6fd6ff)
    }),
    ...feet(leather, leatherLight),
  }
}

/** Morador: chapéu de palha, macacão remendado, camisa listrada e cesta da horta. */
function buildVillager(): NpcModel {
  const skin = 0xf2bd8f
  const hair = 0xe0b04a
  const straw = 0xeccb6b
  const strawDark = 0xd3ab4b
  const denim = 0x4a78b5
  const denimDark = 0x38609a
  const shirt = 0xf3e3c3
  return {
    body: characterPart([-5, 3, -4], [10, 8, 9], (grid) => {
      grid.box(1, 1, 2, 8, 7, 5, (_, y) => (y % 2 ? shirt : 0xd98a6a))
      grid.box(1, 0, 2, 8, 4, 5, denim)
      grid.box(2, 4, 1, 6, 2, 1, denim)
      grid.box(4, 3, 1, 2, 2, 1, denimDark)
      for (const x of [2, 7]) {
        grid.box(x, 5, 1, 1, 3, 1, denimDark)
        grid.box(x, 4, 7, 1, 4, 1, denimDark)
        grid.set(x, 5, 1, gold)
      }
      grid.box(7, 1, 1, 1, 2, 1, 0xd98a6a)
    }),
    head: head((grid) => {
      face(grid, skin)
      const { x, y, z } = HEAD
      for (const cheek of [x + 1, x + 9]) grid.box(cheek, y + 1, z, 2, 1, 1, 0xe99a78)
      grid.box(x, y + 2, z + 7, 12, 7, 4, hair)
      for (const side of [x - 1, x + 12]) grid.box(side, y + 3, z + 2, 1, 6, 7, hair)
      grid.box(x + 2, y + 7, z - 1, 8, 1, 1, hair)
      // Chapéu largo que afina em degraus, com fita e uma flor.
      const weave = (i: number, j: number, k: number) => ((i + j + k) % 3 ? straw : strawDark)
      grid.box(x - 3, y + 8, z - 2, 18, 1, 14, weave)
      grid.box(x - 2, y + 8, z - 3, 16, 1, 16, weave)
      grid.box(x - 1, y + 9, z - 1, 14, 2, 12, 0x3fa53f)
      grid.box(x, y + 11, z, 12, 1, 10, weave)
      grid.box(x + 2, y + 12, z + 2, 8, 1, 6, weave)
      grid.box(x + 4, y + 13, z + 4, 4, 1, 2, straw)
      grid.box(x + 8, y + 9, z - 2, 3, 2, 1, 0xff7c9c)
      grid.set(x + 9, y + 9, z - 3, gold)
    }),
    leftHand: hand(-1, skin, shirt, (grid) => {
      // Cesta pendurada na mão, com cenouras e folhas.
      grid.box(5, 6, 3, 1, 1, 8, strawDark)
      for (const z of [3, 10]) grid.box(5, 4, z, 1, 3, 1, strawDark)
      grid.box(3, 2, 3, 5, 3, 8, (x, y, z) => ((x + y + z) % 2 ? leatherLight : 0xb07a45))
      grid.box(4, 4, 4, 3, 1, 6, 0x3b2519)
      for (const [x, z] of [[4, 4], [5, 7]] as const) {
        grid.box(x, 4, z, 2, 2, 2, 0xf58b3a)
        grid.set(x, 6, z, 0x55b944)
      }
      grid.box(4, 5, 8, 1, 1, 2, 0x55b944)
    }, 8.5),
    rightHand: hand(1, skin, shirt),
    ...feet(0x5b7d3a, 0x486630),
  }
}

export const NPC_MODELS = {
  nurse: buildNurse,
  banker: buildBanker,
  trainer: buildTrainer,
  explorer: buildExplorer,
  villager: buildVillager,
} satisfies Record<string, () => NpcModel>

export type NpcId = keyof typeof NPC_MODELS
