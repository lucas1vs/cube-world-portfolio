import { useFrame } from '@react-three/fiber'
import { useState } from 'react'
import { Player } from '../../player/Player.tsx'
import type { Exploration } from '../../player/useExploration.ts'
import { CAMERA } from '../world/camera.ts'
import { villageWorld } from '../world/explorable.ts'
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
import { villageClock } from './villageClock.ts'

export function VillageScene({ exploration }: { exploration: Exploration }) {
  const [population] = useState(() => populate(RESIDENTS, villageWorld))
  // Roda antes de tudo: no resto do quadro, todos leem o mesmo tempo.
  useFrame((_, delta) => villageClock.advance(exploration.mode, delta), -3)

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
      <Residents population={population} />
      <Player
        exploration={exploration}
        world={population.visitorWorld}
        spawn={SPAWN}
        adventurer="sword"
        material={voxelMaterial}
        fov={CAMERA.fov}
        onMove={population.moveVisitor}
      />
    </>
  )
}
