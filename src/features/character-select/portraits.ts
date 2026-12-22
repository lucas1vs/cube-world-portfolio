import type { AdventurerId } from '../player/roster.ts'
import barbarian from './portraits/barbarian.svg'
import bard from './portraits/bard.svg'
import druid from './portraits/druid.svg'
import guardian from './portraits/guardian.svg'
import knight from './portraits/knight.svg'
import mage from './portraits/mage.svg'
import ranger from './portraits/ranger.svg'
import rogue from './portraits/rogue.svg'

/** Gerados dos próprios modelos por `npm run generate:art`. */
export const portraits: Record<AdventurerId, string> = { knight, mage, ranger, barbarian, guardian, druid, rogue, bard }
