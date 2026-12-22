import type { NpcPlan } from '../../npcs/behavior.ts'

/**
 * Quem mora na vila, onde fica e por onde anda. Os trajetos são fixos e não se cruzam:
 * `residents.test.ts` confere a folga deles em relação a construções, objetos e outros moradores.
 */
export const RESIDENTS: readonly NpcPlan[] = [
  // Na beira do caminho, ao lado da marquise da clínica.
  { id: 'nurse', at: [-10.4, -0.9], heading: Math.PI + 0.45, actions: ['notes', 'greet', 'survey'] },
  // No alto da escadaria, diante da porta do cofre.
  { id: 'banker', at: [-4.3, -21.6], heading: Math.PI - 0.15, actions: ['ledger', 'survey'] },
  // No meio do tablado, entre o supino e as anilhas.
  { id: 'trainer', at: [15.2, -1.5], heading: Math.PI + 0.2, actions: ['stretch', 'curl'] },
  // Da estrada até o banco, contornando a fonte por um lado na ida e pelo outro na volta.
  {
    id: 'explorer',
    at: [0, 8.5],
    heading: 0,
    actions: ['lookout', 'survey'],
    route: [
      { at: [0.6, 1.2] },
      { at: [3.6, -2.4], via: true },
      { at: [3.9, -5.4], via: true },
      { at: [2.6, -8.4], via: true },
      { at: [-1.6, -11], via: true },
      { at: [-2.7, -16.4] },
      { at: [-2.4, -11.4], via: true },
      { at: [-3.4, -8], via: true },
      { at: [-4, -5], via: true },
      { at: [-3.2, -1.6] },
      { at: [-0.6, 1.6], via: true },
      { at: [0, 8.5] },
    ],
  },
  // Da entrada até o caminho da clínica, pelo gramado entre os canteiros.
  {
    id: 'villager',
    at: [-7.7, 22],
    heading: 0,
    actions: ['basket', 'survey'],
    route: [
      { at: [-9.2, 19.4], via: true },
      { at: [-11.2, 14], via: true },
      { at: [-12, 7.4] },
      { at: [-13, 2.6] },
      { at: [-12, 7.4], via: true },
      { at: [-11.2, 14] },
      { at: [-9.2, 19.4], via: true },
      { at: [-7.7, 22] },
    ],
  },
]
