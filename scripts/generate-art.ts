/** Gera as ilustrações voxel do site. Uso: npm run generate:art */
import { writeFileSync } from 'node:fs'
import { adventurerPortraits } from './art/adventurers.ts'
import { bankerPortrait } from './art/banker.ts'
import { foremanPortrait } from './art/foreman.ts'
import { nursePortrait } from './art/nurse.ts'
import { villageArt } from './art/village.ts'

const features = new URL('../src/features/', import.meta.url)

writeFileSync(new URL('village/village-entrance.svg', features), villageArt())
writeFileSync(new URL('guided-tour/nurse-portrait.svg', features), nursePortrait())
writeFileSync(new URL('guided-tour/banker-portrait.svg', features), bankerPortrait())
writeFileSync(new URL('guided-tour/foreman-portrait.svg', features), foremanPortrait())
for (const { id, svg } of adventurerPortraits()) {
  writeFileSync(new URL(`character-select/portraits/${id}.svg`, features), svg)
}
