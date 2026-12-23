import { useFrame } from '@react-three/fiber'
import { useCallback, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../shared/prefersReducedMotion.ts'
import type { NpcId } from '../../npcs/models.ts'
import type { StageArea } from '../../character-select/stageArea.ts'
import { Player } from '../../player/Player.tsx'
import type { Exploration } from '../../player/useExploration.ts'
import type { VisitorLook } from '../../player/visitorLook.ts'
import { CAMERA, previewFacing } from '../world/camera.ts'
import { villageWorld } from '../world/explorable.ts'
import { talkerNear } from '../world/interactions.ts'
import { SPAWN } from '../world/layout.ts'
import { populate } from '../world/population.ts'
import { RESIDENTS } from '../world/residents.ts'
import { Atmosphere } from './Atmosphere.tsx'
import { Buildings } from './Buildings.tsx'
import { ConstructionSite } from './ConstructionSite.tsx'
import { CustomizationCamera } from './CustomizationCamera.tsx'
import { Decorations } from './Decorations.tsx'
import { Flags } from './Flags.tsx'
import { FountainWater } from './FountainWater.tsx'
import { voxelMaterial } from './materials.ts'
import { Residents } from './Residents.tsx'
import { Terrain } from './Terrain.tsx'
import { Vegetation } from './Vegetation.tsx'
import { VillageCamera } from './VillageCamera.tsx'
import { isVillageAwake, villageClock } from './villageClock.ts'

/** Aparência do visitante e como ela é mostrada durante a escolha. */
export interface Visitor {
  look: VisitorLook
  /** Giro pedido na prévia, em radianos. */
  turn: number
  /** Parte livre da tela, onde o personagem é enquadrado. */
  stage: StageArea | null
}

interface VillageSceneProps {
  exploration: Exploration
  visitor: Visitor
  onNearbyChange: (id: NpcId | null) => void
}

export function VillageScene({ exploration, visitor, onNearbyChange }: VillageSceneProps) {
  const [calm] = useState(prefersReducedMotion)
  const [population] = useState(() => populate(RESIDENTS, villageWorld))
  // Roda antes de tudo: no resto do quadro, todos leem o mesmo tempo.
  useFrame(({ invalidate }, delta) => {
    villageClock.advance(exploration.mode, delta, calm)
    if (isVillageAwake(exploration.mode)) invalidate()
  }, -3)

  const nearby = useRef<NpcId | null>(null)
  const { moveVisitor } = population
  const followVisitor = useCallback(
    (x: number, z: number) => {
      moveVisitor(x, z)
      const talker = talkerNear(x, z)
      // Só avisa na mudança: isto roda a cada quadro, fora do React.
      if (talker !== nearby.current) onNearbyChange((nearby.current = talker))
    },
    [moveVisitor, onNearbyChange],
  )

  return (
    <>
      {exploration.mode === 'presenting' && <VillageCamera />}
      {exploration.mode === 'customizing' && <CustomizationCamera stage={visitor.stage} />}
      <Atmosphere />
      <Terrain />
      <Buildings />
      <Vegetation />
      <Decorations />
      <ConstructionSite />
      <FountainWater />
      <Flags />
      <Residents population={population} talking={exploration.mode === 'talking'} />
      <Player
        exploration={exploration}
        world={population.visitorWorld}
        spawn={SPAWN}
        look={visitor.look}
        previewHeading={previewFacing(SPAWN.heading) + visitor.turn}
        material={voxelMaterial}
        fov={CAMERA.fov}
        onMove={followVisitor}
      />
    </>
  )
}
