import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { chapters } from '../../content/clinicagent/book.ts'
import { questions } from '../../content/clinicagent/questions.ts'
import { farewellLines, tourLines } from '../../content/clinicagent/tour.ts'
import { tourLines as foremanLines } from '../../content/fitness/talk.ts'
import * as pfmBook from '../../content/pfm/book.ts'
import * as pfmQuestions from '../../content/pfm/questions.ts'
import * as pfmTour from '../../content/pfm/tour.ts'
import { ADVENTURER_ROSTER } from '../player/roster.ts'
import type { VillageCanvasProps } from './scene/VillageCanvas.tsx'

interface FakeScene {
  fails: boolean
  mode?: string
  input?: VillageCanvasProps['exploration']['input']
  visitor?: VillageCanvasProps['visitor']
  setVisible?: (visible: boolean) => void
  setNearby?: (id: 'nurse' | 'banker' | 'foreman' | 'mason' | null) => void
}
const scene: FakeScene = vi.hoisted(() => ({ fails: false }))

vi.mock('./scene/VillageCanvas.tsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function FakeCanvas({ exploration, visitor, onNearbyChange, onVisibleChange }: VillageCanvasProps) {
      if (scene.fails) throw new Error('WebGL indisponível')
      useEffect(() => {
        scene.setVisible = onVisibleChange
        scene.setNearby = onNearbyChange
        onVisibleChange(true)
      }, [onNearbyChange, onVisibleChange])
      useEffect(() => {
        scene.mode = exploration.mode
        scene.input = exploration.input
        scene.visitor = visitor
      })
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

/** O jsdom não tem tela cheia: aqui o pedido é aceito como em um navegador. */
const fullscreen: { element: Element | null } = { element: null }
const setFullscreen = (element: Element | null) => {
  fullscreen.element = element
  document.dispatchEvent(new Event('fullscreenchange'))
}
const requestFullscreen = vi.fn<Element['requestFullscreen']>()
const illustration = (container: HTMLElement) => container.querySelector('img')

beforeEach(() => {
  scene.fails = false
  fullscreen.element = null
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: !query.includes('display-mode') }))
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fullscreen.element })
  requestFullscreen.mockReset().mockImplementation(() => {
    setFullscreen(document.documentElement)
    return Promise.resolve()
  })
  Element.prototype.requestFullscreen = requestFullscreen
  document.exitFullscreen = vi.fn(() => {
    setFullscreen(null)
    return Promise.resolve()
  })
  Element.prototype.setPointerCapture = vi.fn()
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

test('avisa que o 3D não abriu, em vez de deixar o visitante esperando', async () => {
  const note = () => screen.queryByText(/não abriu neste navegador/)
  vi.stubGlobal('WebGL2RenderingContext', class {})
  const { unmount } = await renderEntrance()
  expect(note()).toBeNull()
  // Perder a GPU por um instante não é falhar: ela ainda pode voltar.
  act(() => scene.setVisible?.(false))
  expect(note()).toBeNull()
  unmount()

  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  scene.fails = true
  await renderEntrance()
  expect(note()).not.toBeNull()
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

async function openCharacterSelect() {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  const view = await renderEntrance()
  await screen.findByTestId('cena')
  fireEvent.click(enterButton())
  return view
}
const nickname = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Seu apelido' })
const typeNickname = (value: string) => fireEvent.change(nickname(), { target: { value } })
const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }))
const startAdventure = () => fireEvent.click(screen.getByRole('button', { name: 'Entrar na aventura' }))

async function openControls() {
  const view = await openCharacterSelect()
  typeNickname('Lucas')
  startAdventure()
  return view
}
const pause = () => fireEvent.keyDown(window, { code: 'Escape' })
const explore = () => fireEvent.click(screen.getByRole('button', { name: 'Explorar' }))

describe('escolha do aventureiro', () => {
  test('aparece antes da vila, com oito opções em dois grupos e uma já escolhida', async () => {
    await openCharacterSelect()
    expect(screen.getByRole('heading', { name: 'Escolha seu aventureiro' })).toBeTruthy()
    for (const group of ['Heróis', 'Heroínas'])
      expect(within(screen.getByRole('group', { name: group })).getAllByRole('radio')).toHaveLength(4)
    expect(screen.getAllByRole<HTMLInputElement>('radio').filter(({ checked }) => checked)).toHaveLength(1)
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Cavaleiro' }))
    expect(controls()).toBeNull()
    expect(scene.mode).toBe('customizing')
  })

  test('cada escolha chega na hora ao personagem da cena, e só uma fica marcada', async () => {
    await openCharacterSelect()
    for (const { id, name } of ADVENTURER_ROSTER) {
      pick(name)
      expect(scene.visitor?.look.adventurer).toBe(id)
      expect(screen.getAllByRole<HTMLInputElement>('radio').filter(({ checked }) => checked).map(({ value }) => value)).toEqual([id])
    }
    typeNickname('  Ana  ')
    expect(scene.visitor?.look.nickname).toBe('Ana')
  })

  test('os botões giram o personagem para os dois lados', async () => {
    await openCharacterSelect()
    fireEvent.click(screen.getByRole('button', { name: 'Girar para a direita' }))
    expect(scene.visitor?.turn).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Girar para a esquerda' }))
    expect(scene.visitor?.turn).toBeCloseTo(0)
  })

  test.each(['', '    ', '...'])('com o apelido "%s", não entra na vila e diz o que falta', async (value) => {
    await openCharacterSelect()
    typeNickname(value)
    startAdventure()
    expect(controls()).toBeNull()
    expect(scene.mode).toBe('customizing')
    expect(nickname().getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(nickname())

    typeNickname('Lu')
    expect(nickname().getAttribute('aria-invalid')).toBe('false')
    startAdventure()
    expect(controls()).not.toBeNull()
  })

  test('o personagem e o apelido entram na vila e continuam depois de explorar, pausar e voltar', async () => {
    await openCharacterSelect()
    pick('Druida')
    typeNickname(' Lia  da Mata ')
    startAdventure()
    const look = { adventurer: 'druid', nickname: 'Lia da Mata' }
    expect([scene.mode, scene.visitor?.look]).toEqual(['paused', look])
    explore()
    expect([scene.mode, scene.visitor?.look]).toEqual(['exploring', look])
    pause()
    expect(scene.visitor?.look).toEqual(look)

    fireEvent.click(screen.getByRole('button', { name: 'Voltar à entrada' }))
    fireEvent.click(enterButton())
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Druida' }).checked).toBe(true)
    expect(nickname().value).toBe('Lia da Mata')
  })

  test('digitar as teclas da vila no apelido não abre conversa nem livro', async () => {
    await openCharacterSelect()
    act(() => scene.setNearby?.('nurse'))
    for (const code of ['KeyE', 'KeyL', 'KeyW']) fireEvent.keyDown(nickname(), { code })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(scene.mode).toBe('customizing')
  })

  test('Voltar leva à entrada, e perder a cena também', async () => {
    await openCharacterSelect()
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(scene.mode).toBe('presenting')
    fireEvent.click(enterButton())
    act(() => scene.setVisible?.(false))
    expect(screen.queryByRole('radio')).toBeNull()
    expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  })
})

describe('exploração', () => {
  const space = (target: Element) => {
    const event = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true })
    target.dispatchEvent(event)
    return event.defaultPrevented
  }
  const view = () => screen.getByTestId('area-do-mouse')
  const mouse = (clientX: number, clientY: number) => ({ pointerId: 1, pointerType: 'mouse', clientX, clientY })

  test('mostra os controles antes, e Explorar começa sem prender o mouse', async () => {
    const requestPointerLock = vi.fn(() => Promise.resolve())
    Element.prototype.requestPointerLock = requestPointerLock
    await openControls()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Explorar' }))
    explore()
    expect(controls()).toBeNull()
    expect(scene.mode).toBe('exploring')
    expect(requestPointerLock).not.toHaveBeenCalled()
    Reflect.deleteProperty(Element.prototype, 'requestPointerLock')
  })

  test('arrastar gira a câmera, e só mover o mouse não', async () => {
    await openControls()
    explore()
    fireEvent.pointerMove(view(), mouse(50, 50))
    expect(scene.input?.takeLook().x).toBe(0)
    fireEvent.pointerDown(view(), mouse(50, 50))
    fireEvent.pointerMove(view(), mouse(90, 30))
    const look = scene.input?.takeLook()
    expect(look?.x).toBeGreaterThan(0)
    expect(look?.y).toBeLessThan(0)
    fireEvent.pointerUp(view(), mouse(90, 30))
    fireEvent.pointerMove(view(), mouse(200, 30))
    expect(scene.input?.takeLook().x).toBe(0)
  })

  test('os avisos e a pausa funcionam com o clique', async () => {
    await openControls()
    explore()
    act(() => scene.setNearby?.('foreman'))
    fireEvent.click(screen.getByRole('button', { name: /Conversar com o mestre/ }))
    expect(scene.mode).toBe('talking')
    fireEvent.click(screen.getByRole('button', { name: /Sair/ }))
    expect(scene.mode).toBe('exploring')
    fireEvent.click(screen.getByRole('button', { name: /Pausar/ }))
    expect(controls()).not.toBeNull()
  })

  test('Esc pausa, e dá para continuar ou voltar à entrada', async () => {
    await openControls()
    explore()
    pause()
    expect(controls()).not.toBeNull()

    explore()
    expect(controls()).toBeNull()
    pause()
    fireEvent.click(screen.getByRole('button', { name: 'Voltar à entrada' }))
    expect(controls()).toBeNull()
    // O botão clicado sumiu: quem usa teclado continua do botão que leva de volta à vila.
    expect(document.activeElement).toBe(enterButton())
  })

  test.each(['blur', 'pointerDown', 'click'] as const)('%s fora da vila pausa', async (event) => {
    await openControls()
    explore()
    fireEvent[event](event === 'blur' ? window : document.body)
    expect(controls()).not.toBeNull()
  })

  test('o espaço não rola a página dentro da vila, mas continua acionando botões e escrevendo', async () => {
    const { container } = await openCharacterSelect()
    const section = container.querySelector('section') as HTMLElement
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, window.innerHeight))
    expect(space(document.body)).toBe(true)
    expect(space(nickname())).toBe(false)
    typeNickname('Lucas')
    startAdventure()
    expect(space(screen.getByRole('button', { name: 'Explorar' }))).toBe(false)
    explore()
    expect(space(document.body)).toBe(true)
    act(() => scene.setNearby?.('nurse'))
    fireEvent.keyDown(window, { code: 'KeyE' })
    expect(space(document.body)).toBe(true)
    fireEvent.keyDown(window, { code: 'Escape' })
    pause()
    fireEvent.click(screen.getByRole('button', { name: 'Voltar à entrada' }))
    expect(space(document.body)).toBe(false)
  })

  test('em pausa, com o resto da página à vista, o espaço rola como sempre', async () => {
    const { container } = await openControls()
    const section = container.querySelector('section') as HTMLElement
    const bottom = vi.spyOn(section, 'getBoundingClientRect')
    bottom.mockReturnValue(new DOMRect(0, 0, 100, window.innerHeight))
    expect(space(document.body)).toBe(true)
    bottom.mockReturnValue(new DOMRect(0, -window.innerHeight, 100, window.innerHeight))
    expect(space(document.body)).toBe(false)
  })

  test('se a GPU perder a cena, volta para a apresentação', async () => {
    await openControls()
    explore()
    act(() => scene.setVisible?.(false))
    expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  })

  test('ao sair da página, para de ouvir o teclado', async () => {
    const { unmount } = await openControls()
    explore()
    const press = () => {
      const event = new KeyboardEvent('keydown', { code: 'KeyW', cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(press()).toBe(true)
    unmount()
    expect(press()).toBe(false)
  })
})

describe('tela cheia', () => {
  const requests = () => requestFullscreen.mock.calls.length
  const lock = vi.fn(() => Promise.resolve())
  beforeEach(() => {
    lock.mockClear()
    Object.defineProperty(navigator, 'keyboard', { configurable: true, value: { lock } })
    vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  })
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'keyboard')
  })

  test('começa em Entrar na vila e pede que o Esc fique com a página', async () => {
    await openCharacterSelect()
    expect(fullscreen.element).toBe(document.documentElement)
    expect(lock).toHaveBeenCalledWith(['Escape'])
    expect(requestFullscreen).toHaveBeenCalledWith(expect.objectContaining({ keyboardLock: 'browser' }))
  })

  test('Esc, conversas e a volta à entrada não saem dela, e F11 sai sem pausar', async () => {
    await openControls()
    expect(screen.getByText(/aperte F11/)).toBeTruthy()
    explore()
    expect(fireEvent.keyDown(window, { code: 'Escape', cancelable: true })).toBe(false)
    expect(controls()).not.toBeNull()
    expect(fullscreen.element).not.toBeNull()
    explore()
    fireEvent.keyDown(window, { code: 'F11' })
    expect(fullscreen.element).toBeNull()
    expect(scene.mode).toBe('exploring')
  })

  test('quem saiu não é levado de volta ao retomar, só ao entrar na vila de novo', async () => {
    await openControls()
    act(() => setFullscreen(null))
    expect(screen.queryByText(/aperte F11/)).toBeNull()
    explore()
    expect(requests()).toBe(1)
    pause()
    fireEvent.click(screen.getByRole('button', { name: 'Voltar à entrada' }))
    fireEvent.click(enterButton())
    expect(requests()).toBe(2)
  })

  test('se um link aberto em outra aba encerrou a tela cheia, Explorar volta para ela', async () => {
    await openControls()
    vi.spyOn(document, 'hasFocus').mockReturnValue(false)
    act(() => setFullscreen(null))
    explore()
    expect(fullscreen.element).not.toBeNull()
  })

  test('não pede de novo se o visitante já tinha usado F11, e uma recusa não impede de entrar', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const { unmount } = await openCharacterSelect()
    expect(requests()).toBe(0)
    unmount()

    vi.stubGlobal('matchMedia', (query: string) => ({ matches: !query.includes('display-mode') }))
    requestFullscreen.mockRejectedValue(new Error('recusado'))
    await openControls()
    expect(controls()).not.toBeNull()
  })
})

describe('visita à clínica', () => {
  const press = (code: string) => fireEvent.keyDown(window, { code })
  const dialogue = () => screen.queryByRole('dialog', { name: 'Conversa: Enfermeira' })
  const book = () => screen.queryByRole('dialog', { name: 'O livro do ClinicAgent' })
  const says = (text: string | undefined) => within(dialogue() ?? document.body).queryAllByText(text ?? '').length > 0
  const choose = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const chapter = () => screen.getByRole('heading', { level: 3 }).textContent
  const expectExploring = () => {
    expect([dialogue(), book(), controls()]).toEqual([null, null, null])
    expect(scene.mode).toBe('exploring')
  }

  async function meetNurse() {
    await openControls()
    explore()
    act(() => scene.setNearby?.('nurse'))
  }
  function finishTour() {
    for (const { text } of tourLines) {
      expect(says(text), text).toBe(true)
      expect(book()).toBeNull()
      press('KeyE')
    }
  }
  function receiveBook() {
    press('KeyE')
    finishTour()
    choose('Por enquanto é só')
    for (const { text } of farewellLines) {
      expect(says(text), text).toBe(true)
      expect(book()).toBeNull()
      press('KeyE')
    }
  }

  test('E só inicia a conversa perto da enfermeira, e a conversa solta os controles', async () => {
    await openControls()
    explore()
    press('KeyE')
    expect(dialogue()).toBeNull()

    act(() => scene.setNearby?.('nurse'))
    expect(screen.getByText('Conversar com a enfermeira')).toBeTruthy()
    press('KeyE')
    expect(says(tourLines[0]?.text)).toBe(true)
    expect(screen.queryByText('Conversar com a enfermeira')).toBeNull()
    expect(controls()).toBeNull()
    expect(scene.mode).toBe('talking')
  })

  test('da primeira fala ao livro e de volta à vila, sem nunca mostrar os dois juntos', async () => {
    await meetNurse()
    receiveBook()
    expect(dialogue()).toBeNull()
    expect(book()).not.toBeNull()
    expect(scene.mode).toBe('paused')
    expect(chapter()).toBe(chapters[0]?.title)

    press('Escape')
    expectExploring()
  })

  test('responde uma pergunta opcional e uma final, e volta para a seleção', async () => {
    await meetNurse()
    press('KeyE')
    const line = tourLines.findIndex(({ aside }) => aside)
    for (let i = 0; i < line; i++) press('KeyE')
    choose(tourLines[line]?.aside?.question ?? '')
    for (const text of tourLines[line]?.aside?.answer ?? []) {
      expect(says(text)).toBe(true)
      press('KeyE')
    }
    for (let i = line + 1; i < tourLines.length; i++) press('KeyE')

    const [first] = questions
    choose(first?.question ?? '')
    for (const text of first?.answer ?? []) {
      expect(says(text)).toBe(true)
      press('KeyE')
    }
    expect(screen.getByRole('button', { name: new RegExp(`${first?.question.replace('?', '\\?')}.*já vista`) })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Por enquanto é só' })).toBeTruthy()
  })

  test('Esc no meio da conversa devolve os controles, e dá para continuar depois', async () => {
    await meetNurse()
    press('KeyE')
    press('KeyE')
    press('Escape')
    expectExploring()

    press('KeyE')
    choose('Continuar a visita')
    expect(says(tourLines[1]?.text)).toBe(true)
  })

  test('o livro reabre com L em qualquer lugar ou pela enfermeira, no capítulo em que ficou', async () => {
    await meetNurse()
    press('KeyL')
    expect(book()).toBeNull()
    receiveBook()
    press('ArrowRight')
    press('Escape')

    act(() => scene.setNearby?.(null))
    press('KeyL')
    expect(chapter()).toBe(chapters[1]?.title)
    choose(/Fechar livro/)
    expectExploring()

    act(() => scene.setNearby?.('nurse'))
    press('KeyE')
    choose('Abrir o livro')
    expect(dialogue()).toBeNull()
    expect(chapter()).toBe(chapters[1]?.title)
  })

  test('se a GPU perder a cena durante a conversa, volta para a entrada', async () => {
    await meetNurse()
    press('KeyE')
    act(() => scene.setVisible?.(false))
    expect(dialogue()).toBeNull()
    expect(enterButton()).toBeTruthy()
  })
})

describe('visita ao banco', () => {
  const press = (code: string) => fireEvent.keyDown(window, { code })
  const dialogue = () => screen.queryByRole('dialog', { name: 'Conversa: Banqueiro' })
  const book = (project: string) => screen.queryByRole('dialog', { name: `O livro do ${project}` })
  const says = (text: string | undefined) => within(dialogue() ?? document.body).queryAllByText(text ?? '').length > 0
  const choose = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const chapter = () => screen.getByRole('heading', { level: 3 }).textContent
  const approach = (id: Parameters<NonNullable<FakeScene['setNearby']>>[0]) => act(() => scene.setNearby?.(id))
  const expectExploring = () => {
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(scene.mode).toBe('exploring')
  }

  async function meetBanker() {
    await openControls()
    explore()
    approach('banker')
  }
  /** Conversa inteira só com E, sem responder a nenhuma pergunta. */
  function receiveBook(lines: number, farewell: number) {
    press('KeyE')
    for (let i = 0; i < lines; i++) press('KeyE')
    choose('Por enquanto é só')
    for (let i = 0; i < farewell; i++) press('KeyE')
  }
  const receivePfmBook = () => receiveBook(pfmTour.tourLines.length, pfmTour.farewellLines.length)

  test('E inicia a conversa com o banqueiro, com o aviso próprio dele', async () => {
    await meetBanker()
    expect(screen.getByText('Conversar com o banqueiro')).toBeTruthy()
    press('KeyE')
    expect(says(pfmTour.tourLines[0]?.text)).toBe(true)
    expect(scene.mode).toBe('talking')
  })

  test('todas as falas avançam sem responder às perguntas, até o livro', async () => {
    await meetBanker()
    press('KeyE')
    for (const { text } of pfmTour.tourLines) {
      expect(says(text), text).toBe(true)
      press('KeyE')
    }
    expect(says(pfmQuestions.questionsIntro.first)).toBe(true)
    choose('Por enquanto é só')
    for (const { text } of pfmTour.farewellLines) {
      expect(says(text), text).toBe(true)
      press('KeyE')
    }
    expect(dialogue()).toBeNull()
    expect(book('PFM')).not.toBeNull()
    expect(scene.mode).toBe('paused')
  })

  test('responder a uma pergunta leva à resposta e devolve à fala seguinte', async () => {
    await meetBanker()
    press('KeyE')
    const line = pfmTour.tourLines.findIndex(({ aside }) => aside)
    for (let i = 0; i < line; i++) press('KeyE')
    choose(pfmTour.tourLines[line]?.aside?.question ?? '')
    for (const text of pfmTour.tourLines[line]?.aside?.answer ?? []) {
      expect(says(text)).toBe(true)
      press('KeyE')
    }
    expect(says(pfmTour.tourLines[line + 1]?.text)).toBe(true)
  })

  test('o livro percorre os nove capítulos, fecha com Esc e reabre com L onde parou', async () => {
    await meetBanker()
    receivePfmBook()
    for (const { title } of pfmBook.chapters) {
      expect(chapter()).toBe(title)
      press('ArrowRight')
    }
    expect(screen.getByRole('link', { name: /Ver o repositório/ }).getAttribute('href')).toBe('https://github.com/lucas1vs/PFM')
    press('Escape')
    expectExploring()

    approach(null)
    expect(screen.getByText('Abrir o livro')).toBeTruthy()
    press('KeyL')
    expect(chapter()).toBe(pfmBook.chapters.at(-1)?.title)
  })

  test('durante a conversa e a leitura, chegar perto de outro guia não muda nada', async () => {
    await meetBanker()
    press('KeyE')
    approach('nurse')
    press('KeyE')
    expect(says(pfmTour.tourLines[1]?.text)).toBe(true)
    press('Escape')
    approach('banker')
    press('KeyE')
    choose('Começar de novo')
    for (let i = 0; i < pfmTour.tourLines.length; i++) press('KeyE')
    choose('Por enquanto é só')
    for (let i = 0; i < pfmTour.farewellLines.length; i++) press('KeyE')
    approach('nurse')
    press('KeyE')
    press('KeyL')
    expect(book('PFM')).not.toBeNull()
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
  })

  test('com os dois livros, o aviso diz qual L abre, e a visita da enfermeira começa do zero', async () => {
    await meetBanker()
    receivePfmBook()
    press('Escape')
    approach('nurse')
    receiveBook(tourLines.length, farewellLines.length)
    expect(book('ClinicAgent')).not.toBeNull()
    press('Escape')

    approach('banker')
    expect(screen.getByText('Abrir o livro do PFM')).toBeTruthy()
    press('KeyL')
    expect(book('PFM')).not.toBeNull()
    press('Escape')
    approach('nurse')
    press('KeyL')
    expect(book('ClinicAgent')).not.toBeNull()
  })

  test('quem só trabalha na obra não oferece conversa', async () => {
    await openControls()
    explore()
    approach('mason')
    press('KeyE')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('conversa com o mestre de obras', () => {
  const press = (code: string) => fireEvent.keyDown(window, { code })
  const dialogue = () => screen.queryByRole('dialog', { name: 'Conversa: Mestre de obras' })
  const says = (text: string | undefined) => within(dialogue() ?? document.body).queryAllByText(text ?? '').length > 0
  const expectExploring = () => {
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(scene.mode).toBe('exploring')
  }
  async function meetForeman() {
    await openControls()
    explore()
    act(() => scene.setNearby?.('foreman'))
  }

  test('E inicia a conversa, que passa pelas quatro falas e volta à vila sem perguntas nem livro', async () => {
    await meetForeman()
    expect(screen.getByText('Conversar com o mestre de obras')).toBeTruthy()
    press('KeyE')
    expect(scene.mode).toBe('talking')
    expect(foremanLines).toHaveLength(4)
    for (const { text } of foremanLines) {
      expect(says(text), text).toBe(true)
      expect(dialogue()?.querySelectorAll('[data-option]')).toHaveLength(1)
      press('KeyE')
    }
    expectExploring()
    expect(screen.queryByText(/Abrir o livro/)).toBeNull()
    press('KeyL')
    expectExploring()
  })

  test('Esc encerra no meio, e a conversa seguinte começa da primeira fala', async () => {
    await meetForeman()
    press('KeyE')
    press('KeyE')
    expect(says(foremanLines[1]?.text)).toBe(true)
    press('Escape')
    expectExploring()
    press('KeyE')
    expect(says(foremanLines[0]?.text)).toBe(true)
  })
})

describe('exploração por toque', () => {
  const STILL = { forward: 0, right: 0 }
  const stick = () => screen.getByTestId('analogico')
  const view = () => screen.getByTestId('area-da-camera')
  const touchUI = () => screen.queryByTestId('analogico')
  const button = (name: string | RegExp) => screen.getByRole('button', { name })
  const finger = (id: number, clientX = 0, clientY = 0) => ({ pointerId: id, pointerType: 'touch', clientX, clientY })
  const tilt = (id: number, x: number, y: number) => {
    fireEvent.pointerDown(stick(), finger(id))
    fireEvent.pointerMove(stick(), finger(id, x, y))
  }
  /** Um toque completo, como no aparelho: `pointerdown`, `touchend` e, se ninguém impedir, `click`. */
  const tap = (element: HTMLElement) => {
    fireEvent.pointerDown(element, finger(90))
    fireEvent.pointerUp(element, finger(90))
    if (fireEvent.touchEnd(element, { changedTouches: [{ target: element, clientX: 0, clientY: 0 }] })) fireEvent.click(element)
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'maxTouchPoints')
  })
  const setTouchPoints = (count: number) =>
    Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: count })

  /** Celular: sem mouse. */
  async function exploreOnPhone() {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    setTouchPoints(5)
    await openControls()
    tap(button('Explorar'))
  }

  test('sem mouse, entra na vila e explora sem abrir a tela cheia', async () => {
    await exploreOnPhone()
    expect(fullscreen.element).toBeNull()
    expect(scene.mode).toBe('exploring')
    expect(touchUI()).not.toBeNull()
    expect(controls()).toBeNull()
    expect(scene.visitor?.look.nickname).toBe('Lucas')
  })

  test('sem mouse e sem toque, a entrada continua indisponível', async () => {
    vi.stubGlobal('WebGL2RenderingContext', class {})
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    await renderEntrance()
    expect(enterButton().getAttribute('aria-disabled')).toBe('true')
  })

  test('o analógico move enquanto o dedo está nele e para na hora em que ele sai', async () => {
    await exploreOnPhone()
    tilt(1, 0, -200)
    expect(scene.input?.intent.forward).toBeCloseTo(1)
    fireEvent.pointerMove(stick(), finger(1, 200, -200))
    expect(Math.hypot(scene.input?.intent.forward ?? 0, scene.input?.intent.right ?? 0)).toBeCloseTo(1)
    // Outro dedo não assume nem solta o analógico.
    fireEvent.pointerMove(stick(), finger(2, -200, 0))
    fireEvent.pointerUp(stick(), finger(2))
    expect(scene.input?.intent.right).toBeGreaterThan(0)

    fireEvent.pointerUp(stick(), finger(1))
    expect(scene.input?.intent).toEqual(STILL)
    fireEvent.pointerMove(stick(), finger(1, 200, 0))
    expect(scene.input?.intent).toEqual(STILL)
  })

  test.each(['pointerCancel', 'lostPointerCapture'] as const)('%s também solta o analógico', async (event) => {
    await exploreOnPhone()
    tilt(1, 200, 0)
    expect(scene.input?.intent.right).toBeCloseTo(1)
    fireEvent[event](stick(), finger(1))
    expect(scene.input?.intent).toEqual(STILL)
  })

  test('perder o foco ou trocar de aba pausa e solta tudo', async () => {
    await exploreOnPhone()
    tilt(1, 200, 0)
    fireEvent.blur(window)
    expect([scene.mode, scene.input?.intent]).toEqual(['paused', STILL])

    tap(button('Explorar'))
    expect(scene.input?.intent).toEqual(STILL)
    tilt(1, 200, 0)
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    fireEvent(document, new Event('visibilitychange'))
    hidden.mockRestore()
    expect([scene.mode, scene.input?.intent]).toEqual(['paused', STILL])
  })

  test('andar e girar a câmera funcionam ao mesmo tempo', async () => {
    await exploreOnPhone()
    tilt(1, 0, -200)
    fireEvent.pointerDown(view(), finger(2, 300, 300))
    fireEvent.pointerMove(view(), finger(2, 340, 280))
    const look = scene.input?.takeLook()
    expect(look?.x).toBeGreaterThan(0)
    expect(look?.y).toBeLessThan(0)
    expect(scene.input?.intent.forward).toBeCloseTo(1)

    fireEvent.pointerUp(view(), finger(2))
    fireEvent.pointerMove(view(), finger(2, 400, 280))
    expect(scene.input?.takeLook().x).toBe(0)
  })

  test('dois dedos sobre a vila aproximam a câmera', async () => {
    await exploreOnPhone()
    fireEvent.pointerDown(view(), finger(1, 100, 100))
    fireEvent.pointerDown(view(), finger(2, 200, 100))
    fireEvent.pointerMove(view(), finger(2, 300, 100))
    expect(scene.input?.takeLook().scroll).toBeLessThan(0)
  })

  test('Conversar só aparece perto do guia, e a visita vai até o livro e volta sem teclado', async () => {
    await exploreOnPhone()
    expect(screen.queryByRole('button', { name: /Conversar/ })).toBeNull()
    act(() => scene.setNearby?.('nurse'))
    tilt(1, 0, -200)
    tap(button('Conversar com a enfermeira'))
    expect(screen.getByRole('dialog', { name: 'Conversa: Enfermeira' })).toBeTruthy()
    expect([scene.mode, scene.input?.intent, touchUI()]).toEqual(['talking', STILL, null])

    const advance = () => {
      // O primeiro toque completa a fala e o segundo avança.
      const line = screen.getByRole('dialog').textContent
      const next = () => screen.getByRole('dialog').querySelector<HTMLElement>('[data-ready]')
      tap(next() ?? document.body)
      if (screen.queryByRole('dialog', { name: /Conversa/ })?.textContent === line && next()) tap(next() ?? document.body)
    }
    for (let i = 0; i < tourLines.length; i++) advance()
    tap(button('Por enquanto é só'))
    for (let i = 0; i < farewellLines.length; i++) advance()
    expect(screen.getByRole('dialog', { name: 'O livro do ClinicAgent' })).toBeTruthy()
    tap(button('Próximo'))
    tap(button(/Fechar livro/))
    expect([scene.mode, screen.queryByRole('dialog')]).toEqual(['exploring', null])

    act(() => scene.setNearby?.(null))
    expect(screen.queryByRole('button', { name: /Conversar/ })).toBeNull()
    tap(button('Abrir livro do ClinicAgent'))
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(chapters[1]?.title)
    expect(scene.mode).toBe('paused')
  })

  test('o mestre de obras também conversa por toque', async () => {
    await exploreOnPhone()
    act(() => scene.setNearby?.('foreman'))
    tap(button('Conversar com o mestre de obras'))
    expect(screen.getByRole('dialog', { name: 'Conversa: Mestre de obras' })).toBeTruthy()
    tap(button(/Sair/))
    expect([scene.mode, screen.queryByRole('dialog')]).toEqual(['exploring', null])
  })

  test('o botão responde mesmo se o dedo do analógico sair junto, e ignora quem escorrega para fora dele', async () => {
    await exploreOnPhone()
    const target = button('Pausar')
    fireEvent.touchEnd(target, { changedTouches: [{ target, clientX: 80, clientY: 80 }] })
    expect(scene.mode).toBe('exploring')
    const other = { target: stick(), clientX: 80, clientY: 80 }
    fireEvent.touchEnd(target, { changedTouches: [other, { target, clientX: 0, clientY: 0 }] })
    expect(scene.mode).toBe('paused')
  })

  test('Pausar mostra a placa com instruções de toque, e dá para retomar ou voltar à entrada', async () => {
    await exploreOnPhone()
    tap(button('Pausar'))
    expect(scene.mode).toBe('paused')
    expect(within(controls() ?? document.body).getByText('Analógico')).toBeTruthy()
    expect(within(controls() ?? document.body).queryByText('Rolagem')).toBeNull()
    tap(button('Explorar'))
    expect(scene.mode).toBe('exploring')
    tap(button('Pausar'))
    tap(button('Voltar à entrada'))
    expect(scene.mode).toBe('presenting')
  })

  test('tocar fora da vila pausa, e Esc de um teclado ligado ao aparelho também', async () => {
    await exploreOnPhone()
    fireEvent.pointerDown(document.body, finger(3))
    expect(scene.mode).toBe('paused')
    tap(button('Explorar'))
    fireEvent.keyDown(window, { code: 'Escape' })
    expect(scene.mode).toBe('paused')
  })

  describe('em aparelhos com mouse e toque', () => {
    const mouse = { pointerId: 50, pointerType: 'mouse' }
    const desktopView = () => screen.getByTestId('area-do-mouse')
    beforeEach(() => setTouchPoints(10))
    /** Um clique completo do mouse. O botão precisa ser o mesmo, no mesmo lugar, do início ao fim do gesto. */
    const click = (element: HTMLElement) => {
      const before = document.body.innerHTML
      fireEvent.pointerDown(element, mouse)
      expect(document.body.innerHTML).toBe(before)
      fireEvent.pointerUp(element, mouse)
      expect(element.isConnected).toBe(true)
      fireEvent.click(element)
    }
    async function exploreByTouch() {
      await openControls()
      tap(button('Explorar'))
      expect(touchUI()).not.toBeNull()
    }
    function finishVisit(lines: number, farewell: number) {
      for (let i = 0; i < lines; i++) fireEvent.keyDown(window, { code: 'KeyE' })
      tap(button('Por enquanto é só'))
      for (let i = 0; i < farewell; i++) fireEvent.keyDown(window, { code: 'KeyE' })
      tap(button(/Fechar livro/))
      expect([scene.mode, touchUI() !== null]).toEqual(['exploring', true])
    }

    describe.each([
      ['o clique do mouse', click],
      ['o toque', tap],
    ])('%s nos botões da tela', (_, press) => {
      test('em Pausar, pausa e solta o analógico', async () => {
        await exploreByTouch()
        tilt(1, 200, 0)
        press(button('Pausar'))
        expect([scene.mode, scene.input?.intent]).toEqual(['paused', STILL])
        expect(controls()).not.toBeNull()
      })

      test('em Conversar, inicia a visita de quem está perto', async () => {
        await exploreByTouch()
        act(() => scene.setNearby?.('banker'))
        press(button('Conversar com o banqueiro'))
        expect(screen.getByRole('dialog', { name: 'Conversa: Banqueiro' })).toBeTruthy()
        expect(scene.mode).toBe('talking')
      })

      test('em Abrir livro, abre o livro indicado no botão', async () => {
        await exploreByTouch()
        act(() => scene.setNearby?.('nurse'))
        tap(button('Conversar com a enfermeira'))
        finishVisit(tourLines.length, farewellLines.length)
        act(() => scene.setNearby?.('banker'))
        tap(button('Conversar com o banqueiro'))
        finishVisit(pfmTour.tourLines.length, pfmTour.farewellLines.length)

        act(() => scene.setNearby?.('nurse'))
        press(button('Abrir livro do ClinicAgent'))
        expect(screen.getByRole('dialog', { name: 'O livro do ClinicAgent' })).toBeTruthy()
        tap(button(/Fechar livro/))
        act(() => scene.setNearby?.('banker'))
        press(button('Abrir livro do PFM'))
        expect(screen.getByRole('dialog', { name: 'O livro do PFM' })).toBeTruthy()
      })
    })

    test('na placa de pausa, a troca de ponteiro não muda a tela no meio do clique e Explorar segue quem clicou', async () => {
      await exploreByTouch()
      tap(button('Pausar'))
      click(button('Explorar'))
      expect([scene.mode, touchUI()]).toEqual(['exploring', null])

      pause()
      expect(screen.getByText('Rolagem')).toBeTruthy()
      tap(button('Explorar'))
      expect(scene.mode).toBe('exploring')
      expect(touchUI()).not.toBeNull()

      click(button('Pausar'))
      expect(screen.getByText('Rolagem')).toBeTruthy()
    })

    test('trocar de controle na vila solta o analógico e as teclas', async () => {
      await exploreByTouch()
      tilt(1, 200, 0)
      fireEvent.pointerDown(view(), mouse)
      expect([scene.mode, scene.input?.intent, touchUI()]).toEqual(['exploring', STILL, null])

      fireEvent.keyDown(window, { code: 'KeyW' })
      expect(scene.input?.intent.forward).toBe(1)
      fireEvent.pointerDown(desktopView(), finger(1))
      expect([scene.mode, scene.input?.intent]).toEqual(['exploring', STILL])
      expect(touchUI()).not.toBeNull()
    })

    test('com o clique, não há controles de toque na tela', async () => {
      await openControls()
      fireEvent.pointerDown(button('Explorar'), mouse)
      explore()
      expect([scene.mode, touchUI()]).toEqual(['exploring', null])
      // Tocar em um botão aciona o botão, sem trocar a tela no meio do gesto.
      act(() => scene.setNearby?.('nurse'))
      tap(button(/Conversar com a enfermeira/))
      expect(scene.mode).toBe('talking')
    })

    test('o toque explora, e as teclas E e L continuam valendo', async () => {
      await openControls()
      tap(button('Explorar'))
      expect(touchUI()).not.toBeNull()
      act(() => scene.setNearby?.('nurse'))
      fireEvent.keyDown(window, { code: 'KeyE' })
      expect(scene.mode).toBe('talking')
    })

    test('troca de controle no meio da exploração, nos dois sentidos, sem pausar', async () => {
      await openControls()
      explore()
      fireEvent.pointerDown(desktopView(), finger(1))
      expect(scene.mode).toBe('exploring')
      expect(touchUI()).not.toBeNull()

      fireEvent.pointerDown(view(), mouse)
      expect([scene.mode, touchUI()]).toEqual(['exploring', null])
    })
  })
})
