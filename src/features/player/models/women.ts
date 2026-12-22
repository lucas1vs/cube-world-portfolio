import { body, colors, drawHead, feet, hands, mirrored, type AdventurerDrawing } from './parts.ts'

const { steel, steelLight, steelDark, gold, goldDark, leather, leatherLight, leatherDark, white, cream } = colors

/** Diadema com asas, trança loira nas costas, armadura clara com saia azul, lança e escudo redondo. */
function guardian(): AdventurerDrawing {
  const skin = 0xf7d0ab
  const hair = 0xf0c455
  const hairDark = 0xd6a339
  const sky = 0x35b3c9
  const skyDark = 0x2590a6
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, steelLight)
      box(-3, 7, -3, 6, 2, 1, steelLight)
      box(-1, 6, -3, 2, 3, 1, gold)
      box(-4, 5, -2, 8, 1, 5, gold)
      // Saia com placas nas laterais.
      box(-5, 2, -4, 10, 3, 8, sky)
      box(-5, 2, -4, 10, 1, 8, white)
      both(4, 3, -2, 2, 2, 5, steel)
      both(4, 7, -3, 3, 3, 6, steelLight)
      both(4, 7, -3, 3, 1, 6, gold)
      drawHead(box, { skin, cheeks: 0xeea488 })
      box(-6, 10, 3, 12, 10, 4, hair)
      box(-6, 19, -4, 12, 2, 10, hair)
      both(6, 10, -2, 1, 10, 8, hair)
      both(5, 9, -4, 2, 8, 2, hair)
      box(-6, 18, -5, 12, 2, 1, hair)
      box(-6, 17, -5, 4, 1, 1, hair)
      // Trança grossa, visível também de trás.
      for (let i = 0; i < 4; i++) box(-2, 12 - i * 3, 7, 4, 3, 3, i % 2 ? hairDark : hair)
      box(-2, 4, 7, 4, 1, 3, sky)
      box(-1, 2, 7, 2, 2, 2, hair)
      // Diadema e asas abertas para trás.
      box(-7, 20, -5, 14, 1, 12, gold)
      box(-1, 19, -6, 2, 3, 1, gold)
      box(-1, 20, -7, 2, 1, 1, 0x6fd6ff)
      both(7, 16, -2, 1, 5, 5, white)
      both(8, 18, -1, 1, 5, 6, steelLight)
      both(9, 20, 1, 1, 5, 6, white)
      both(10, 22, 3, 1, 5, 5, steelLight)
      both(10, 27, 5, 1, 2, 3, white)
    }),
    ...hands({
      skin: steelLight,
      cuff: gold,
      left: (box) => {
        box(-11, 3, -4, 6, 8, 1, white)
        box(-12, 4, -4, 8, 6, 1, gold)
        box(-11, 4, -4, 6, 6, 1, sky)
        box(-9, 5, -5, 2, 4, 1, gold)
        box(-10, 6, -5, 4, 2, 1, gold)
      },
      right: (box) => {
        box(7, 0, -3, 1, 19, 1, leatherLight)
        box(6, 17, -3, 3, 1, 1, gold)
        box(6, 18, -3, 3, 3, 1, steelLight)
        box(7, 21, -3, 1, 3, 1, steelLight)
        box(8, 12, -3, 1, 4, 3, skyDark)
      },
    }),
    ...feet(steel, gold),
  }
}

/** Cabelo cacheado e volumoso, galhada com flores, vestido de folhas e cajado vivo. */
function druid(): AdventurerDrawing {
  const skin = 0x8a5231
  const curl = (x: number, y: number, z: number) => ((x + y * 2 + z * 3 + 60) % 5 < 2 ? 0x5c3426 : 0x46261d)
  const leaf = 0x6cb33f
  const leafDark = 0x4b8a34
  const dress = 0xe9c98f
  const antler = 0xc79b63
  const pink = 0xff7c9c
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, dress)
      box(-4, 5, -2, 8, 1, 5, leather)
      // Saia de folhas em duas camadas de pontas.
      box(-5, 3, -4, 10, 2, 8, leaf)
      for (let x = -5; x < 5; x += 2) {
        box(x, 1, -4, 1, 2, 8, leafDark)
        box(x + 1, 2, -4, 1, 1, 8, leaf)
      }
      box(-6, 8, -3, 12, 2, 7, leaf)
      for (let x = -6; x < 6; x += 3) box(x, 7, -3, 2, 1, 7, leafDark)
      box(-1, 7, -4, 2, 2, 1, pink)
      drawHead(box, { skin, cheeks: 0xa8603f })
      box(-2, 11, -4, 4, 1, 1, 0x6f3d25)
      // Cachos: volumes desencontrados em volta da cabeça.
      box(-7, 18, -5, 14, 4, 13, curl)
      box(-5, 22, -3, 10, 1, 9, curl)
      both(6, 9, -3, 3, 11, 10, curl)
      both(8, 12, -2, 2, 6, 7, curl)
      box(-7, 8, 5, 14, 13, 3, curl)
      for (const [x, y, w, h, d] of [[-8, 9, 6, 5, 4], [2, 8, 6, 6, 4], [-3, 6, 6, 5, 4], [-7, 15, 5, 4, 5], [-1, 12, 5, 5, 5], [3, 15, 5, 5, 4]] as const)
        box(x, y, 5, w, h, d, curl)
      // A coroa de folhas dá a volta na cabeça.
      box(-6, 20, 8, 12, 1, 1, leaf)
      for (const [x, color] of [[-5, white], [0, pink], [4, 0xffcf4d]] as const) box(x, 20, 9, 2, 2, 1, color)
      both(4, 16, -5, 2, 2, 1, curl)
      // Galhada com flores na base.
      both(4, 22, 0, 2, 4, 2, antler)
      both(6, 25, 0, 2, 4, 2, antler)
      both(8, 28, 0, 1, 3, 1, cream)
      both(3, 26, 0, 1, 3, 1, cream)
      both(8, 25, 0, 2, 1, 1, cream)
      for (const [x, color] of [[-6, pink], [-3, white], [0, 0xffcf4d], [3, pink]] as const) {
        box(x, 20, -6, 3, 1, 1, leaf)
        box(x, 21, -6, 2, 2, 1, color)
      }
    }),
    ...hands({
      skin,
      cuff: leaf,
      right: (box) => {
        // Galho torto que ainda dá folhas.
        box(7, 0, -3, 1, 9, 1, leather)
        box(7, 8, -4, 1, 3, 1, leather)
        box(7, 10, -5, 1, 4, 1, leather)
        box(7, 13, -6, 1, 8, 1, leatherLight)
        box(7, 20, -9, 1, 1, 4, leatherLight)
        box(7, 17, -10, 1, 4, 1, leatherLight)
        box(6, 16, -9, 3, 3, 2, 0xb6f06a)
        box(8, 11, -6, 2, 1, 2, leaf)
        box(6, 21, -7, 3, 2, 3, leafDark)
        box(7, 22, -8, 1, 1, 1, pink)
      },
    }),
    ...feet(leatherDark, leaf),
  }
}

/** Rabo de cavalo alto e roxo, máscara, cachecol com a ponta solta e uma adaga em cada mão. */
function rogue(): AdventurerDrawing {
  const skin = 0xe8b083
  const hair = 0x6a3f9c
  const hairLight = 0x8354ba
  const leatherSuit = 0x3b3550
  const suitLight = 0x544c70
  const scarf = 0xe0483e
  const scarfDark = 0xb93730
  const dagger = (x: number) => (box: Parameters<Parameters<typeof body>[0]>[0]) => {
    box(x, 6, -3, 1, 1, 5, leatherDark)
    box(x, 6, 2, 1, 1, 1, gold)
    box(x - 1, 6, -4, 3, 1, 1, gold)
    box(x, 6, -8, 1, 1, 4, steelLight)
    box(x, 5, -7, 1, 1, 3, steelDark)
  }
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, leatherSuit)
      box(-4, 3, -2, 8, 1, 5, suitLight)
      box(-1, 6, -3, 2, 2, 1, suitLight)
      // Dois cintos cruzados e uma bolsa.
      for (let i = 0; i < 4; i++) box(-4 + i * 2, 6 - (i >> 1), -3, 2, 1, 1, leatherLight)
      box(-4, 4, -2, 8, 1, 5, leather)
      box(3, 3, -3, 3, 3, 2, leatherLight)
      box(4, 4, -4, 1, 1, 1, gold)
      both(4, 7, -2, 1, 3, 5, suitLight)
      box(-6, 8, -4, 12, 2, 8, scarf)
      box(-6, 8, -4, 12, 1, 8, scarfDark)
      // Ponta do cachecol voando para trás.
      box(-5, 7, 4, 3, 3, 3, scarf)
      box(-6, 5, 6, 3, 3, 3, scarf)
      box(-7, 4, 8, 3, 2, 3, scarfDark)
      drawHead(box, { skin, brow: hair })
      // Máscara sobre o nariz e a boca.
      box(-6, 10, -5, 12, 2, 1, leatherSuit)
      both(6, 10, -4, 1, 2, 8, leatherSuit)
      box(-6, 12, 3, 12, 8, 4, hair)
      box(-6, 19, -4, 12, 2, 10, hair)
      both(6, 12, 0, 1, 8, 6, hair)
      both(6, 9, -3, 1, 9, 2, hairLight)
      box(-6, 17, -5, 8, 3, 1, hair)
      box(-6, 15, -5, 3, 2, 1, hairLight)
      box(2, 18, -5, 4, 2, 1, hair)
      // Rabo de cavalo alto, em arco.
      box(-2, 20, 4, 4, 4, 3, hair)
      box(-3, 20, 7, 6, 4, 1, gold)
      box(-2, 21, 8, 4, 4, 3, hair)
      box(-3, 13, 10, 6, 10, 3, hair)
      box(-2, 8, 11, 4, 5, 2, hairLight)
      box(-1, 6, 11, 2, 2, 1, hairLight)
    }),
    ...hands({ skin: leatherSuit, cuff: scarf, left: dagger(-8), right: dagger(7) }),
    ...feet(0x2f2a40, suitLight),
  }
}

/** Boina larga com pluma, cabelo rosa curto, colete e saia listrada, alaúde nas costas e flauta. */
function bard(): AdventurerDrawing {
  const skin = 0xf6c9a4
  const hair = 0xe8688c
  const hairDark = 0xc94f73
  const beret = 0x2a8f88
  const beretDark = 0x1f716c
  const skirt = 0xf0b23c
  const wood = 0xc98242
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, white)
      both(2, 5, -2, 2, 5, 5, beret)
      both(2, 5, -3, 1, 4, 1, beretDark)
      box(-1, 8, -3, 2, 2, 1, 0xe0483e)
      box(-4, 5, -2, 8, 1, 5, leather)
      // Saia rodada, com listras.
      box(-5, 3, -3, 10, 2, 7, (x) => (x % 2 ? skirt : cream))
      box(-6, 2, -4, 12, 1, 9, (x) => (x % 2 ? skirt : cream))
      // Mangas bufantes.
      both(4, 7, -2, 3, 3, 5, white)
      drawHead(box, { skin, cheeks: 0xee957c })
      both(2, 11, -4, 1, 1, 1, 0xdc9a74)
      // Cabelo na altura do queixo, com franja reta.
      box(-6, 10, 2, 12, 10, 5, hair)
      both(6, 10, -4, 1, 9, 10, hair)
      both(5, 10, -5, 2, 4, 2, hairDark)
      box(-6, 17, -5, 12, 2, 1, hair)
      box(-6, 10, 7, 12, 2, 1, hairDark)
      // Boina caída para um lado, com pluma.
      box(-7, 19, -5, 14, 1, 12, gold)
      box(-9, 20, -5, 16, 2, 13, beret)
      box(-10, 21, -4, 14, 2, 11, beret)
      box(-8, 23, -2, 9, 1, 7, beretDark)
      box(5, 20, -6, 2, 2, 1, gold)
      box(6, 21, -3, 2, 4, 2, cream)
      box(7, 24, -1, 2, 4, 3, cream)
      box(7, 27, 2, 2, 2, 4, 0xff7c9c)
      box(7, 26, 5, 2, 1, 2, 0xff7c9c)
      // Alaúde nas costas, com o braço para cima.
      box(-4, 2, 8, 8, 7, 3, wood)
      box(-3, 1, 8, 6, 10, 3, wood)
      box(-1, 4, 11, 2, 2, 1, leatherDark)
      box(-3, 3, 11, 6, 1, 1, leatherDark)
      box(-1, 11, 9, 2, 8, 2, leather)
      box(-2, 17, 9, 4, 2, 2, leatherDark)
      both(2, 17, 9, 1, 1, 1, gold)
      box(-1, 6, 11, 2, 9, 1, cream)
    }),
    ...hands({
      skin,
      cuff: white,
      right: (box) => {
        box(7, 6, -9, 1, 1, 12, goldDark)
        for (const z of [-7, -5, -3]) box(7, 7, z, 1, 1, 1, leatherDark)
        box(7, 6, 2, 1, 1, 1, white)
      },
    }),
    ...feet(leather, white),
  }
}

export const WOMEN = { guardian, druid, rogue, bard }
