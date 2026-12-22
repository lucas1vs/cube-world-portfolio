import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const scene: { fails: boolean; setVisible?: (visible: boolean) => void } = vi.hoisted(() => ({ fails: false }))

vi.mock('./scene/VillageCanvas.tsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function FakeCanvas({ onVisibleChange }: { onVisibleChange: (visible: boolean) => void }) {
      if (scene.fails) throw new Error('WebGL indisponível')
      useEffect(() => {
        scene.setVisible = onVisibleChange
        onVisibleChange(true)
      }, [onVisibleChange])
      return <canvas data-testid="cena" />
    },
  }
})

/** O suporte a WebGL é lido quando o módulo carrega, então cada teste importa uma cópia nova. */
async function renderEntrance() {
  vi.resetModules()
  const { VillageEntrance } = await import('./VillageEntrance.tsx')
  const view = render(<VillageEntrance />)
  await act(() => vi.dynamicImportSettled())
  return view
}

const claims3D = () => screen.queryByText(/Caminhe pela vila/) !== null
const enterButton = () => screen.getByRole('button', { name: 'Entrar na vila' })
const controls = () => screen.queryByRole('group', { name: 'Como explorar' })

/** O jsdom não captura o mouse: aqui o pedido é aceito ou recusado como em um navegador. */
const pointer: { element: Element | null; refuse: boolean } = { element: null, refuse: false }
const setPointer = (element: Element | null) => {
  pointer.element = element
  document.dispatchEvent(new Event('pointerlockchange'))
}
const illustration = (container: HTMLElement) => container.querySelector('img')

beforeEach(() => {
  scene.fails = false
  pointer.element = null
  pointer.refuse = false
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => pointer.element })
  Element.prototype.requestPointerLock = vi.fn(function (this: Element) {
    if (pointer.refuse) return Promise.reject(new Error('recusado'))
    setPointer(this)
    return Promise.resolve()
  })
  document.exitPointerLock = vi.fn(() => setPointer(null))
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('sem WebGL, mostra só a ilustração e não promete 3D', async () => {
  const { container } = await renderEntrance()

  expect(screen.queryByTestId('cena')).toBeNull()
  expect(illustration(container)).not.toBeNull()
  expect(claims3D()).toBe(false)
  expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  fireEvent.click(enterButton())
  expect(controls()).toBeNull()
})

test('com WebGL, revela a cena depois do primeiro quadro', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  await renderEntrance()

  const canvas = await screen.findByTestId('cena')
  expect(canvas.closest('[data-ready]')?.getAttribute('data-ready')).toBe('true')
  expect(claims3D()).toBe(true)
})

test('se a cena falhar, a ilustração continua e a mensagem não promete 3D', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  scene.fails = true
  const { container } = await renderEntrance()

  expect(screen.queryByTestId('cena')).toBeNull()
  expect(illustration(container)).not.toBeNull()
  expect(claims3D()).toBe(false)
  expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  fireEvent.click(enterButton())
  expect(controls()).toBeNull()
})

test('se a GPU perder a cena, volta para a ilustração até ela ser recuperada', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  await renderEntrance()
  const layer = (await screen.findByTestId('cena')).closest('[data-ready]')

  act(() => scene.setVisible?.(false))
  expect(layer?.getAttribute('data-ready')).toBe('false')
  expect(claims3D()).toBe(false)

  act(() => scene.setVisible?.(true))
  expect(layer?.getAttribute('data-ready')).toBe('true')
  expect(claims3D()).toBe(true)
})

describe('exploração', () => {
  async function openControls() {
    vi.stubGlobal('WebGL2RenderingContext', class {})
    const view = await renderEntrance()
    await screen.findByTestId('cena')
    fireEvent.click(enterButton())
    return view
  }
  const explore = () => fireEvent.click(screen.getByRole('button', { name: 'Explorar' }))

  test('mostra os controles antes de capturar o mouse, que só é pedido no clique seguinte', async () => {
    await openControls()
    expect(controls()).not.toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Explorar' }))
    expect(pointer.element).toBeNull()

    explore()
    expect(pointer.element).not.toBeNull()
    expect(controls()).toBeNull()
  })

  test('Esc pausa, e dá para continuar ou voltar à entrada', async () => {
    await openControls()
    explore()
    act(() => setPointer(null))
    expect(controls()).not.toBeNull()

    explore()
    expect(controls()).toBeNull()
    act(() => setPointer(null))
    fireEvent.click(screen.getByRole('button', { name: 'Voltar à entrada' }))
    expect(controls()).toBeNull()
    expect(enterButton()).toBeTruthy()
  })

  test('solta o mouse quando a janela perde o foco', async () => {
    await openControls()
    explore()
    fireEvent.blur(window)
    expect(pointer.element).toBeNull()
    expect(controls()).not.toBeNull()
  })

  test('se o navegador recusar a captura, continua em pausa e explica', async () => {
    await openControls()
    pointer.refuse = true
    explore()
    expect(await screen.findByText(/ainda não liberou o mouse/)).toBeTruthy()
    expect(controls()).not.toBeNull()
  })

  test('se a GPU perder a cena, devolve o mouse e volta para a apresentação', async () => {
    await openControls()
    explore()
    act(() => scene.setVisible?.(false))
    expect(pointer.element).toBeNull()
    expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  })

  test('ao sair da página, devolve o mouse e para de ouvir o teclado', async () => {
    const { unmount } = await openControls()
    explore()
    const press = () => {
      const event = new KeyboardEvent('keydown', { code: 'KeyW', cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(press()).toBe(true)
    unmount()
    expect(pointer.element).toBeNull()
    expect(press()).toBe(false)
  })
})
