import { useMemo } from 'react'
import { BUSHES, ROCKS, TREES } from '../world/layout.ts'
import { buildFlower, buildGrassTuft, buildRock } from '../world/models/plants.ts'
import { buildBush, buildLeafyTree, buildPine, type TreeDetail } from '../world/models/trees.ts'
import { palette } from '../world/palette.ts'
import { bedFlowers, forestTrees, grassTufts, type TreeKind } from '../world/vegetation.ts'
import { InstancedModel, ScatteredModel } from './InstancedModel.tsx'
import { bushMaterial, grassMaterial, treeMaterial } from './materials.ts'

const LEAVES = { oak: palette.leaf, lime: palette.lime, blossom: palette.blossom } as const
const VILLAGE_TREES = ['oak', 'lime', 'blossom', 'pine'] as const
const FOREST_TREES = ['oak', 'lime', 'pine'] as const
const PETALS = ['pink', 'yellow', 'white', 'violet'] as const

export function Vegetation() {
  const trees = useMemo(() => {
    const forest = forestTrees()
    const build = (kind: TreeKind, detail: TreeDetail) =>
      kind === 'pine' ? buildPine(detail) : buildLeafyTree(LEAVES[kind], detail)
    return [
      ...VILLAGE_TREES.map((kind) => ({ kind, placements: TREES[kind], detail: 1 as const })),
      ...FOREST_TREES.map((kind) => ({ kind, placements: forest[kind], detail: 0.5 as const })),
    ].map(({ kind, placements, detail }) => ({
      key: `${kind}-${detail}`,
      geometry: build(kind, detail),
      placements,
    }))
  }, [])

  const flowers = useMemo(() => {
    const beds = bedFlowers()
    return PETALS.map((petal) => ({
      petal,
      geometry: buildFlower(palette.petals[petal]),
      placements: beds[petal],
    }))
  }, [])

  const undergrowth = useMemo(
    () => ({ bush: buildBush(), rock: buildRock(), tuft: buildGrassTuft(), tufts: grassTufts() }),
    [],
  )

  return (
    <>
      {trees.map(({ key, geometry, placements }) => (
        <ScatteredModel key={key} geometry={geometry} placements={placements} material={treeMaterial} />
      ))}
      {flowers.map(({ petal, geometry, placements }) => (
        <InstancedModel key={petal} geometry={geometry} placements={placements} material={grassMaterial} />
      ))}
      <InstancedModel geometry={undergrowth.bush} placements={BUSHES} material={bushMaterial} />
      <InstancedModel geometry={undergrowth.rock} placements={ROCKS} />
      <ScatteredModel geometry={undergrowth.tuft} placements={undergrowth.tufts} material={grassMaterial} />
    </>
  )
}
