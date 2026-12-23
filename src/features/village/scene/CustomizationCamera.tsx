import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { prefersReducedMotion } from '../../../shared/prefersReducedMotion.ts'
import type { StageArea } from '../../character-select/stageArea.ts'
import { damping } from '../../player/math.ts'
import { framePreview } from '../world/camera.ts'
import { groundHeight } from '../world/ground.ts'
import { SPAWN } from '../world/layout.ts'

const APPROACH = 5
const MAX_DELTA = 0.25
const UP = new Vector3(0, 1, 0)
const FEET = [SPAWN.at[0], groundHeight(...SPAWN.at), SPAWN.at[1]] as const

/** Aproxima a câmera do personagem e o mantém no espaço livre ao lado dos controles. */
export function CustomizationCamera({ stage }: { stage: StageArea | null }) {
  const aim = useRef({ position: new Vector3(), lookAt: new Vector3(), matrix: new Matrix4(), rotation: new Quaternion() })

  useFrame(({ camera, size: { width, height } }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const frame = framePreview(FEET, SPAWN.heading, width, height, stage ?? { x: 0, y: 0, width, height })
    const { position, lookAt, matrix, rotation } = aim.current
    position.set(...frame.position)
    lookAt.set(...frame.lookAt)
    rotation.setFromRotationMatrix(matrix.lookAt(position, lookAt, UP))

    const eased = prefersReducedMotion() ? 1 : damping(APPROACH, Math.min(delta, MAX_DELTA))
    const { offsetX = 0, offsetY = 0 } = camera.view ?? {}
    camera.position.lerp(position, eased)
    camera.quaternion.slerp(rotation, eased)
    camera.fov += (frame.fov - camera.fov) * eased
    camera.setViewOffset(
      width,
      height,
      offsetX + (frame.shiftX - offsetX) * eased,
      offsetY + (frame.shiftY - offsetY) * eased,
      width,
      height,
    )
  })
  return null
}
