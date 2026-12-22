import type { ExplorationMode } from '../../player/useExploration.ts'

/** Passo máximo: o primeiro quadro depois de uma pausa não traz o tempo que ficou parado. */
const MAX_DELTA = 0.1

/**
 * Relógio único de tudo o que se move sozinho na vila: moradores, água, vento e bandeiras.
 * Fora da exploração ele para, e com ele tudo o que o lê, sem que cada sistema trate a pausa.
 */
export class VillageClock {
  /** Segundos de vida da vila, no formato que os materiais recebem direto na GPU. */
  readonly time = { value: 0 }
  /** Avanço no quadro atual. Zero em pausa. */
  delta = 0

  advance(mode: ExplorationMode, frameDelta: number) {
    this.delta = mode === 'exploring' ? Math.min(frameDelta, MAX_DELTA) : 0
    this.time.value += this.delta
  }
}

export const villageClock = new VillageClock()
