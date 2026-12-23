export type ProjectId = 'clinicagent' | 'pfm' | 'fitness'

interface BaseProject {
  id: ProjectId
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

/** Projeto ainda em construção: não tem funcionalidades nem links para mostrar. */
export interface UpcomingProject extends BaseProject {
  kind: 'construction'
}

export type Project = ActiveProject | FinishedProject | UpcomingProject

export const PROJECT_STATUS: Record<Project['kind'], string> = {
  active: 'Em desenvolvimento',
  finished: 'Concluído',
  construction: 'Em construção',
}

export const projects: readonly Project[] = [
  {
    kind: 'finished',
    id: 'clinicagent',
    name: 'ClinicAgent',
    building: 'Clínica',
    description:
      'Sistema de agendamento para clínicas e consultórios, com um assistente de inteligência artificial que entende pedidos em linguagem comum. A IA interpreta a mensagem, e o backend aplica as regras antes de mudar a agenda.',
    features: [
      'Marcação, confirmação, remarcação e cancelamento de consultas',
      'Assistente conversacional com IA local, em ambiente de demonstração, com histórico salvo e passagem para a equipe',
      'Integração com o Google Agenda de cada profissional',
      'Cadastro de pacientes com confirmação de e-mail e responsáveis autorizados por dependentes menores',
      'Login da equipe, com permissões de administrador e recepcionista',
    ],
    decisions: [
      'A IA só aciona ferramentas controladas, e cada pedido passa pelas regras do backend',
      'Operações idempotentes: uma falha no meio não marca a mesma consulta duas vezes',
      'Dados isolados por clínica e CPF criptografado',
      'Mais de 400 testes automatizados, parte deles com um SQL Server real',
    ],
    stack: ['C#', '.NET 10', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Identity', 'Microsoft.Extensions.AI', 'Ollama', 'Google Calendar API', 'Docker', 'xUnit'],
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
    kind: 'construction',
    id: 'fitness',
    name: 'Fitness',
    building: 'Academia em obras',
    description:
      'Projeto ainda em construção. A obra que aparece na vila representa a futura academia, que será apresentada quando estiver pronta.',
  },
]
