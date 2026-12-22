import type { BuildingId } from './layout.ts'

/** Retângulo visto de cima, em blocos do modelo: canto, largura e profundidade. */
type Footprint = readonly [x: number, z: number, w: number, d: number]

interface BuildingFootprint {
  /** Largura e profundidade da grade em `models/`, em blocos. */
  grid: readonly [w: number, d: number]
  /** Paredes, telhados e torres: bloqueiam a câmera e, se estiverem na altura do corpo, o personagem. */
  structure: readonly { area: Footprint; from: number; to: number }[]
  /** Objetos presos à construção, pequenos demais para mexer com a câmera. */
  fittings: readonly Footprint[]
  /** Degraus e tablados em que se pisa. */
  floors: readonly { area: Footprint; height: number }[]
}

/** Tamanho do bloco e camadas enterradas, iguais nas três construções. */
export const BUILDING_VOXEL = 0.25
export const BUILDING_SUNKEN = 1

/**
 * Volumes simplificados das construções, bem mais baratos que testar a malha.
 * Ao mudar um modelo, ajuste aqui: `explorable.test.ts` confere se os volumes cobrem o modelo real.
 */
export const FOOTPRINTS: Record<BuildingId, BuildingFootprint> = {
  clinic: {
    grid: [64, 46],
    structure: [
      { area: [5, 8, 46, 24], from: 0, to: 20 },
      { area: [3, 6, 50, 28], from: 18, to: 23 },
      { area: [3, 11, 50, 18], from: 23, to: 27 },
      { area: [3, 15, 50, 10], from: 27, to: 33 },
      { area: [21, 30, 20, 8], from: 0, to: 22 },
      { area: [19, 17, 24, 23], from: 20, to: 25 },
      { area: [24, 17, 14, 23], from: 25, to: 33 },
      { area: [46, 20, 15, 15], from: 0, to: 31 },
      { area: [45, 19, 17, 17], from: 30, to: 36 },
      { area: [49, 23, 9, 9], from: 36, to: 53 },
      { area: [11, 13, 7, 7], from: 24, to: 40 },
    ],
    fittings: [[8, 31, 11, 3]],
    floors: [
      { area: [23, 38, 16, 5], height: 2 },
      { area: [23, 38, 16, 3], height: 3 },
    ],
  },
  bank: {
    grid: [66, 60],
    structure: [
      { area: [8, 9, 50, 37], from: 0, to: 31 },
      ...[10, 19, 43, 52].map((x) => ({ area: [x, 46, 5, 5] as const, from: 0, to: 31 })),
      { area: [6, 6, 54, 48], from: 31, to: 36 },
      { area: [10, 40, 46, 13], from: 36, to: 41 },
      { area: [20, 40, 26, 13], from: 41, to: 47 },
      { area: [17, 8, 32, 32], from: 35, to: 53 },
      { area: [22, 13, 22, 22], from: 53, to: 62 },
      { area: [29, 20, 8, 8], from: 62, to: 72 },
    ],
    fittings: [],
    floors: [0, 1, 2, 3, 4].map((step) => ({
      area: [2 + step, 2 + step, 62 - step * 2, 56 - step * 2] as const,
      height: step + 1,
    })),
  },
  gym: {
    grid: [72, 56],
    structure: [
      { area: [4, 4, 54, 32], from: 0, to: 21 },
      { area: [2, 1, 58, 38], from: 19, to: 28 },
      { area: [2, 4, 58, 31], from: 28, to: 31 },
      { area: [2, 8, 58, 23], from: 31, to: 36 },
      { area: [14, 20, 34, 16], from: 28, to: 49 },
    ],
    // Supino com barra, banco, estante de halteres e postes da barra fixa.
    fittings: [[2, 39, 19, 6], [9, 42, 4, 9], [44, 40, 14, 4], [62, 30, 1, 1], [70, 30, 1, 1]],
    floors: [{ area: [3, 36, 58, 17], height: 2 }],
  },
}
