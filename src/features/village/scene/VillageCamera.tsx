import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { cameraPose, villageFov } from '../world/camera.ts'
import { groundHeight } from '../world/ground.ts'
import { SPAWN } from '../world/layout.ts'

/** A partir desta largura, a placa de entrada cobre a esquerda da cena (mesmo limite do CSS). */
const SIGN_OVERLAY_MIN_WIDTH = 1024
/** Quanto o centro da vila vai para a direita, em fração da largura, para não ficar atrás da placa. */
const SIGN_OVERLAY_SHIFT = 0.15

/** Posiciona a câmera atrás do ponto de entrada. Nesta etapa ela fica parada. */
export function VillageCamera() {
  const get = useThree((state) => state.get)
  const { width, height } = useThree((state) => state.size)

  useLayoutEffect(() => {
    const { camera, invalidate } = get()
    const { position, lookAt } = cameraPose([SPAWN.at[0], groundHeight(...SPAWN.at), SPAWN.at[1]], SPAWN.heading)
    camera.position.set(...position)
    camera.lookAt(...lookAt)
    if (camera instanceof PerspectiveCamera) {
      const shift = width >= SIGN_OVERLAY_MIN_WIDTH ? SIGN_OVERLAY_SHIFT : 0
      camera.fov = villageFov(height, width * (0.5 - shift))
      camera.setViewOffset(width, height, -shift * width, 0, width, height)
    }
    invalidate()
  }, [get, width, height])

  return null
}
