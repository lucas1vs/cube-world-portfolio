import { profile } from '../../content/profile.ts'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './ContactSection.module.css'

export function ContactSection() {
  return (
    <section id="contato" className={styles.section} aria-labelledby="contato-titulo">
      <h2 id="contato-titulo">Contato</h2>
      <p>O código dos projetos está no GitHub. Para conversar sobre oportunidades, me chame no LinkedIn.</p>
      <div className={styles.links}>
        <ExternalLink href={profile.github} className={styles.link}>
          Ver código no GitHub
        </ExternalLink>
        <ExternalLink href={profile.linkedin} className={styles.link}>
          Falar no LinkedIn
        </ExternalLink>
      </div>
    </section>
  )
}
