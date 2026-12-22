import { useMemo } from 'react'
import { fenceModules } from '../world/fences.ts'
import { BARRELS, BENCHES, CRATES, FOUNTAIN, GATE, LAMPS, SIGNPOST } from '../world/layout.ts'
import {
  buildBarrel,
  buildBench,
  buildCrate,
  buildFence,
  buildFountain,
  buildGate,
  buildLamp,
  buildSignpost,
} from '../world/models/props.ts'
import { InstancedModel } from './InstancedModel.tsx'

export function Decorations() {
  const items = useMemo(
    () => [
      { name: 'gate', geometry: buildGate(), placements: [{ at: GATE }] },
      { name: 'fountain', geometry: buildFountain(), placements: [FOUNTAIN] },
      { name: 'signpost', geometry: buildSignpost(), placements: [SIGNPOST] },
      { name: 'fence', geometry: buildFence(), placements: fenceModules() },
      { name: 'lamp', geometry: buildLamp(), placements: LAMPS },
      { name: 'bench', geometry: buildBench(), placements: BENCHES },
      { name: 'barrel', geometry: buildBarrel(), placements: BARRELS },
      { name: 'crate', geometry: buildCrate(), placements: CRATES },
    ],
    [],
  )
  return items.map(({ name, geometry, placements }) => (
    <InstancedModel key={name} geometry={geometry} placements={placements} />
  ))
}
