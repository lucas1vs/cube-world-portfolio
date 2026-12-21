import { profile } from '../../content/profile.ts'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './ContactSection.module.css'

export function ContactSection() {
  return (
    <section id="contato" className={styles.section} aria-labelledby="contato-titulo">
      <h2 id="contato-titulo">Contato</h2>
      <p>Para conversar sobre oportunidades ou projetos, me chame no LinkedIn.</p>
      <div className={styles.links}>
        <ExternalLink href={profile.linkedin} className={styles.primary}>
          Falar no LinkedIn
        </ExternalLink>
        <ExternalLink href={profile.github} className={styles.secondary}>
          Ver perfil no GitHub
        </ExternalLink>
      </div>
    </section>
  )
}
