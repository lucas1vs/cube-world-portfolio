import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { cameraPose, frameEntrance } from '../world/camera.ts'
import { groundHeight } from '../world/ground.ts'
import { SPAWN } from '../world/layout.ts'

/** Enquadra a vila atrás do ponto de entrada. Fica na cena só durante a apresentação. */
export function VillageCamera() {
  const get = useThree((state) => state.get)
  const { width, height } = useThree((state) => state.size)

  useLayoutEffect(() => {
    const { camera, invalidate } = get()
    const { position, lookAt } = cameraPose([SPAWN.at[0], groundHeight(...SPAWN.at), SPAWN.at[1]], SPAWN.heading)
    camera.position.set(...position)
    camera.lookAt(...lookAt)
    if (camera instanceof PerspectiveCamera) {
      const { fov, shiftX } = frameEntrance(width, height)
      camera.fov = fov
      camera.setViewOffset(width, height, -shiftX, 0, width, height)
    }
    invalidate()
  }, [get, width, height])

  return null
}
