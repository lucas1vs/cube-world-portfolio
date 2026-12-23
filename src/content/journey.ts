import type { ProjectId } from './projects.ts'

/** O que cada projeto exigiu tecnicamente. Sem datas: a ordem é a do catálogo, e não uma cronologia. */
export const projectLessons: Record<ProjectId, string> = {
  clinicagent:
    'O desafio foi pôr as regras da agenda no centro e a inteligência artificial sob o controle delas. Pediu integração com serviços externos, tratamento de falhas sem marcar a mesma consulta duas vezes e separação dos dados de cada clínica.',
  pfm: 'O desafio foi modelar um domínio em que as contas precisam fechar. Pediu saldos e faturas calculados a partir dos registros, proteção contra alterações simultâneas e testes com um SQL Server real.',
  fitness: 'A próxima construção da vila. O projeto ainda está em obras e será apresentado quando estiver pronto.',
}
