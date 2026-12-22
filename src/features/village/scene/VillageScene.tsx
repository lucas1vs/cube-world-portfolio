import { Player } from '../../player/Player.tsx'
import type { Exploration } from '../../player/useExploration.ts'
import { CAMERA } from '../world/camera.ts'
import { villageWorld } from '../world/explorable.ts'
import { SPAWN } from '../world/layout.ts'
import { Atmosphere } from './Atmosphere.tsx'
import { Buildings } from './Buildings.tsx'
import { Decorations } from './Decorations.tsx'
import { voxelMaterial } from './materials.ts'
import { Terrain } from './Terrain.tsx'
import { Vegetation } from './Vegetation.tsx'
import { VillageCamera } from './VillageCamera.tsx'

export function VillageScene({ exploration }: { exploration: Exploration }) {
  return (
    <>
      {exploration.mode === 'presenting' && <VillageCamera />}
      <Atmosphere />
      <Terrain />
      <Buildings />
      <Vegetation />
      <Decorations />
      <Player
        exploration={exploration}
        world={villageWorld}
        spawn={SPAWN}
        adventurer="sword"
        material={voxelMaterial}
        fov={CAMERA.fov}
      />
    </>
  )
}
