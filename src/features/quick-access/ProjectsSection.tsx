import { Fragment } from 'react'
import { projects, type Project } from '../../content/projects.ts'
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

const STATUS: Record<Project['kind'], string> = {
  active: 'Em desenvolvimento',
  finished: 'Concluído',
  construction: 'Em construção',
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={styles.card} data-project={project.id}>
      <header>
        <h3>{project.name}</h3>
        <p className={styles.status}>{STATUS[project.kind]}</p>
      </header>
      <p>{project.description}</p>
      {project.kind !== 'construction' && <ProjectDetails project={project} />}
      <p className={styles.building}>Na vila: {project.building.toLowerCase()}</p>
    </article>
  )
}

function ProjectDetails({ project }: { project: Exclude<Project, { kind: 'construction' }> }) {
  const lists =
    project.kind === 'active'
      ? [
          { title: 'Já implementado', items: project.done },
          { title: 'Próximas etapas', items: project.next },
        ]
      : [
          { title: 'Principais recursos', items: project.features },
          { title: 'Decisões técnicas', items: project.decisions },
        ]
  return (
    <>
      {lists.map(({ title, items }) => (
        <Fragment key={title}>
          <h4>{title}</h4>
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Fragment>
      ))}
      <p className={styles.stack}>{project.stack.join(', ')}</p>
      <ExternalLink href={project.repository} className={styles.repository}>
        Ver {project.name} no GitHub
      </ExternalLink>
    </>
  )
}
