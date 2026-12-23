import { characterPart } from '../player/characterPart.ts'
import {
  eyes,
  face,
  feet,
  gold,
  goldDark,
  hand,
  HEAD,
  head,
  iron,
  ironDark,
  leather,
  leatherLight,
  paper,
  steel,
  white,
  type NpcModel,
} from './modelParts.ts'

/** Gente da obra da academia: o mestre e os três trabalhadores. */

const wood = 0xa86d38
const woodLight = 0xc88a4a
const stone = 0xb4b8bf
const stoneDark = 0x8b9099
const orange = 0xf0802f
const orangeDark = 0xd96a20

/** Mestre de obras: capacete de aba com friso dourado, barba grisalha, colete laranja, cinto de ferramentas e planta na prancheta. */
export function buildForeman(): NpcModel {
  const skin = 0xd99a6c
  const beard = 0xcfcabd
  const beardDark = 0xb3ad9f
  const shirt = 0xf0e2c4
  const trousers = 0x4b4238
  return {
    body: characterPart([-7, 2, -4], [14, 9, 9], (grid) => {
      grid.box(3, 1, 2, 8, 2, 5, trousers)
      // Mais encorpado que os outros, com o colete aberto sobre a camisa.
      grid.box(2, 3, 2, 10, 6, 5, orange)
      grid.box(5, 3, 1, 4, 6, 2, shirt)
      for (const x of [3, 9]) grid.box(x, 3, 1, 2, 6, 1, orange)
      for (const x of [4, 9]) grid.box(x, 3, 1, 1, 6, 1, orangeDark)
      grid.box(2, 5, 7, 10, 1, 1, paper)
      // Cinto largo: fivela, martelo de um lado, bolsa e formão do outro.
      grid.box(2, 2, 1, 10, 2, 7, leather)
      grid.box(6, 2, 0, 2, 2, 1, gold)
      grid.box(1, 0, 3, 1, 4, 1, woodLight)
      grid.box(1, 3, 2, 1, 2, 3, iron)
      grid.box(12, 0, 2, 1, 3, 4, leatherLight)
      grid.box(12, 3, 3, 1, 2, 1, steel)
      grid.box(9, 1, 0, 2, 2, 1, leatherLight)
      grid.set(10, 3, 0, woodLight)
    }),
    head: head((grid) => {
      face(grid, skin, beardDark)
      const { x, y, z } = HEAD
      // Barba cheia e bigode grisalhos.
      grid.box(x, y, z + 1, 12, 3, 6, beard)
      grid.box(x + 1, y - 1, z - 1, 10, 2, 5, beard)
      grid.box(x + 2, y + 1, z - 1, 8, 1, 1, white)
      grid.box(x + 5, y + 2, z - 1, 2, 1, 1, 0xc9875b)
      grid.box(x, y + 3, z + 7, 12, 5, 3, beardDark)
      for (const side of [x - 1, x + 12]) grid.box(side, y + 1, z + 3, 1, 6, 5, beardDark)
      // Capacete de ferro com aba, rebites e crista dourada.
      grid.box(x - 2, y + 8, z - 2, 16, 1, 15, steel)
      grid.box(x - 1, y + 9, z - 1, 14, 2, 12, goldDark)
      for (const rivet of [x, x + 4, x + 7, x + 11]) grid.set(rivet, y + 9, z - 2, gold)
      grid.box(x, y + 11, z, 12, 2, 10, steel)
      grid.box(x + 1, y + 13, z + 1, 10, 1, 8, stone)
      grid.box(x + 5, y + 11, z - 1, 2, 4, 12, gold)
    }),
    leftHand: hand(-1, skin, shirt, (grid) => {
      // Prancheta de madeira com a planta da academia.
      grid.box(1, 2, 4, 9, 9, 1, woodLight)
      grid.box(2, 3, 5, 7, 7, 1, 0x3d74a8)
      grid.box(3, 4, 5, 5, 1, 1, paper)
      grid.box(3, 8, 5, 5, 1, 1, paper)
      for (const x of [3, 7]) grid.box(x, 4, 5, 1, 5, 1, paper)
      grid.box(4, 10, 3, 3, 1, 2, iron)
    }, 8.5),
    rightHand: hand(1, skin, shirt, (grid) => {
      grid.box(5, 7, 3, 1, 1, 3, orange)
      grid.set(5, 7, 2, eyes)
    }, 8.5),
    ...feet(0x4a3021, leather),
  }
}

/** Carpinteira: lenço vermelho, trança, avental de couro e martelo. */
export function buildCarpenter(): NpcModel {
  const skin = 0xeab183
  const hair = 0x6b3d22
  const scarf = 0xc94a3a
  const shirt = 0x5b8f8a
  return {
    body: characterPart([-5, 3, -4], [10, 8, 9], (grid) => {
      grid.box(1, 0, 2, 8, 8, 5, shirt)
      grid.box(1, 0, 2, 8, 2, 5, 0x5a4a3c)
      // Avental com bolso, régua e alças cruzadas nas costas.
      grid.box(2, 0, 1, 6, 6, 1, leatherLight)
      grid.box(3, 1, 0, 4, 2, 1, leather)
      grid.box(6, 2, 0, 1, 3, 1, gold)
      for (const x of [2, 7]) grid.box(x, 6, 1, 1, 2, 1, leather)
      for (let i = 0; i < 6; i++) {
        grid.set(2 + i, 2 + i, 7, leather)
        grid.set(7 - i, 2 + i, 7, leather)
      }
    }),
    head: head((grid) => {
      face(grid, skin)
      const { x, y, z } = HEAD
      grid.box(x, y + 2, z + 7, 12, 7, 3, hair)
      for (const side of [x - 1, x + 12]) grid.box(side, y + 2, z + 3, 1, 6, 6, hair)
      grid.box(x, y + 6, z - 1, 5, 2, 1, hair)
      // Trança caída nas costas e lápis atrás da orelha.
      for (const [i, w] of [4, 3, 3, 2].entries()) grid.box(x + 6 - Math.floor(w / 2), y + 3 - i, z + 10, w, 1, 2, i % 2 ? 0x59311a : hair)
      grid.box(x + 13, y + 5, z + 1, 1, 1, 5, gold)
      // Lenço amarrado, com nó atrás.
      grid.box(x - 1, y + 8, z - 1, 14, 2, 12, scarf)
      grid.box(x, y + 10, z, 12, 2, 10, scarf)
      grid.box(x + 2, y + 12, z + 2, 8, 1, 6, scarf)
      for (const [i, k] of [[1, 2], [5, 5], [9, 1], [8, 8], [2, 7]] as const) grid.set(x + i, y + 11, z + k, paper)
      grid.box(x + 4, y + 7, z + 11, 4, 3, 1, 0xa93a2d)
    }),
    leftHand: hand(-1, skin, shirt),
    rightHand: hand(1, skin, shirt, (grid) => {
      // Martelo apontado para a frente, com a cabeça para baixo.
      grid.box(5, 7, 1, 1, 1, 9, woodLight)
      grid.box(4, 6, 0, 3, 3, 2, iron)
      grid.box(4, 5, 0, 3, 1, 2, ironDark)
    }),
    ...feet(leather, 0x5a4a3c),
  }
}

/** Carregador: ombros largos, colete de couro sem mangas, gorro e um bloco de pedra nos braços. */
export function buildPorter(): NpcModel {
  const skin = 0x9a603d
  const cap = 0x4f7a4a
  const tunic = 0xd8c39a
  return {
    body: characterPart([-7, 3, -4], [14, 9, 9], (grid) => {
      grid.box(3, 0, 2, 8, 3, 5, 0x4a5568)
      grid.box(2, 2, 2, 10, 6, 5, tunic)
      grid.box(1, 5, 2, 12, 3, 5, tunic)
      // Colete, cinto de corda e almofada de carga nos ombros.
      for (const x of [2, 9]) grid.box(x, 2, 1, 3, 6, 1, leather)
      grid.box(2, 2, 7, 10, 6, 1, leather)
      grid.box(2, 2, 1, 10, 1, 1, 0xe2cf9f)
      grid.box(5, 1, 0, 1, 2, 1, 0xe2cf9f)
      for (const x of [0, 11]) grid.box(x, 7, 2, 3, 2, 5, leatherLight)
    }),
    head: head((grid) => {
      face(grid, skin, 0x241c1c)
      const { x, y, z } = HEAD
      grid.box(x + 3, y, z - 1, 6, 2, 2, 0x241c1c)
      grid.box(x + 4, y + 1, z - 1, 4, 1, 1, 0x7a4629)
      grid.box(x, y + 3, z + 7, 12, 5, 3, 0x241c1c)
      // Gorro de lã dobrado, caído para trás.
      grid.box(x - 1, y + 7, z - 1, 14, 3, 12, (i) => (i % 2 ? cap : 0x41683d))
      grid.box(x, y + 10, z, 12, 2, 10, cap)
      grid.box(x + 1, y + 12, z + 3, 10, 2, 8, cap)
      grid.box(x + 4, y + 11, z + 11, 4, 3, 2, 0x41683d)
    }),
    leftHand: hand(-1, skin, 0xe2cf9f, undefined, 8.5),
    rightHand: hand(1, skin, 0xe2cf9f, undefined, 8.5),
    cargo: characterPart([-6, 4, -11], [12, 7, 6], (grid) => {
      grid.box(0, 0, 0, 12, 4, 6, (x, y) => (y === 0 || x === 5 ? stoneDark : stone))
      grid.box(2, 4, 1, 8, 3, 4, (x) => (x === 6 ? stoneDark : 0xc4bda9))
    }),
    ...feet(0x3f3a36, 0x4a5568),
  }
}

/** Pedreiro: chapéu mole de feltro, costeletas, camisa listrada empoeirada, colher e uma pedra na mão. */
export function buildMason(): NpcModel {
  const skin = 0xf4cba6
  const hair = 0xb5652d
  const felt = 0x7d7466
  const shirt = 0x8a6a9a
  return {
    body: characterPart([-5, 3, -4], [10, 8, 9], (grid) => {
      grid.box(1, 0, 2, 8, 8, 5, (_, y) => (y % 3 === 2 ? 0xcdb8d6 : shirt))
      grid.box(1, 0, 2, 8, 3, 5, 0x6d6353)
      // Suspensórios e joelheira de pano sujos de massa.
      for (const x of [2, 7]) {
        grid.box(x, 2, 1, 1, 6, 1, 0x4a3b2c)
        grid.box(x, 2, 7, 1, 6, 1, 0x4a3b2c)
      }
      grid.box(4, 1, 1, 2, 2, 1, 0xd8d2c2)
      grid.set(3, 5, 1, 0xd8d2c2)
    }),
    head: head((grid) => {
      face(grid, skin, hair)
      const { x, y, z } = HEAD
      for (const side of [x - 1, x + 12]) grid.box(side, y + 1, z + 1, 1, 7, 7, hair)
      grid.box(x, y + 2, z + 7, 12, 6, 3, hair)
      grid.box(x + 5, y + 2, z - 1, 2, 1, 1, 0xe3a981)
      // Chapéu de aba curta, amassado de um lado.
      grid.box(x - 2, y + 8, z - 2, 16, 1, 14, felt)
      grid.box(x, y + 9, z, 12, 1, 10, 0x4a3b2c)
      grid.box(x, y + 10, z, 12, 2, 10, felt)
      grid.box(x + 1, y + 12, z + 1, 6, 2, 8, felt)
      grid.box(x + 7, y + 12, z + 1, 4, 1, 8, 0x6d6557)
    }),
    leftHand: hand(-1, skin, shirt, (grid) => grid.box(3, 4, 2, 5, 3, 4, (x) => (x === 3 ? stoneDark : stone))),
    rightHand: hand(1, skin, shirt, (grid) => {
      // Colher de pedreiro.
      grid.box(5, 7, 3, 1, 1, 4, wood)
      grid.box(4, 6, 0, 3, 1, 3, steel)
    }),
    ...feet(0x5a4a3c, 0x6d6353),
  }
}
