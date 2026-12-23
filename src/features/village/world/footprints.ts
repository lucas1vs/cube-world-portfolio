import type { BuildingId } from './layout.ts'

/** Retângulo visto de cima, em blocos do modelo: canto, largura e profundidade. */
type Footprint = readonly [x: number, z: number, w: number, d: number]

interface BuildingFootprint {
  /** Largura e profundidade da grade em `models/`, em blocos. */
  grid: readonly [w: number, d: number]
  /** Paredes, telhados e torres: bloqueiam a câmera e, se estiverem na altura do corpo, o personagem. */
  structure: readonly { area: Footprint; from: number; to: number }[]
  /** Objetos presos à construção, baixos ou finos demais para esconder o personagem da câmera. */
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
    grid: [66, 54],
    structure: [
      { area: [2, 7, 28, 30], from: 0, to: 17 },
      { area: [1, 6, 30, 32], from: 17, to: 23 },
      { area: [38, 7, 26, 29], from: 0, to: 27 },
      { area: [37, 6, 28, 31], from: 27, to: 35 },
      { area: [24, 10, 18, 29], from: 0, to: 31 },
      { area: [23, 9, 20, 30], from: 31, to: 33 },
      { area: [23, 13, 20, 20], from: 33, to: 55 },
      { area: [21, 36, 24, 13], from: 17, to: 20 },
      // Pilares da marquise e totem: estreitos, mas altos o bastante para esconder o personagem.
      ...[23, 41].map((x) => ({ area: [x, 45, 2, 2] as const, from: 0, to: 17 })),
      { area: [48, 40, 6, 4], from: 0, to: 11 },
    ],
    // Banco, jardineira e guarda-sol.
    fittings: [[7, 38, 12, 5], [5, 50, 14, 2], [4, 45, 1, 1]],
    floors: [
      { area: [22, 38, 22, 12], height: 2 },
      { area: [2, 38, 20, 15], height: 2 },
    ],
  },
  bank: {
    grid: [70, 62],
    structure: [
      { area: [8, 8, 54, 40], from: 0, to: 36 },
      ...[8, 16, 47, 55].map((x) => ({ area: [x, 49, 7, 7] as const, from: 0, to: 36 })),
      { area: [5, 5, 60, 53], from: 36, to: 44 },
      { area: [13, 6, 44, 52], from: 44, to: 49 },
      { area: [23, 6, 24, 52], from: 49, to: 56 },
      { area: [15, 7, 39, 39], from: 40, to: 66 },
      { area: [22, 13, 26, 27], from: 66, to: 75 },
      { area: [29, 23, 12, 6], from: 75, to: 86 },
    ],
    // Pedestais com moedas.
    fittings: [[21, 51, 6, 6], [44, 51, 6, 6]],
    floors: [0, 1, 2, 3, 4].map((step) => ({
      area: [2 + step, 2 + step, 66 - step * 2, 58 - step * 2] as const,
      height: step + 1,
    })),
  },
  gym: {
    grid: [74, 56],
    structure: [
      // Paredes e pilares em volta do salão, com o vão da entrada livre.
      { area: [5, 8, 64, 3], from: 0, to: 27 },
      { area: [5, 8, 3, 28], from: 0, to: 27 },
      { area: [66, 8, 3, 28], from: 0, to: 24 },
      { area: [5, 33, 25, 3], from: 0, to: 27 },
      { area: [44, 33, 25, 3], from: 0, to: 24 },
      ...[26, 44].map((x) => ({ area: [x, 32, 4, 5] as const, from: 0, to: 20 })),
      // Vigas sobre a entrada, telhado começado e bloco suspenso.
      { area: [4, 33, 47, 3], from: 16, to: 27 },
      { area: [3, 8, 45, 28], from: 24, to: 42 },
      { area: [42, 37, 9, 3], from: 16, to: 30 },
      // Andaime, com a escada encostada.
      { area: [47, 37, 22, 7], from: 0, to: 31 },
    ],
    fittings: [],
    floors: [{ area: [5, 8, 64, 28], height: 2 }],
  },
}
