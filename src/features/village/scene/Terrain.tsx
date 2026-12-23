import { useMemo } from 'react'
import { buildTerrain } from '../world/buildTerrain.ts'
import { voxelMaterial } from './materials.ts'

export function Terrain() {
  const areas = useMemo(() => buildTerrain(), [])
  return areas.map((geometry) => (
    <mesh key={geometry.id} geometry={geometry} material={voxelMaterial} receiveShadow castShadow />
  ))
}
