import { body, colors, drawHead, feet, hands, mirrored, type AdventurerDrawing } from './parts.ts'

const { steel, steelLight, steelDark, iron, gold, goldDark, leather, leatherLight, leatherDark, white, cream } = colors

/** Elmo com crista, ombreiras, capa vermelha, espada erguida e escudo. É o aventureiro das etapas anteriores. */
function knight(): AdventurerDrawing {
  const skin = 0xf2bd8f
  const hair = 0x7a4524
  const tunic = 0x2f7fd1
  const tunicDark = 0x2563a8
  const crest = 0xe0483e
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, tunic)
      box(-1, 6, -3, 2, 4, 1, tunicDark)
      box(-4, 5, -2, 8, 1, 5, leather)
      box(-1, 5, -3, 2, 1, 1, gold)
      both(4, 7, -2, 2, 3, 5, steel)
      both(4, 7, -2, 2, 1, 5, steelDark)
      box(-5, 2, 3, 10, 8, 1, crest)
      drawHead(box, { skin, brow: hair })
      box(-6, 11, 2, 12, 9, 5, hair)
      both(5, 13, -2, 1, 7, 4, hair)
      both(6, 12, 0, 1, 4, 5, hair)
      box(-7, 17, -5, 14, 4, 12, steel)
      box(-6, 21, -4, 12, 1, 10, steelLight)
      box(-7, 17, -5, 14, 1, 12, steelDark)
      box(-1, 15, -5, 2, 6, 1, gold)
      box(-1, 21, -5, 2, 3, 12, crest)
      box(-1, 24, -3, 2, 1, 8, crest)
      box(-1, 14, 7, 2, 8, 1, crest)
    }),
    ...hands({
      skin,
      cuff: tunicDark,
      left: (box) => {
        box(-11, 2, -3, 6, 9, 1, steelDark)
        box(-10, 1, -3, 4, 1, 1, steelDark)
        box(-10, 3, -4, 4, 7, 1, tunic)
        box(-9, 2, -4, 2, 1, 1, tunic)
        box(-9, 4, -4, 2, 5, 1, gold)
        box(-10, 6, -4, 4, 1, 1, gold)
      },
      right: (box) => {
        box(7, 4, -3, 1, 4, 1, leather)
        box(7, 3, -3, 1, 1, 1, gold)
        box(6, 8, -3, 3, 1, 1, gold)
        box(7, 9, -3, 1, 12, 1, steelLight)
      },
    }),
    ...feet(leather, leatherLight),
  }
}

/** Chapéu pontudo e dobrado, barba branca até a cintura, manto comprido e cajado com cristal. */
function mage(): AdventurerDrawing {
  const skin = 0xf4cba6
  const beard = 0xf1efe6
  const beardShade = 0xd8d6cf
  const robe = 0x5a45b8
  const robeDark = 0x443391
  const star = 0xffe27a
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, robe)
      box(-5, 1, -4, 10, 4, 8, robe)
      box(-5, 1, -4, 10, 1, 8, gold)
      box(-1, 2, -4, 2, 3, 1, robeDark)
      both(4, 6, -2, 1, 4, 5, robeDark)
      box(-5, 5, 3, 10, 5, 1, robeDark)
      drawHead(box, { skin, brow: beard })
      both(1, 16, -5, 3, 1, 1, beard)
      // Barba em camadas, com o bigode por cima.
      box(-6, 10, -5, 12, 2, 1, beard)
      box(-4, 6, -5, 8, 4, 2, beard)
      box(-2, 4, -5, 4, 2, 2, beardShade)
      both(1, 11, -6, 3, 1, 1, white)
      box(-1, 12, -5, 2, 2, 1, skin)
      box(-6, 11, 3, 12, 8, 4, beard)
      both(6, 10, -4, 1, 8, 9, beard)
      box(-5, 8, 5, 10, 3, 2, beardShade)
      box(-8, 18, -7, 16, 1, 16, robeDark)
      box(-7, 19, -5, 14, 2, 12, gold)
      box(-6, 21, -4, 12, 3, 10, robe)
      box(-4, 24, -2, 8, 3, 8, robe)
      box(-2, 27, 1, 5, 3, 5, robe)
      box(0, 28, 5, 4, 3, 4, robeDark)
      box(-1, 19, -6, 2, 2, 1, star)
      both(3, 22, -5, 1, 1, 1, star)
      box(-1, 24, -3, 1, 2, 1, star)
      box(3, 22, 6, 1, 1, 1, star)
      box(-4, 21, 6, 1, 1, 1, star)
    }),
    ...hands({
      skin,
      cuff: gold,
      right: (box) => {
        box(8, 0, -3, 1, 18, 1, leather)
        for (const y of [3, 10]) box(8, y, -3, 1, 1, 1, leatherLight)
        box(8, 17, -4, 2, 1, 3, goldDark)
        for (const [x, z] of [[10, -3], [8, -5], [8, -1]] as const) box(x, 18, z, 1, 3, 1, gold)
        box(8, 18, -4, 2, 4, 3, 0x6fd6ff)
        box(8, 22, -3, 1, 2, 1, 0xa6e8fa)
      },
    }),
    ...feet(robeDark, robe),
  }
}

/** Capuz verde com ponta, cavanhaque, manto, aljava cheia nas costas e arco. */
function ranger(): AdventurerDrawing {
  const skin = 0x8f5836
  const hair = 0x2c201d
  const hood = 0x3f9147
  const hoodDark = 0x2f7139
  const jerkin = 0xa8743c
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-4, 4, -2, 8, 6, 5, jerkin)
      box(-4, 3, -2, 8, 2, 5, hoodDark)
      box(-4, 5, -2, 8, 1, 5, leatherDark)
      box(-1, 5, -3, 2, 1, 1, gold)
      // Correia da aljava atravessada no peito.
      for (let i = 0; i < 5; i++) box(-4 + i * 2, 9 - i, -3, 2, 1, 1, leatherDark)
      box(-6, 8, -3, 12, 2, 7, hood)
      box(-1, 8, -4, 2, 2, 1, gold)
      box(-6, 2, 3, 12, 8, 1, hood)
      box(-6, 2, 3, 12, 1, 1, hoodDark)
      drawHead(box, { skin, brow: hair })
      box(-2, 10, -5, 4, 1, 1, hair)
      box(-1, 11, -4, 2, 1, 1, 0x6d3f26)
      box(-5, 17, -4, 7, 2, 1, hair)
      box(-5, 16, -4, 2, 1, 1, hair)
      both(5, 10, -4, 1, 3, 3, hair)
      // Capuz aberto na frente, com aba e ponta caída para trás.
      both(6, 10, -4, 1, 10, 11, hood)
      box(-7, 10, 6, 14, 10, 1, hood)
      box(-7, 19, -5, 14, 2, 12, hood)
      box(-7, 18, -6, 14, 2, 1, hoodDark)
      both(6, 11, -5, 1, 8, 1, hoodDark)
      box(-5, 21, -4, 10, 1, 10, hood)
      box(-3, 21, 2, 6, 2, 6, hood)
      box(-2, 19, 7, 4, 4, 3, hoodDark)
      box(-1, 18, 9, 2, 3, 2, hoodDark)
      // Aljava.
      box(2, 5, 7, 4, 10, 3, leather)
      box(2, 14, 7, 4, 1, 3, gold)
      box(2, 7, 7, 4, 1, 3, leatherDark)
      for (const [x, z, h] of [[2, 7, 5], [4, 8, 6], [5, 7, 4], [3, 9, 4]] as const) {
        box(x, 15, z, 1, h, 1, cream)
        box(x, 13 + h, z, 1, 2, 1, 0xe0483e)
      }
    }),
    ...hands({
      skin,
      cuff: leatherDark,
      left: (box) => {
        box(-8, 4, -5, 1, 5, 1, leatherDark)
        box(-8, 9, -5, 1, 3, 1, leatherLight)
        box(-8, 1, -5, 1, 3, 1, leatherLight)
        box(-8, 12, -4, 1, 3, 1, leatherLight)
        box(-8, -1, -4, 1, 2, 1, leatherLight)
        box(-8, 15, -3, 1, 2, 1, gold)
        box(-8, -1, -3, 1, 1, 1, gold)
        box(-8, 0, -2, 1, 15, 1, cream)
      },
    }),
    ...feet(leatherDark, leather),
  }
}

/** Elmo de chifres, barba loira em tranças, peito largo sob uma pele de urso e machado de duas lâminas. */
function barbarian(): AdventurerDrawing {
  const skin = 0xdd9c6b
  const beard = 0xe5ad42
  const beardDark = 0xc28a2c
  const horn = 0xf3e6c4
  const fur = (x: number, y: number, z: number) => ((x * 3 + y * 5 + z * 7) % 4 === 0 ? 0x6f5140 : 0x8a6650)
  return {
    body: body((box) => {
      const both = mirrored(box)
      box(-5, 5, -2, 10, 5, 6, skin)
      box(-5, 3, -3, 10, 3, 7, leather)
      for (const x of [-4, -1, 2]) box(x, 2, -3, 2, 3, 1, leatherLight)
      box(-5, 5, -3, 10, 1, 7, iron)
      box(-1, 5, -4, 2, 1, 1, gold)
      box(-7, 8, -3, 14, 2, 8, fur)
      both(5, 7, -2, 3, 3, 6, fur)
      box(-6, 2, 4, 12, 8, 2, fur)
      drawHead(box, { skin, brow: beardDark })
      // Barba cheia com duas tranças.
      box(-6, 10, -5, 12, 2, 1, beard)
      box(-5, 8, -5, 10, 2, 2, beard)
      box(-1, 12, -5, 2, 2, 1, 0xc98456)
      box(-4, 11, -6, 8, 1, 1, beardDark)
      both(1, 5, -5, 2, 3, 2, beard)
      both(1, 5, -5, 2, 1, 2, iron)
      both(1, 3, -5, 2, 2, 2, beardDark)
      both(6, 10, -4, 1, 7, 9, beard)
      box(-6, 9, 3, 12, 8, 4, beard)
      both(3, 6, 5, 3, 4, 2, beardDark)
      // Elmo com rebites e chifres curvos.
      box(-7, 17, -5, 14, 2, 13, goldDark)
      for (const x of [-6, -3, 2, 5]) box(x, 17, -6, 1, 1, 1, cream)
      box(-6, 19, -4, 12, 3, 11, iron)
      box(-4, 22, -2, 8, 1, 7, iron)
      box(-1, 19, -5, 2, 4, 12, steelDark)
      both(6, 18, -1, 3, 4, 4, leatherDark)
      both(8, 19, -1, 3, 4, 3, horn)
      both(9, 22, -1, 2, 3, 3, horn)
      both(9, 25, -1, 1, 2, 2, white)
    }),
    ...hands({
      skin,
      cuff: iron,
      right: (box) => {
        box(7, 0, -3, 1, 19, 1, leather)
        box(7, 4, -3, 1, 4, 1, leatherDark)
        box(7, 12, -6, 1, 5, 6, steel)
        box(7, 11, -8, 1, 7, 2, steelLight)
        box(7, 11, 0, 1, 7, 2, steelLight)
        box(6, 13, -4, 3, 3, 3, iron)
        box(7, 19, -3, 1, 1, 1, gold)
      },
    }),
    ...feet(leatherDark, 0x8a6650),
  }
}

export const MEN = { knight, mage, ranger, barbarian }
