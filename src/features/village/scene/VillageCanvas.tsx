import { Canvas, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import type { NpcId } from '../../npcs/models.ts'
import type { Exploration } from '../../player/useExploration.ts'
import { CAMERA } from '../world/camera.ts'
import { VillageScene } from './VillageScene.tsx'
import { watchScene } from './watchScene.ts'

export interface VillageCanvasProps {
  exploration: Exploration
  /** Avisa quando um morador entra ou sai do alcance da conversa. */
  onNearbyChange: (id: NpcId | null) => void
  /** Avisa quando o primeiro quadro aparece, e também se a GPU perder ou recuperar a cena. */
  onVisibleChange: (visible: boolean) => void
}

/** Ponto de entrada do 3D. É carregado à parte, para não pesar na página inicial. */
export default function VillageCanvas({ exploration, onNearbyChange, onVisibleChange }: VillageCanvasProps) {
  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, 1.75]}
      // Na apresentação e na pausa nada se move. Explorando ou conversando, a cena pede cada quadro.
      frameloop="demand"
      // O mouse e o toque continuam agindo na página. A exploração usa o ponteiro capturado.
      style={{ pointerEvents: 'none' }}
      camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far }}
    >
      <VillageScene exploration={exploration} onNearbyChange={onNearbyChange} />
      <SceneWatcher onVisibleChange={onVisibleChange} />
    </Canvas>
  )
}

/** Liga o acompanhamento ao tempo de vida do Canvas: ao desmontar, os listeners são removidos. */
function SceneWatcher({ onVisibleChange }: Pick<VillageCanvasProps, 'onVisibleChange'>) {
  const get = useThree((state) => state.get)
  useEffect(() => watchScene(get(), onVisibleChange), [get, onVisibleChange])
  return null
}
