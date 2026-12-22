import { profile } from '../../content/profile.ts'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './QuickAccessNav.module.css'

export function QuickAccessNav() {
  return (
    <nav className={styles.nav} aria-label="Acesso rápido">
      <ul>
        <li>
          <a href="#projetos">Projetos</a>
        </li>
        <li>
          <a href="#sobre">Sobre</a>
        </li>
        <li>
          <ExternalLink href={profile.github}>GitHub</ExternalLink>
        </li>
        <li>
          <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        </li>
        <li>
          <a href="#contato">Contato</a>
        </li>
      </ul>
    </nav>
  )
}
