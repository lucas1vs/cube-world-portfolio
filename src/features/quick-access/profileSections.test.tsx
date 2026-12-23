import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { profile } from '../../content/profile.ts'
import { projects } from '../../content/projects.ts'
import { skillGroups } from '../../content/skills.ts'
import { ContactSection } from './ContactSection.tsx'
import { JourneySection } from './JourneySection.tsx'
import { SkillsSection } from './SkillsSection.tsx'

const stop = (name: RegExp | string) => {
  const item = screen.getByRole('heading', { level: 3, name }).closest('li')
  if (!item) throw new Error(`Parada ${name} não encontrada.`)
  return within(item)
}

test('a trajetória mostra a formação concluída e cada projeto com a situação do catálogo', () => {
  render(<JourneySection />)

  expect(stop(/Análise e Desenvolvimento de Sistemas, UDF/).getByText('Formação concluída')).toBeTruthy()
  expect(stop('ClinicAgent').getByText('Concluído')).toBeTruthy()
  expect(stop('PFM').getByText('Concluído')).toBeTruthy()
  expect(stop('Fitness').getByText('Em construção')).toBeTruthy()
  expect(screen.getAllByRole('listitem')).toHaveLength(projects.length + 1)
})

test('as competências aparecem em grupos, com a prática que as sustenta e sem notas ou porcentagens', () => {
  const { container } = render(<SkillsSection />)

  for (const { title, skills, practice } of skillGroups) {
    expect(screen.getByRole('heading', { level: 3, name: title })).toBeTruthy()
    for (const skill of skills) expect(screen.getByText(skill)).toBeTruthy()
    expect(screen.getByText(practice)).toBeTruthy()
  }
  expect(container.textContent).not.toMatch(/\d+\s*%|avançado|intermediário|básico/i)
  expect(container.querySelector('progress, meter')).toBeNull()
})

test('o contato tem só e-mail, GitHub e LinkedIn, e os perfis abrem em nova aba sem expor a página de origem', () => {
  render(<ContactSection />)

  const [email, ...links] = screen.getAllByRole('link')
  expect(email?.getAttribute('href')).toBe(`mailto:${profile.email}`)
  expect(email?.textContent).toBe(profile.email)
  expect(email?.hasAttribute('target')).toBe(false)
  expect(links.map((link) => link.getAttribute('href'))).toEqual([profile.github, profile.linkedin])
  for (const link of links) {
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  }
})
