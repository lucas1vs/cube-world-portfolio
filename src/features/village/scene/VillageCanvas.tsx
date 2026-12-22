import { Canvas, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { CAMERA } from '../world/camera.ts'
import { VillageScene } from './VillageScene.tsx'
import { watchScene } from './watchScene.ts'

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
    >
      <VillageScene />
      <SceneWatcher onVisibleChange={onVisibleChange} />
    </Canvas>
  )
}

/** Liga o acompanhamento ao tempo de vida do Canvas: ao desmontar, os listeners são removidos. */
function SceneWatcher({ onVisibleChange }: VillageCanvasProps) {
  const get = useThree((state) => state.get)
  useEffect(() => watchScene(get(), onVisibleChange), [get, onVisibleChange])
  return null
}
