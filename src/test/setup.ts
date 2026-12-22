import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/** O jsdom não calcula layout, então não há tamanho a observar. */
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

afterEach(cleanup)
