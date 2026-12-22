/**
 * Aventureiros que o visitante pode escolher. Fica separado dos modelos, que só carregam junto com o 3D.
 * Os nomes descrevem a aparência: não há classes nem atributos.
 */
export const ADVENTURER_ROSTER = [
  { id: 'knight', name: 'Cavaleiro', group: 'male' },
  { id: 'mage', name: 'Mago', group: 'male' },
  { id: 'ranger', name: 'Patrulheiro', group: 'male' },
  { id: 'barbarian', name: 'Bárbaro', group: 'male' },
  { id: 'guardian', name: 'Guardiã', group: 'female' },
  { id: 'druid', name: 'Druida', group: 'female' },
  { id: 'rogue', name: 'Ladina', group: 'female' },
  { id: 'bard', name: 'Barda', group: 'female' },
] as const

export type AdventurerId = (typeof ADVENTURER_ROSTER)[number]['id']
export type AdventurerGroup = (typeof ADVENTURER_ROSTER)[number]['group']

export const isAdventurer = (id: string): id is AdventurerId => ADVENTURER_ROSTER.some((entry) => entry.id === id)
