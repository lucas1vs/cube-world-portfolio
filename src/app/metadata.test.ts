import { expect, test } from 'vitest'
import html from '../../index.html?raw'
import { profile } from '../content/profile.ts'

const page = new DOMParser().parseFromString(html, 'text/html')
const attribute = (selector: string, name: string) => page.querySelector(selector)?.getAttribute(name) ?? ''
const SITE = 'https://lucas1vs.github.io/cube-world-portfolio/'

test('o título e as descrições dizem quem é o autor e o que ele faz', () => {
  expect(page.documentElement.lang).toBe('pt-BR')
  expect(page.title.toLowerCase()).toBe(`${profile.name} | ${profile.role}`.toLowerCase())
  expect(attribute('meta[property="og:title"]', 'content')).toBe(page.title)
  expect(attribute('meta[name="description"]', 'content')).toContain(`${profile.name}, ${profile.role}`)
})

test('os endereços públicos apontam para o mesmo site', () => {
  expect(attribute('link[rel="canonical"]', 'href')).toBe(SITE)
  expect(attribute('meta[property="og:url"]', 'content')).toBe(SITE)
  expect(attribute('meta[property="og:image"]', 'content')).toBe(`${SITE}og-image.jpg`)
})

test('os dados estruturados repetem o perfil, sem nada a mais sobre a pessoa', () => {
  const person = JSON.parse(page.querySelector('script[type="application/ld+json"]')?.textContent ?? '') as Record<string, unknown>
  expect(person).toMatchObject({
    '@type': 'Person',
    name: profile.name,
    url: SITE,
    alumniOf: { name: profile.education.school },
    sameAs: [profile.github, profile.linkedin],
  })
  for (const claim of ['worksFor', 'email', 'telephone', 'hasCredential', 'award']) expect(person).not.toHaveProperty(claim)
})
