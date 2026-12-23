import { useMemo } from 'react'
import type { BufferGeometry } from 'three'
import { groundHeight } from '../world/ground.ts'
import { BUILDINGS, type BuildingId, type BuildingSite } from '../world/layout.ts'
import { buildBank } from '../world/models/bank.ts'
import { buildClinic } from '../world/models/clinic.ts'
import { buildGymSite } from '../world/models/gymSite.ts'
import { voxelMaterial } from './materials.ts'

const MODELS: Record<BuildingId, () => BufferGeometry> = {
  clinic: buildClinic,
  bank: buildBank,
  gym: buildGymSite,
}

export function Buildings() {
  return BUILDINGS.map((site) => <Building key={site.id} site={site} />)
}

function Building({ site: { id, at } }: { site: BuildingSite }) {
  const geometry = useMemo(() => MODELS[id](), [id])
  return (
    <mesh
      name={id}
      geometry={geometry}
      material={voxelMaterial}
      position={[at[0], groundHeight(...at), at[1]]}
      castShadow
      receiveShadow
    />
  )
}
