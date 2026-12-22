import type { Vec3 } from '../voxel/quads.ts'

/** Câmera em terceira pessoa: atrás do alvo, um pouco acima e levemente inclinada para baixo. */
export const CAMERA = {
  fov: 63,
  near: 0.5,
  far: 260,
  distance: 8,
  height: 4.4,
  /** Ponto observado: à frente do alvo e na altura da cabeça. */
  lookAhead: 10,
  lookHeight: 3,
} as const

interface CameraPose {
  position: Vec3
  lookAt: Vec3
}

/** Metade da largura do portal, vista da entrada, dividida pela distância. Inclui uma folga na borda. */
const GATE_HALF_SPAN = 0.84

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Largura que a placa de apresentação cobre à esquerda da cena, em pixels.
 * Repete a margem e a largura de `.entrance` e `.sign` em `VillageEntrance.module.css`.
 */
export function signCoverage(width: number): number {
  if (width < 1024) return 0
  return clamp(16, width * 0.03, 64) + clamp(304, width * 0.27, 400)
}

/**
 * Enquadramento da entrada: centraliza o portal no espaço que a placa deixa livre
 * e só abre a câmera além de `CAMERA.fov` quando esse espaço é estreito para ele.
 */
export function frameEntrance(width: number, height: number) {
  const covered = signCoverage(width)
  const pixelsPerUnit = (width - covered) / 2 / GATE_HALF_SPAN
  const neededFov = (2 * Math.atan(height / 2 / pixelsPerUnit) * 180) / Math.PI
  return { fov: Math.max(CAMERA.fov, neededFov), shiftX: covered / 2 }
}

/** Posição da câmera para um alvo no chão. `heading` 0 olha para -z e cresce no sentido anti-horário. */
export function cameraPose([x, y, z]: Vec3, heading: number): CameraPose {
  const [forwardX, forwardZ] = [-Math.sin(heading), -Math.cos(heading)]
  return {
    position: [x - forwardX * CAMERA.distance, y + CAMERA.height, z - forwardZ * CAMERA.distance],
    lookAt: [x + forwardX * CAMERA.lookAhead, y + CAMERA.lookHeight, z + forwardZ * CAMERA.lookAhead],
  }
}
