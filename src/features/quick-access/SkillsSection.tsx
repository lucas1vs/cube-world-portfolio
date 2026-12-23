import { skillGroups } from '../../content/skills.ts'
import styles from './SkillsSection.module.css'

export function SkillsSection() {
  return (
    <section id="competencias" className={styles.section} aria-labelledby="competencias-titulo">
      <h2 id="competencias-titulo">Competências</h2>
      <div className={styles.groups}>
        {skillGroups.map(({ title, skills, practice }) => (
          <article key={title} className={styles.group}>
            <h3>{title}</h3>
            <ul>
              {skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
            <p>{practice}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
