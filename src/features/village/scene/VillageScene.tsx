import { Atmosphere } from './Atmosphere.tsx'
import { Buildings } from './Buildings.tsx'
import { Decorations } from './Decorations.tsx'
import { Terrain } from './Terrain.tsx'
import { Vegetation } from './Vegetation.tsx'
import { VillageCamera } from './VillageCamera.tsx'

export function VillageScene() {
  return (
    <>
      <VillageCamera />
      <Atmosphere />
      <Terrain />
      <Buildings />
      <Vegetation />
      <Decorations />
    </>
  )
}
