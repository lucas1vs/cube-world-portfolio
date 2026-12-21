import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ProjectsSection } from './ProjectsSection.tsx'

const card = (name: string) => {
  const article = screen.getByRole('heading', { level: 3, name }).closest('article')
  if (!article) throw new Error(`Projeto ${name} não encontrado.`)
  return within(article)
}

test.each(['ClinicAgent', 'PFM'])('%s mostra o estágio real e o repositório', (name) => {
  render(<ProjectsSection />)

  expect(card(name).getByText('Em desenvolvimento')).toBeTruthy()
  expect(card(name).getByText('Próximas etapas')).toBeTruthy()
  expect(card(name).getByRole('link').getAttribute('href')).toBe(`https://github.com/lucas1vs/${name}`)
})

test('Fitness aparece só como ideia futura, sem funcionalidades nem links', () => {
  render(<ProjectsSection />)

  expect(card('Fitness').getByText('Ideia futura')).toBeTruthy()
  expect(card('Fitness').queryByText('Já implementado')).toBeNull()
  expect(card('Fitness').queryByRole('link')).toBeNull()
})
