import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ProjectsSection } from './ProjectsSection.tsx'

const card = (name: string) => {
  const article = screen.getByRole('heading', { level: 3, name }).closest('article')
  if (!article) throw new Error(`Projeto ${name} não encontrado.`)
  return within(article)
}

test.each(['ClinicAgent', 'PFM'])('%s aparece como concluído, com recursos, decisões e repositório, sem etapas pendentes', (name) => {
  render(<ProjectsSection />)

  expect(card(name).getByText('Concluído')).toBeTruthy()
  expect(card(name).getByText('Principais recursos')).toBeTruthy()
  expect(card(name).getByText('Decisões técnicas')).toBeTruthy()
  expect(card(name).queryByText('Em desenvolvimento')).toBeNull()
  expect(card(name).queryByText('Próximas etapas')).toBeNull()
  expect(card(name).getByRole('link').getAttribute('href')).toBe(`https://github.com/lucas1vs/${name}`)
})

test('Fitness aparece em construção, ligado à obra da vila, sem funcionalidades nem links', () => {
  render(<ProjectsSection />)

  expect(card('Fitness').getByText('Em construção')).toBeTruthy()
  expect(card('Fitness').getByText(/obra que aparece na vila.*será apresentada quando estiver pronta/)).toBeTruthy()
  expect(card('Fitness').getByText('Na vila: academia em obras')).toBeTruthy()
  for (const claim of ['Concluído', 'Principais recursos', 'Já implementado', 'Decisões técnicas'])
    expect(card('Fitness').queryByText(claim)).toBeNull()
  expect(card('Fitness').queryByRole('link')).toBeNull()
})
