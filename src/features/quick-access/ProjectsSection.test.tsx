import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ProjectsSection } from './ProjectsSection.tsx'

const card = (name: string) => {
  const article = screen.getByRole('heading', { level: 3, name }).closest('article')
  if (!article) throw new Error(`Projeto ${name} não encontrado.`)
  return within(article)
}

test('ClinicAgent mostra o estágio real e o repositório', () => {
  render(<ProjectsSection />)

  expect(card('ClinicAgent').getByText('Em desenvolvimento')).toBeTruthy()
  expect(card('ClinicAgent').getByText('Próximas etapas')).toBeTruthy()
  expect(card('ClinicAgent').getByRole('link').getAttribute('href')).toBe('https://github.com/lucas1vs/ClinicAgent')
})

test('PFM aparece como concluído, com recursos, decisões e repositório, sem etapas pendentes', () => {
  render(<ProjectsSection />)

  expect(card('PFM').getByText('Concluído')).toBeTruthy()
  expect(card('PFM').getByText('Principais recursos')).toBeTruthy()
  expect(card('PFM').getByText('Decisões técnicas')).toBeTruthy()
  expect(card('PFM').queryByText('Próximas etapas')).toBeNull()
  expect(card('PFM').getByRole('link').getAttribute('href')).toBe('https://github.com/lucas1vs/PFM')
})

test('Fitness aparece só como ideia futura, sem funcionalidades nem links', () => {
  render(<ProjectsSection />)

  expect(card('Fitness').getByText('Ideia futura')).toBeTruthy()
  expect(card('Fitness').queryByText('Já implementado')).toBeNull()
  expect(card('Fitness').queryByRole('link')).toBeNull()
})
