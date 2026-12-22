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

/** Projeto concluído. Os textos seguem o código do repositório e a visita guiada. */
export interface FinishedProject extends BaseProject {
  kind: 'finished'
  features: readonly string[]
  decisions: readonly string[]
  stack: readonly string[]
  repository: string
}

/** Ideia ainda sem código: não tem funcionalidades nem links para mostrar. */
export interface ProjectIdea extends BaseProject {
  kind: 'idea'
}

export type Project = ActiveProject | FinishedProject | ProjectIdea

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
    kind: 'finished',
    id: 'pfm',
    name: 'PFM',
    building: 'Banco',
    description:
      'API de finanças pessoais para quem quer saber de onde o dinheiro vem, para onde vai e o que já está comprometido. Reúne contas, vales, cartões, parcelas e orçamento em um só lugar.',
    features: [
      'Receitas, despesas e transferências, com saldo por fonte',
      'Orçamento mensal por categoria, em porcentagem ou valor fixo',
      'Recorrências e parcelamentos',
      'Cartões de crédito, com limite, compras parceladas e faturas',
      'Resumo mensal e relatórios de despesas',
    ],
    decisions: [
      'Saldos e faturas calculados a partir dos registros, sem valores duplicados',
      'Compra no cartão contada uma única vez, e não de novo ao pagar a fatura',
      'Dados isolados por usuário e proteção contra alterações simultâneas',
      'Regras testadas também com um SQL Server real',
    ],
    stack: ['C#', '.NET 11', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Identity', 'Docker', 'xUnit', 'Testcontainers'],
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
