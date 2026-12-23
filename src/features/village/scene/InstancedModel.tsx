import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, type BufferGeometry, type InstancedMesh, type Material } from 'three'
import { groupByArea } from '../world/areas.ts'
import { groundHeight } from '../world/ground.ts'
import type { Placement } from '../world/layout.ts'
import { voxelMaterial } from './materials.ts'

interface InstancedModelProps {
  geometry: BufferGeometry
  placements: readonly Placement[]
  /** Altura fixa. Sem ela, cada cópia se apoia no chão. */
  height?: number
  material?: Material
  castShadow?: boolean
}

/** Desenha todas as cópias de um modelo em uma única chamada de GPU. */
export function InstancedModel({
  geometry,
  placements,
  height,
  material = voxelMaterial,
  castShadow = true,
}: InstancedModelProps) {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    if (!mesh.current) return
    const pose = new Object3D()
    for (const [i, { at, turns = 0, scale = 1 }] of placements.entries()) {
      pose.position.set(at[0], height ?? groundHeight(...at), at[1])
      pose.rotation.y = (turns * Math.PI) / 2
      pose.scale.setScalar(scale)
      pose.updateMatrix()
      mesh.current.setMatrixAt(i, pose.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [placements, height])

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, placements.length]}
      castShadow={castShadow}
      receiveShadow={castShadow}
    />
  )
}

/**
 * Para modelos com muitos triângulos no total, espalhados pelo mapa: uma chamada de GPU por área,
 * e as áreas fora da vista não são desenhadas.
 */
export function ScatteredModel({ placements, ...model }: InstancedModelProps) {
  const areas = useMemo(() => groupByArea(placements), [placements])
  return areas.map((area) => <InstancedModel key={area[0]?.at.join()} {...model} placements={area} />)
}
