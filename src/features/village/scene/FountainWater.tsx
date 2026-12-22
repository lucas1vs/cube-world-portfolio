import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, Matrix4, type InstancedMesh } from 'three'
import { groundHeight } from '../world/ground.ts'
import { FOUNTAIN } from '../world/layout.ts'
import { buildFountainWater, FOUNTAIN_SPLASHES } from '../world/models/props.ts'
import { splashMaterial, waterMaterial } from './materials.ts'

const DROPS_PER_STREAM = 6
const DROP_SIZE = 0.09

/** Água da fonte e respingos. O movimento é todo dos materiais, a partir do relógio da vila. */
export function FountainWater() {
  const geometry = useMemo(() => ({ water: buildFountainWater(), drop: new BoxGeometry(DROP_SIZE, DROP_SIZE, DROP_SIZE) }), [])
  const drops = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    if (!drops.current) return
    const place = new Matrix4()
    for (let i = 0; i < FOUNTAIN_SPLASHES.length * DROPS_PER_STREAM; i++) {
      const splash = FOUNTAIN_SPLASHES[i % FOUNTAIN_SPLASHES.length]
      if (splash) drops.current.setMatrixAt(i, place.makeTranslation(...splash))
    }
    drops.current.instanceMatrix.needsUpdate = true
    drops.current.computeBoundingSphere()
  }, [])

  return (
    <group position={[FOUNTAIN.at[0], groundHeight(...FOUNTAIN.at), FOUNTAIN.at[1]]}>
      <mesh name="fountain-water" geometry={geometry.water} material={waterMaterial} receiveShadow />
      <instancedMesh ref={drops} args={[geometry.drop, splashMaterial, FOUNTAIN_SPLASHES.length * DROPS_PER_STREAM]} />
    </group>
  )
}
