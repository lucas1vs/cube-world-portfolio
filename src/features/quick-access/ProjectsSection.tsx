import { projects, type ActiveProject, type Project } from '../../content/projects.ts'
import { ExternalLink } from '../../shared/ExternalLink.tsx'
import styles from './ProjectsSection.module.css'

export function ProjectsSection() {
  return (
    <section id="projetos" className={styles.section} aria-labelledby="projetos-titulo">
      <h2 id="projetos-titulo">Projetos</h2>
      <div className={styles.list}>
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const isActive = project.kind === 'active'
  return (
    <article className={styles.card} data-project={project.id}>
      <header>
        <h3>{project.name}</h3>
        <p className={styles.status}>{isActive ? 'Em desenvolvimento' : 'Ideia futura'}</p>
      </header>
      <p>{project.description}</p>
      {isActive && <ProjectDetails project={project} />}
      <p className={styles.building}>Na vila: {project.building.toLowerCase()}</p>
    </article>
  )
}

function ProjectDetails({ project }: { project: ActiveProject }) {
  return (
    <>
      <h4>Já implementado</h4>
      <ul>
        {project.done.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h4>Próximas etapas</h4>
      <ul>
        {project.next.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className={styles.stack}>{project.stack.join(', ')}</p>
      <ExternalLink href={project.repository} className={styles.repository}>
        Ver {project.name} no GitHub
      </ExternalLink>
    </>
  )
}
