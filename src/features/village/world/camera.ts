import type { StageArea } from '../../character-select/stageArea.ts'
import type { Vec3 } from '../voxel/quads.ts'

/** Câmera em terceira pessoa: atrás do alvo, um pouco acima e levemente inclinada para baixo. */
export const CAMERA = {
  fov: 63,
  near: 0.2,
  far: 260,
  distance: 8,
  height: 4.4,
  /** Ponto observado: à frente do alvo e na altura da cabeça. */
  lookAhead: 10,
  lookHeight: 3,
} as const

/** Câmera da escolha: perto do personagem, quase na altura dele e com a vila ao fundo. */
const PREVIEW = {
  /** Espaço que o personagem ocupa com chapéu, arma e apelido, em unidades. */
  width: 3.3,
  height: 3.75,
  distance: { min: 6.5, max: 9.5 },
  /** Acima do centro do personagem, para o chão aparecer em volta dele. */
  rise: 0.85,
  /** Um pouco de lado, para a estrada correr na diagonal atrás do personagem. */
  yaw: 0.24,
} as const

/** Para onde o personagem olha na escolha: três quartos de frente, com arma e rosto à mostra. */
export const previewFacing = (heading: number) => heading + PREVIEW.yaw + Math.PI + 0.3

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

/**
 * Enquadra o personagem inteiro dentro de `stage`, a parte da tela que os controles deixam livre.
 * A lente se fecha antes de a câmera se afastar, para o rosto não ficar distorcido.
 */
export function framePreview([x, y, z]: Vec3, heading: number, width: number, height: number, stage: StageArea) {
  const pixelsPerUnit = Math.max(1, Math.min(stage.width / PREVIEW.width, stage.height / PREVIEW.height))
  const halfHeight = height / 2 / pixelsPerUnit
  const distance = clamp(PREVIEW.distance.min, halfHeight * 2.7, PREVIEW.distance.max)
  const angle = heading + PREVIEW.yaw
  const center = y + PREVIEW.height / 2 - 0.15
  return {
    position: [x + Math.sin(angle) * distance, center + PREVIEW.rise, z + Math.cos(angle) * distance] as Vec3,
    lookAt: [x, center, z] as Vec3,
    fov: (2 * Math.atan(halfHeight / distance) * 180) / Math.PI,
    shiftX: width / 2 - (stage.x + stage.width / 2),
    shiftY: height / 2 - (stage.y + stage.height / 2),
  }
}
