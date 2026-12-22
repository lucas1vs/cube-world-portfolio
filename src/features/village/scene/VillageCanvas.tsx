import { addAfterEffect, Canvas, type RootState } from '@react-three/fiber'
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
      onCreated={(state) => startScene(state, onVisibleChange)}
    >
      <VillageScene />
    </Canvas>
  )
}

function startScene({ gl, invalidate }: RootState, onVisibleChange: (visible: boolean) => void) {
  const draw = () => {
    // Nada se move, então a sombra é calculada uma vez, e de novo só se a GPU perder o contexto.
    gl.shadowMap.needsUpdate = true
    invalidate()
    const stop = addAfterEffect(() => {
      stop()
      // O contexto pode ter caído antes do primeiro quadro: nesse caso a ilustração continua.
      onVisibleChange(!gl.getContext().isContextLost())
    })
  }
  gl.shadowMap.autoUpdate = false
  gl.domElement.addEventListener('webglcontextlost', () => onVisibleChange(false))
  gl.domElement.addEventListener('webglcontextrestored', draw)
  draw()
}
