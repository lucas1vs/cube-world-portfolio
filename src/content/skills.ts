export interface SkillGroup {
  title: string
  skills: readonly string[]
  /** Onde o grupo aparece nos projetos. É o que sustenta cada item, no lugar de notas ou porcentagens. */
  practice: string
}

/** Só entra aqui o que os projetos de `projects.ts` usam de fato. */
export const skillGroups: readonly SkillGroup[] = [
  {
    title: 'Backend',
    skills: ['C#', '.NET e ASP.NET Core', 'APIs REST', 'Autenticação e autorização'],
    practice: 'A base do ClinicAgent e do PFM, com login, permissões e dados isolados por clínica ou por usuário.',
  },
  {
    title: 'Dados',
    skills: ['SQL Server', 'Entity Framework Core', 'Modelagem de dados'],
    practice: 'Consultas, pacientes e conversas no ClinicAgent. Contas, cartões, parcelas e faturas no PFM.',
  },
  {
    title: 'Arquitetura e qualidade',
    skills: ['Clean Architecture', 'Regras de negócio', 'Testes automatizados'],
    practice: 'Nos dois projetos, as regras ficam no centro do código, e parte dos testes usa um SQL Server real.',
  },
  {
    title: 'Ferramentas e integrações',
    skills: ['Docker', 'Git e GitHub', 'Inteligência artificial em aplicações'],
    practice: 'No ClinicAgent, o modelo de linguagem só aciona ferramentas controladas pelo backend.',
  },
]
