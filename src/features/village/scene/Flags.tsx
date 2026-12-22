import { useMemo } from 'react'
import { groundHeight } from '../world/ground.ts'
import { FLAGS, GATE, GATE_FLAGS } from '../world/layout.ts'
import { buildFlagCloth, buildFlagpole, FLAG_CLOTH_HEIGHT, GATE_TOP } from '../world/models/props.ts'
import { InstancedModel } from './InstancedModel.tsx'
import { flagMaterial } from './materials.ts'

const GATE_COLORS = { color: 0x7a5cc8, stripe: 0xf7bf35 } as const

/** Bandeiras das construções e do portal. Só o tecido se move. */
export function Flags() {
  const pole = useMemo(() => buildFlagpole(), [])
  const cloths = useMemo(
    () => [
      ...FLAGS.map(({ at, color, stripe }) => ({
        key: color,
        geometry: buildFlagCloth(color, stripe),
        placements: [{ at }],
        height: groundHeight(...at) + FLAG_CLOTH_HEIGHT,
      })),
      {
        key: GATE_COLORS.color,
        geometry: buildFlagCloth(GATE_COLORS.color, GATE_COLORS.stripe),
        placements: GATE_FLAGS,
        height: gateTop + FLAG_CLOTH_HEIGHT * (GATE_FLAGS[0]?.scale ?? 1),
      },
    ],
    [],
  )
  return (
    <>
      <InstancedModel geometry={pole} placements={FLAGS} />
      <InstancedModel geometry={pole} placements={GATE_FLAGS} height={gateTop} />
      {cloths.map(({ key, ...cloth }) => (
        // A sombra é calculada uma vez, então um tecido em movimento não projeta nenhuma.
        <InstancedModel key={key} {...cloth} material={flagMaterial} castShadow={false} />
      ))}
    </>
  )
}

const gateTop = groundHeight(...GATE) + GATE_TOP
