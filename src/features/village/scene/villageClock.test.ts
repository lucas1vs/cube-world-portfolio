import { expect, test } from 'vitest'
import { stepNpc } from '../../npcs/behavior.ts'
import { villageWorld } from '../world/explorable.ts'
import { populate } from '../world/population.ts'
import { RESIDENTS } from '../world/residents.ts'
import { VillageClock } from './villageClock.ts'

test('anda na escolha do aventureiro, na exploração e nas conversas', () => {
  const clock = new VillageClock()
  clock.advance('presenting', 0.016)
  expect([clock.delta, clock.time.value]).toEqual([0, 0])
  clock.advance('exploring', 0.016)
  expect([clock.delta, clock.time.value]).toEqual([0.016, 0.016])
  clock.advance('talking', 0.016)
  expect([clock.delta, clock.time.value]).toEqual([0.016, 0.032])
  clock.advance('paused', 0.016)
  expect([clock.delta, clock.time.value]).toEqual([0, 0.032])
  clock.advance('customizing', 0.016)
  expect([clock.delta, clock.time.value]).toEqual([0.016, 0.048])
})

test('com movimento reduzido, vento, água e bandeiras param, mas a rotina dos moradores segue', () => {
  const clock = new VillageClock()
  clock.advance('exploring', 0.016, true)
  expect([clock.delta, clock.time.value]).toEqual([0.016, 0])
})

test('ao retomar, o tempo da pausa não vira um salto', () => {
  const clock = new VillageClock()
  clock.advance('exploring', 0.016)
  clock.advance('paused', 0.016)
  clock.advance('exploring', 600)
  expect(clock.time.value).toBeLessThan(0.2)
})

test('em pausa ninguém avança no trajeto, e a retomada continua de onde parou', () => {
  const [paused, straight] = [populate(RESIDENTS, villageWorld), populate(RESIDENTS, villageWorld)]
  const clock = new VillageClock()
  const step = ({ residents, bodies }: typeof paused) => {
    for (const { plan, state, world } of residents) stepNpc(state, plan, clock.delta, world, bodies)
  }
  const states = ({ residents }: typeof paused) => structuredClone(residents.map(({ state }) => state))
  const explore = (population: typeof paused, frames: number) => {
    for (let i = 0; i < frames; i++) {
      clock.advance('exploring', 1 / 60)
      step(population)
    }
  }

  explore(paused, 600)
  const before = states(paused)
  for (let i = 0; i < 300; i++) {
    clock.advance('paused', 1 / 60)
    step(paused)
  }
  expect(states(paused)).toEqual(before)

  explore(paused, 600)
  explore(straight, 1200)
  expect(states(paused)).toEqual(states(straight))
})
