/** Gera as ilustrações voxel do site. Uso: npm run generate:art */
import { writeFileSync } from 'node:fs'
import { adventurerArt } from './art/adventurers.ts'
import { bankerPortrait } from './art/banker.ts'
import { nursePortrait } from './art/nurse.ts'
import { villageArt } from './art/village.ts'

const features = new URL('../src/features/', import.meta.url)

writeFileSync(new URL('village/village-entrance.svg', features), villageArt())
writeFileSync(new URL('guided-tour/nurse-portrait.svg', features), nursePortrait())
writeFileSync(new URL('guided-tour/banker-portrait.svg', features), bankerPortrait())
for (const { name, svg } of adventurerArt()) {
  writeFileSync(new URL(`character-select/adventurer-${name}.svg`, features), svg)
}
