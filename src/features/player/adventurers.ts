import { characterPart, type CharacterPart } from './characterPart.ts'
import { MEN } from './models/men.ts'
import { ADVENTURER_PARTS, type AdventurerDrawing, type AdventurerPart, type PartDrawing } from './models/parts.ts'
import { WOMEN } from './models/women.ts'
import type { AdventurerId } from './roster.ts'

export type AdventurerParts = Record<AdventurerPart, CharacterPart>

/** Desenho de cada personagem do elenco. Falta ou sobra de algum é erro de tipo. */
export const ADVENTURERS: Record<AdventurerId, () => AdventurerDrawing> = { ...MEN, ...WOMEN }

const buildPart = ({ origin, size, draw }: PartDrawing) =>
  characterPart(origin, size, (grid) => {
    const [ox, oy, oz] = origin
    draw((x, y, z, w, h, d, paint) => grid.box(x - ox, y - oy, z - oz, w, h, d, paint))
  })

/** Altura do personagem com chapéu ou penteado, para o apelido nunca ficar por cima deles. */
export function adventurerHeight(id: AdventurerId) {
  const { geometry, position } = adventurerParts(id).body
  geometry.computeBoundingBox()
  return position[1] + (geometry.boundingBox?.max.y ?? 0)
}

const built = new Map<AdventurerId, AdventurerParts>()

/** Malhas de um personagem. São montadas na primeira escolha e reaproveitadas ao voltar a ele. */
export function adventurerParts(id: AdventurerId): AdventurerParts {
  let parts = built.get(id)
  if (!parts) {
    const drawing = ADVENTURERS[id]()
    parts = Object.fromEntries(ADVENTURER_PARTS.map((name) => [name, buildPart(drawing[name])])) as AdventurerParts
    built.set(id, parts)
  }
  return parts
}
