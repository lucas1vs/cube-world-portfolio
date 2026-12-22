import { useFrame } from '@react-three/fiber'
import { Npc } from '../../npcs/Npc.tsx'
import { stepNpc } from '../../npcs/behavior.ts'
import type { Population } from '../world/population.ts'
import { voxelMaterial } from './materials.ts'
import { villageClock } from './villageClock.ts'

/** Move os moradores em um único ponto do quadro, depois do relógio e antes do visitante. */
export function Residents({ population: { residents, bodies } }: { population: Population }) {
  useFrame(() => {
    for (const { plan, state, world } of residents) stepNpc(state, plan, villageClock.delta, world, bodies)
  }, -2)

  return residents.map(({ plan: { id }, state }) => <Npc key={id} id={id} state={state} material={voxelMaterial} />)
}
