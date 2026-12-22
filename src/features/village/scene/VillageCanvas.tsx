import { addAfterEffect, Canvas, type RootState } from '@react-three/fiber'
import { useEffect } from 'react'
import { CAMERA } from '../world/camera.ts'
import { VillageScene } from './VillageScene.tsx'

interface VillageCanvasProps {
  /** Avisa quando o primeiro quadro aparece, e também se a GPU perder ou recuperar a cena. */
  onVisibleChange: (visible: boolean) => void
}

/** Ponto de entrada do 3D. É carregado à parte, para não pesar na página inicial. */
export default function VillageCanvas({ onVisibleChange }: VillageCanvasProps) {
  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, 1.75]}
      // A cena ainda é parada: só redesenha quando algo muda, como o tamanho da janela.
      frameloop="demand"
      // Sem eventos de ponteiro, o mouse e o toque continuam agindo na página.
      style={{ pointerEvents: 'none' }}
      camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far }}
      onCreated={(state) => {
        bakeShadows(state)
        const { domElement } = state.gl
        domElement.addEventListener('webglcontextlost', () => onVisibleChange(false))
        domElement.addEventListener('webglcontextrestored', () => onVisibleChange(true))
      }}
    >
      <VillageScene />
      <FirstFrame onVisibleChange={onVisibleChange} />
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

function FirstFrame({ onVisibleChange }: VillageCanvasProps) {
  useEffect(() => {
    const stop = addAfterEffect(() => {
      stop()
      onVisibleChange(true)
    })
    return stop
  }, [onVisibleChange])
  return null
}
