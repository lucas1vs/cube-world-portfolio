import type { Placement } from './layout.ts'

/** Lado de cada área, em unidades do mundo. */
const AREA = 32

/** Área do mapa em que um ponto cai. */
export const areaOf = (x: number, z: number) => `${Math.floor(x / AREA)},${Math.floor(z / AREA)}`

/**
 * Separa por área o que se espalha pelo mapa. Um grupo só, que cobre a vila toda, nunca sai de vista,
 * e a GPU processaria até o que está atrás da câmera.
 */
export function groupByArea(placements: readonly Placement[]): readonly (readonly Placement[])[] {
  const areas = new Map<string, Placement[]>()
  for (const placement of placements) {
    const key = areaOf(...placement.at)
    const area = areas.get(key)
    if (area) area.push(placement)
    else areas.set(key, [placement])
  }
  return [...areas.values()]
}
