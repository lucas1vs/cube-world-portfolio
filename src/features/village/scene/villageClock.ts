import type { SceneMode } from '../../player/useExploration.ts'

/** Passo máximo: o primeiro quadro depois de uma pausa não traz o tempo que ficou parado. */
const MAX_DELTA = 0.1

/** Se a vida da vila segue: na escolha do aventureiro, durante a exploração e enquanto alguém conversa com o visitante. */
export const isVillageAwake = (mode: SceneMode) => mode === 'customizing' || mode === 'exploring' || mode === 'talking'

/**
 * Relógio único de tudo o que se move sozinho na vila: moradores, água, vento e bandeiras.
 * Na apresentação e na pausa ele para, e com ele tudo o que o lê, sem que cada sistema trate a pausa.
 */
export class VillageClock {
  /** Segundos de vida da vila, no formato que os materiais recebem direto na GPU. */
  readonly time = { value: 0 }
  /** Avanço no quadro atual. Zero em pausa. */
  delta = 0

  /** Com `calm`, vento, água e bandeiras ficam parados, e os moradores seguem a rotina. */
  advance(mode: SceneMode, frameDelta: number, calm = false) {
    this.delta = isVillageAwake(mode) ? Math.min(frameDelta, MAX_DELTA) : 0
    if (!calm) this.time.value += this.delta
  }
}

export const villageClock = new VillageClock()
