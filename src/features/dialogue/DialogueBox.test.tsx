import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { DialogueBox, type DialogueLine } from './DialogueBox.tsx'

const text = 'Uma fala de teste, com algumas palavras.'
const line: DialogueLine = { id: 'a', text, choices: [], next: 'Continuar' }
const menu: DialogueLine = { id: 'b', text: 'Escolha.', choices: [{ label: 'Um', seen: true }, { label: 'Dois' }] }

const handlers = { onChoose: vi.fn(), onAdvance: vi.fn(), onClose: vi.fn() }
const box = (current: DialogueLine) => <DialogueBox speaker="Enfermeira" portrait="" line={current} {...handlers} />
const press = (code: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(window, { code, ...init })
const button = (name: RegExp) => screen.getByRole('button', { name })

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

test('escreve a fala aos poucos: o primeiro toque a completa e o seguinte avança', () => {
  render(box(line))
  const visible = screen.getByText((_, element) => element?.getAttribute('aria-hidden') === 'true' && element.tagName === 'P')
  const pending = () => visible.querySelector('span')?.textContent
  expect(pending()).toBe(text)
  act(() => {
    vi.advanceTimersByTime(100)
  })
  expect(pending()?.length).toBeLessThan(text.length)
  expect(pending()).not.toBe('')

  press('KeyE')
  expect(pending()).toBe('')
  expect(handlers.onAdvance).not.toHaveBeenCalled()
  press('KeyE')
  expect(handlers.onAdvance).toHaveBeenCalledOnce()
})

test('com movimento reduzido, a fala aparece inteira', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(box(line))
  press('KeyE')
  expect(handlers.onAdvance).toHaveBeenCalledOnce()
})

test('segurar a tecla não atravessa várias falas', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(box(line))
  press('KeyE', { repeat: true })
  expect(handlers.onAdvance).not.toHaveBeenCalled()
  expect(fireEvent.keyDown(button(/Continuar/), { key: 'Enter', repeat: true })).toBe(false)
})

test('em um menu, as setas mudam a opção e E confirma', () => {
  const { rerender } = render(box(line))
  expect(document.activeElement).toBe(button(/Continuar/))
  rerender(box(menu))
  expect(document.activeElement).toBe(button(/^Um/))
  expect(button(/^Um/).textContent).toContain('já vista')

  press('ArrowDown')
  expect(document.activeElement).toBe(button(/^Dois/))
  press('KeyE')
  expect(handlers.onChoose).toHaveBeenLastCalledWith(1)
  press('ArrowDown')
  expect(document.activeElement).toBe(button(/^Um/))
})

test('os links da fala abrem em outra aba, entram na navegação por setas e não encerram a conversa', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(box({ ...line, links: [{ label: 'GitHub', href: 'https://example.com/' }] }))
  const link = screen.getByRole('link', { name: /GitHub/ })
  expect(link.getAttribute('href')).toBe('https://example.com/')
  expect(link.getAttribute('target')).toBe('_blank')
  expect(document.activeElement).toBe(button(/Continuar/))

  const clicked = vi.fn((event: Event) => event.preventDefault())
  link.addEventListener('click', clicked)
  press('ArrowUp')
  expect(document.activeElement).toBe(link)
  press('KeyE')
  expect(clicked).toHaveBeenCalledOnce()
  expect(handlers.onAdvance).not.toHaveBeenCalled()
  expect(handlers.onClose).not.toHaveBeenCalled()
})

test('Esc e o botão de sair encerram a conversa', () => {
  render(box(line))
  press('Escape')
  fireEvent.click(button(/Sair/))
  expect(handlers.onClose).toHaveBeenCalledTimes(2)
})
