import { useFrame } from '@react-three/fiber'
import { useCallback, useRef, useState } from 'react'
import type { NpcId } from '../../npcs/models.ts'
import { Player } from '../../player/Player.tsx'
import type { Exploration } from '../../player/useExploration.ts'
import { CAMERA } from '../world/camera.ts'
import { villageWorld } from '../world/explorable.ts'
import { talkerNear } from '../world/interactions.ts'
import { SPAWN } from '../world/layout.ts'
import { populate } from '../world/population.ts'
import { RESIDENTS } from '../world/residents.ts'
import { Atmosphere } from './Atmosphere.tsx'
import { Buildings } from './Buildings.tsx'
import { Decorations } from './Decorations.tsx'
import { Flags } from './Flags.tsx'
import { FountainWater } from './FountainWater.tsx'
import { voxelMaterial } from './materials.ts'
import { Residents } from './Residents.tsx'
import { Terrain } from './Terrain.tsx'
import { Vegetation } from './Vegetation.tsx'
import { VillageCamera } from './VillageCamera.tsx'
import { isVillageAwake, villageClock } from './villageClock.ts'

interface VillageSceneProps {
  exploration: Exploration
  onNearbyChange: (id: NpcId | null) => void
}

export function VillageScene({ exploration, onNearbyChange }: VillageSceneProps) {
  const [population] = useState(() => populate(RESIDENTS, villageWorld))
  // Roda antes de tudo: no resto do quadro, todos leem o mesmo tempo.
  useFrame(({ invalidate }, delta) => {
    villageClock.advance(exploration.mode, delta)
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
      <Atmosphere />
      <Terrain />
      <Buildings />
      <Vegetation />
      <Decorations />
      <FountainWater />
      <Flags />
      <Residents population={population} talking={exploration.mode === 'talking'} />
      <Player
        exploration={exploration}
        world={population.visitorWorld}
        spawn={SPAWN}
        adventurer="sword"
        material={voxelMaterial}
        fov={CAMERA.fov}
        onMove={followVisitor}
      />
    </>
  )
}
