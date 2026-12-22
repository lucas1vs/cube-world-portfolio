import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { Book, type BookChapter } from './Book.tsx'

const chapters: BookChapter[] = [
  { title: 'Começo', lead: 'Ideia central.', paragraphs: ['Primeiro texto.'] },
  { title: 'Meio', paragraphs: ['Segundo texto.'] },
  { title: 'Fim', paragraphs: ['Terceiro texto.'], links: [{ label: 'Ver o código', href: 'https://example.com/' }] },
]

function renderBook() {
  const onClose = vi.fn()
  function Reader() {
    const [current, setCurrent] = useState(0)
    return <Book title="Livro" chapters={chapters} current={current} onTurnTo={setCurrent} onClose={onClose} />
  }
  render(<Reader />)
  return onClose
}
const chapter = () => screen.getByRole('heading', { level: 3 }).textContent
const button = (name: string) => screen.getByRole('button', { name })

test('navega pelos botões, sem passar do primeiro nem do último capítulo', () => {
  renderBook()
  expect(chapter()).toBe('Começo')
  expect(screen.getByText('Ideia central.')).toBeTruthy()
  fireEvent.click(button('Anterior'))
  expect(chapter()).toBe('Começo')
  fireEvent.click(button('Próximo'))
  expect(screen.queryByText('Ideia central.')).toBeNull()
  fireEvent.click(button('Próximo'))
  fireEvent.click(button('Próximo'))
  expect(chapter()).toBe('Fim')
  expect(button('Próximo').getAttribute('aria-disabled')).toBe('true')
  expect(screen.getByRole('link', { name: /Ver o código/ }).getAttribute('href')).toBe('https://example.com/')
  fireEvent.click(button('Anterior'))
  expect(chapter()).toBe('Meio')
})

test('o sumário leva direto a um capítulo e marca o atual', () => {
  renderBook()
  fireEvent.click(button('Fim'))
  expect(chapter()).toBe('Fim')
  expect(button('Fim').getAttribute('aria-current')).toBe('page')
  expect(button('Começo').getAttribute('aria-current')).toBeNull()
})

test('as setas viram a página e Esc fecha', () => {
  const onClose = renderBook()
  fireEvent.keyDown(window, { code: 'ArrowRight' })
  expect(chapter()).toBe('Meio')
  fireEvent.keyDown(window, { code: 'ArrowLeft' })
  expect(chapter()).toBe('Começo')
  fireEvent.keyDown(window, { code: 'Escape' })
  fireEvent.click(button('Fechar livro Esc'))
  expect(onClose).toHaveBeenCalledTimes(2)
})
