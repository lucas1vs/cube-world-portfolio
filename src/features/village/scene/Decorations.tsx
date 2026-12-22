import { useMemo } from 'react'
import { villageWorld } from '../world/explorable.ts'
import { fenceModules } from '../world/fences.ts'
import { BARRELS, BENCHES, CRATES, FOUNTAIN, GATE, LAMPS, LEDGER_DESK, SIGNPOST } from '../world/layout.ts'
import {
  buildBarrel,
  buildBench,
  buildCrate,
  buildFence,
  buildFountain,
  buildGate,
  buildLamp,
  buildLedgerDesk,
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
      {
        name: 'ledger-desk',
        geometry: buildLedgerDesk(),
        placements: [LEDGER_DESK],
        // Fica sobre a escadaria do banco, e não no chão da vila.
        height: villageWorld.heightAt(...LEDGER_DESK.at),
      },
    ],
    [],
  )
  return items.map(({ name, geometry, placements, height }) => (
    <InstancedModel key={name} geometry={geometry} placements={placements} height={height} />
  ))
}
