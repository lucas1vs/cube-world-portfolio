interface BaseProject {
  id: string
  name: string
  /** Construção que vai representar o projeto na vila. */
  building: string
  description: string
}

/** Projeto com código publicado. `done` e `next` seguem o README do repositório. */
export interface ActiveProject extends BaseProject {
  kind: 'active'
  done: readonly string[]
  next: readonly string[]
  stack: readonly string[]
  repository: string
}

/** Ideia ainda sem código: não tem funcionalidades nem links para mostrar. */
export interface ProjectIdea extends BaseProject {
  kind: 'idea'
}

export type Project = ActiveProject | ProjectIdea

export const projects: readonly Project[] = [
  {
    kind: 'active',
    id: 'clinicagent',
    name: 'ClinicAgent',
    building: 'Clínica',
    description:
      'Sistema de automação de agendamentos para clínicas utilizando inteligência artificial e WhatsApp.',
    done: [
      'Regras de agendamento, remarcação e cancelamento',
      'Cadastro de pacientes com confirmação de e\u2011mail',
      'Integração com o Google Agenda de cada profissional',
      'Login da equipe, permissões por papel e dados isolados por clínica',
      'Agente de IA local, só em rota de demonstração para desenvolvimento',
    ],
    next: ['Interface de chat para demonstração', 'Integração com o WhatsApp'],
    stack: ['C#', '.NET 10', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Identity', 'Docker', 'xUnit'],
    repository: 'https://github.com/lucas1vs/ClinicAgent',
  },
  {
    kind: 'active',
    id: 'pfm',
    name: 'PFM',
    building: 'Banco',
    description:
      'Projeto de gerenciamento financeiro pessoal, com foco na organização de receitas, despesas e acompanhamento financeiro.',
    done: [
      'Autenticação e isolamento de dados por usuário',
      'Receitas, despesas e transferências',
      'Saldo por fonte e resumo mensal',
      'Receitas e despesas recorrentes',
    ],
    next: ['Cartão de crédito e fatura'],
    stack: ['C#', '.NET 11', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Identity', 'Testcontainers'],
    repository: 'https://github.com/lucas1vs/PFM',
  },
  {
    kind: 'idea',
    id: 'fitness',
    name: 'Fitness',
    building: 'Academia',
    description: 'Ideia de projeto futuro. Ainda não há código nem demonstração para mostrar.',
  },
]
