import type { Vec3 } from '../voxel/quads.ts'

/** Câmera em terceira pessoa: atrás do alvo, um pouco acima e levemente inclinada para baixo. */
export const CAMERA = {
  fov: 52,
  near: 0.5,
  far: 260,
  distance: 8,
  height: 4.4,
  /** Ponto observado: à frente do alvo e na altura da cabeça. */
  lookAhead: 10,
  lookHeight: 3,
  /** Metade da largura que precisa caber na tela a um metro da câmera: vai da clínica até a academia. */
  villageHalfWidth: 0.61,
} as const

interface CameraPose {
  position: Vec3
  lookAt: Vec3
}

/** Abertura vertical, em graus. Só passa de `CAMERA.fov` quando a tela é estreita demais para as construções. */
export function villageFov(height: number, halfWidth: number): number {
  const needed = (2 * Math.atan((height / 2) * (CAMERA.villageHalfWidth / halfWidth)) * 180) / Math.PI
  return Math.max(CAMERA.fov, needed)
}

/** Posição da câmera para um alvo no chão. `heading` 0 olha para -z e cresce no sentido anti-horário. */
export function cameraPose([x, y, z]: Vec3, heading: number): CameraPose {
  const [forwardX, forwardZ] = [-Math.sin(heading), -Math.cos(heading)]
  return {
    position: [x - forwardX * CAMERA.distance, y + CAMERA.height, z - forwardZ * CAMERA.distance],
    lookAt: [x + forwardX * CAMERA.lookAhead, y + CAMERA.lookHeight, z + forwardZ * CAMERA.lookAhead],
  }
}
