import { projectLessons } from '../../content/journey.ts'
import { profile } from '../../content/profile.ts'
import { PROJECT_STATUS, projects } from '../../content/projects.ts'
import styles from './JourneySection.module.css'

/** Formação e projetos como paradas da estrada da vila. */
export function JourneySection() {
  const { course, school, status, text } = profile.education
  return (
    <section id="trajetoria" className={styles.section} aria-labelledby="trajetoria-titulo">
      <h2 id="trajetoria-titulo">Trajetória</h2>
      <ul className={styles.road}>
        <li className={styles.stop}>
          <h3>
            {course}, {school}
          </h3>
          <p className={styles.status}>{status}</p>
          <p>{text}</p>
        </li>
        {projects.map(({ id, name, kind }) => (
          <li key={id} className={styles.stop} data-project={id}>
            <h3>{name}</h3>
            <p className={styles.status}>{PROJECT_STATUS[kind]}</p>
            <p>{projectLessons[id]}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
