import { render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { profile } from '../content/profile.ts'
import { App } from './App.tsx'

test('apresenta o portfólio na entrada da vila', () => {
  render(<App />)

  expect(screen.getByRole('heading', { level: 1, name: 'Lucas World Portfolio' })).toBeTruthy()
  expect(screen.getByRole('img', { name: /entrada da vila/ })).toBeTruthy()
})

test('sem suporte a 3D e mouse, o botão de entrar fica indisponível e explica o motivo', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  render(<App />)
  vi.unstubAllGlobals()

  const enter = screen.getByRole('button', { name: 'Entrar na vila', description: /computador com teclado e mouse/ })
  expect(enter.getAttribute('aria-disabled')).toBe('true')
})

test('o acesso rápido leva a seções que existem e aos perfis externos', () => {
  const { container } = render(<App />)
  const nav = within(screen.getByRole('navigation', { name: 'Acesso rápido' }))
  const href = (name: RegExp) => nav.getByRole('link', { name }).getAttribute('href') ?? ''

  for (const name of [/^Projetos/, /^Sobre/, /^Contato/]) {
    expect(container.querySelector(href(name))).not.toBeNull()
  }
  expect(href(/^GitHub/)).toBe(profile.github)
  expect(href(/^LinkedIn/)).toBe(profile.linkedin)
})
