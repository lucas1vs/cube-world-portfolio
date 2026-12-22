import { addAfterEffect, Canvas, type RootState } from '@react-three/fiber'
import { useEffect } from 'react'
import { CAMERA } from '../world/camera.ts'
import { VillageScene } from './VillageScene.tsx'

interface VillageCanvasProps {
  /** Chamado depois que o primeiro quadro aparece. */
  onReady: () => void
}

/** Ponto de entrada do 3D. É carregado à parte, para não pesar na página inicial. */
export default function VillageCanvas({ onReady }: VillageCanvasProps) {
  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, 1.75]}
      // A cena ainda é parada: só redesenha quando algo muda, como o tamanho da janela.
      frameloop="demand"
      camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far }}
      onCreated={bakeShadows}
    >
      <VillageScene />
      <FirstFrame onReady={onReady} />
    </Canvas>
  )
}

/** Nada se move, então a sombra é calculada uma vez, e de novo só se a GPU perder o contexto. */
function bakeShadows({ gl, invalidate }: RootState) {
  const bake = () => {
    gl.shadowMap.needsUpdate = true
    invalidate()
  }
  gl.shadowMap.autoUpdate = false
  gl.domElement.addEventListener('webglcontextrestored', bake)
  bake()
}

function FirstFrame({ onReady }: VillageCanvasProps) {
  useEffect(() => {
    const stop = addAfterEffect(() => {
      stop()
      onReady()
    })
    return stop
  }, [onReady])
  return null
}
