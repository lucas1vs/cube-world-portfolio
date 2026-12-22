import { useFrame } from '@react-three/fiber'
import { Npc } from '../../npcs/Npc.tsx'
import { stepNpc } from '../../npcs/behavior.ts'
import { talkerNear } from '../world/interactions.ts'
import type { Population } from '../world/population.ts'
import { voxelMaterial } from './materials.ts'
import { villageClock } from './villageClock.ts'

interface ResidentsProps {
  population: Population
  /** Durante uma conversa, quem está ao lado do visitante olha para ele. */
  talking: boolean
}

/** Move os moradores em um único ponto do quadro, depois do relógio e antes do visitante. */
export function Residents({ population: { residents, bodies, visitor }, talking }: ResidentsProps) {
  useFrame(() => {
    const talker = talking ? talkerNear(visitor.x, visitor.z) : null
    for (const { plan, state, world } of residents)
      stepNpc(state, plan, villageClock.delta, world, bodies, plan.id === talker ? visitor : undefined)
  }, -2)

  return residents.map(({ plan: { id }, state }) => <Npc key={id} id={id} state={state} material={voxelMaterial} />)
}
