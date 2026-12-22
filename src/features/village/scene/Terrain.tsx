import { useMemo } from 'react'
import { buildTerrain } from '../world/buildTerrain.ts'
import { voxelMaterial } from './materials.ts'

export function Terrain() {
  const geometry = useMemo(() => buildTerrain(), [])
  return <mesh geometry={geometry} material={voxelMaterial} receiveShadow castShadow />
}
