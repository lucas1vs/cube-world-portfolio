import { useMemo } from 'react'
import { fenceModules } from '../world/fences.ts'
import { groundHeight } from '../world/ground.ts'
import { MASON_WALL, PLANK_PILES, SITE_FENCES, SITE_GATE, SITE_SIGN, STONE_PILES, WORKBENCH } from '../world/layout.ts'
import {
  buildMasonWall,
  buildPlankPile,
  buildSiteFence,
  buildSiteGate,
  buildSiteSign,
  buildStonePile,
  buildWorkbench,
} from '../world/models/siteProps.ts'
import { InstancedModel } from './InstancedModel.tsx'

/** Cerca, portão e materiais da obra da academia. A construção em si é uma das `Buildings`. */
export function ConstructionSite() {
  const items = useMemo(
    () => [
      { name: 'site-fence', geometry: buildSiteFence(), placements: fenceModules(SITE_FENCES) },
      { name: 'site-gate', geometry: buildSiteGate(), placements: [SITE_GATE] },
      {
        name: 'site-sign',
        geometry: buildSiteSign(),
        placements: [SITE_SIGN],
        height: groundHeight(...SITE_SIGN.at) + SITE_SIGN.height,
      },
      { name: 'workbench', geometry: buildWorkbench(), placements: [WORKBENCH] },
      { name: 'plank-pile', geometry: buildPlankPile(), placements: PLANK_PILES },
      { name: 'stone-pile', geometry: buildStonePile(), placements: STONE_PILES },
      { name: 'mason-wall', geometry: buildMasonWall(), placements: [MASON_WALL] },
    ],
    [],
  )
  return items.map(({ name, geometry, placements, height }) => (
    <InstancedModel key={name} geometry={geometry} placements={placements} height={height} />
  ))
}
