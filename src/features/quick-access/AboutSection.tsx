import { profile } from '../../content/profile.ts'
import styles from './AboutSection.module.css'

export function AboutSection() {
  return (
    <section id="sobre" className={styles.section} aria-labelledby="sobre-titulo">
      <h2 id="sobre-titulo">Sobre</h2>
      <div className={styles.text}>
        {profile.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}
