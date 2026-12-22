import { useMemo } from 'react'
import { BackSide, BufferAttribute, Color, SphereGeometry } from 'three'
import type { Placement } from '../world/layout.ts'
import { buildCloud } from '../world/models/props.ts'
import { palette } from '../world/palette.ts'
import { InstancedModel } from './InstancedModel.tsx'
import { cloudMaterial } from './materials.ts'

/** Menor que `CAMERA.far` com folga: da borda da vila, o lado oposto da cúpula ainda precisa aparecer. */
const SKY_RADIUS = 200
const FOG = { near: 48, far: 135 } as const
const CLOUD_HEIGHT = 52
const CLOUDS: readonly Placement[] = [
  { at: [-52, -120], scale: 0.9 },
  { at: [10, -135], scale: 0.7, turns: 2 },
  { at: [62, -105], scale: 1 },
  { at: [-110, -70], scale: 1, turns: 2 },
  { at: [120, -40], scale: 0.9 },
]

/** Sol com a área de sombra ajustada à clareira da vila. */
const SUN = { position: [-30, 46, 38], shadowArea: 44, shadowMap: 2048 } as const

export function Atmosphere() {
  const clouds = useMemo(() => buildCloud(), [])
  return (
    <>
      <Sky />
      <InstancedModel
        geometry={clouds}
        placements={CLOUDS}
        height={CLOUD_HEIGHT}
        material={cloudMaterial}
        castShadow={false}
      />
      <fog attach="fog" args={[palette.sky.horizon, FOG.near, FOG.far]} />
      <hemisphereLight args={[palette.skyLight, palette.groundLight, 2.1]} />
      <directionalLight
        color={palette.sun}
        intensity={2.8}
        position={SUN.position}
        castShadow
        shadow-mapSize={[SUN.shadowMap, SUN.shadowMap]}
        shadow-normalBias={0.06}
        shadow-camera-left={-SUN.shadowArea}
        shadow-camera-right={SUN.shadowArea}
        shadow-camera-top={SUN.shadowArea}
        shadow-camera-bottom={-SUN.shadowArea}
        shadow-camera-near={1}
        shadow-camera-far={140}
      />
    </>
  )
}

/** Cúpula com degradê do horizonte até o alto do céu. */
function Sky() {
  const geometry = useMemo(() => {
    const dome = new SphereGeometry(SKY_RADIUS, 24, 24)
    const position = dome.getAttribute('position')
    const [horizon, middle, top] = [palette.sky.horizon, palette.sky.middle, palette.sky.top].map((c) => new Color(c))
    const colors = new Float32Array(position.count * 3)
    const color = new Color()
    for (let i = 0; i < position.count; i++) {
      const height = Math.max(0, position.getY(i) / SKY_RADIUS)
      if (!horizon || !middle || !top) break
      if (height < 0.22) color.lerpColors(horizon, middle, height / 0.22)
      else color.lerpColors(middle, top, Math.min(1, (height - 0.22) / 0.4))
      color.toArray(colors, i * 3)
    }
    dome.setAttribute('color', new BufferAttribute(colors, 3))
    return dome
  }, [])
  return (
    <mesh geometry={geometry} renderOrder={-1}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  )
}
