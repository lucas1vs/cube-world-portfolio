import type { Chapter } from '../guidedTour.ts'
import { contactLinks } from '../profile.ts'

export const bookTitle = 'O livro do PFM'

const repository = 'https://github.com/lucas1vs/PFM'

/** Apresentação do projeto. Só entra aqui o que existe no código do repositório. */
export const chapters: readonly Chapter[] = [
  {
    title: 'O projeto',
    lead: 'Um lugar para entender de onde o dinheiro vem e para onde ele vai.',
    paragraphs: [
      'O Personal Finance Manager, ou PFM, organiza a vida financeira de uma pessoa. Ele reúne receitas, despesas, cartões, parcelas e orçamento em um só conjunto de registros.',
      'O problema é conhecido: o dinheiro se espalha entre conta, carteira, vales e cartão, e fica difícil saber quanto existe de verdade e quanto já está comprometido.',
      'A proposta é registrar cada movimento uma única vez, no lugar certo. A partir daí, saldos, faturas e resumos são calculados pelo sistema.',
      'O PFM é uma API: a parte que guarda os dados e aplica as regras, com a qual outros programas podem conversar.',
    ],
  },
  {
    title: 'Organização financeira',
    lead: 'Cada dinheiro na sua gaveta, com o próprio saldo.',
    paragraphs: [
      'Uma fonte financeira é um lugar onde o dinheiro fica: conta bancária, carteira, vale-refeição, vale-alimentação, vale-transporte ou outra que a pessoa precise.',
      'Receitas somam, despesas subtraem e transferências levam dinheiro de uma fonte a outra. O saldo de cada fonte vem dessas movimentações e pode ser consultado também em uma data passada.',
      'Um salário que ainda não caiu pode ser registrado como previsto. Ele só entra no saldo depois de confirmado.',
      'Os saldos são individuais, e o resumo do mês oferece a visão consolidada, com as receitas e despesas de todas as fontes.',
    ],
  },
  {
    title: 'Categorias e orçamento',
    lead: 'Dar nome aos gastos é o primeiro passo para planejá-los.',
    paragraphs: [
      'O PFM já traz categorias como alimentação, moradia, transporte, saúde, lazer e educação. A pessoa pode criar outras, como esportes ou roupas, e dividi-las em subcategorias.',
      'No orçamento do mês, cada categoria recebe um limite: uma porcentagem da renda ou um valor fixo em reais. As porcentagens somam no máximo 100%, e o que sobra continua visível.',
      'O sistema compara o limite com o que foi gasto e sinaliza quando o uso chega a 80%, atinge o limite ou passa dele.',
      'O orçamento informa, mas não bloqueia. Uma despesa acima do limite é registrada normalmente, e a pessoa decide o que ajustar.',
    ],
  },
  {
    title: 'Recorrências e compromissos',
    lead: 'O que se repete é diferente do que tem data para acabar.',
    paragraphs: [
      'Uma despesa esporádica é registrada quando acontece. Uma recorrência, como o aluguel ou uma assinatura, é uma regra: vale por dia, semana, mês ou ano e pode ser pausada ou encerrada.',
      'A partir da regra, o PFM prepara os lançamentos dos próximos 30 dias como previstos. Cada um espera a confirmação e pode ser adiado, alterado ou ignorado.',
      'Um parcelamento é um valor total dividido em até 48 partes, como um curso ou um empréstimo. Ele termina quando a última parcela é paga.',
      'Fora do cartão, a parcela só vira despesa no pagamento. Até lá é um compromisso, com vencimento e valor restante à vista. Também dá para quitar tudo antes.',
    ],
  },
  {
    title: 'Cartões de crédito',
    lead: 'A compra é a despesa. A fatura é a hora de acertar a dívida.',
    paragraphs: [
      'Cada cartão tem limite, dia de fechamento e dia de vencimento. O limite disponível é calculado a partir do que ainda falta pagar.',
      'Uma compra entra inteira nas despesas do mês em que foi feita. Se for parcelada, ocupa o limite de uma vez, e cada parcela vai para a sua fatura, inclusive as futuras.',
      'Pagar a fatura tira dinheiro da fonte escolhida e libera limite, mas não cria outra despesa. O gasto já foi registrado na compra e não é contado duas vezes.',
      'O pagamento pode ser total ou parcial. Se uma compra for devolvida, o estorno vira crédito na fatura.',
    ],
  },
  {
    title: 'Visão financeira',
    lead: 'Registros organizados viram respostas.',
    paragraphs: [
      'O resumo mensal mostra quanto entrou, quanto saiu e a diferença entre os dois. O que ainda é previsto aparece à parte, para não se confundir com o que já aconteceu.',
      'As despesas são distribuídas por categoria e subcategoria, com a participação de cada uma no total. Assim, fica claro o que mais pesa.',
      'Os relatórios acompanham até 60 meses: evolução, média, mês de maior e de menor gasto. Também comparam dois períodos e apontam o que mais subiu e o que mais caiu.',
      'Ao lado disso, os saldos por fonte mostram onde o dinheiro está. Juntos, eles ajudam a decidir com base em fatos, e não em impressões.',
    ],
  },
  {
    title: 'Arquitetura',
    lead: 'Quatro camadas, com as regras do dinheiro no centro.',
    paragraphs: [
      'O código segue uma versão simplificada da Clean Architecture. As dependências apontam para dentro, em direção às regras, que não conhecem banco de dados nem internet.',
      'Domain guarda as regras: como dividir parcelas, quando uma fatura fecha, o que é uma despesa válida. Application reúne os casos de uso, como registrar uma compra ou montar o resumo do mês.',
      'Infrastructure cuida do banco de dados, das contas de acesso e do envio de e-mails. API recebe os pedidos, confere quem está entrando e devolve as respostas.',
      'Testes de arquitetura vigiam pontos sensíveis: eles falham se alguma parte do código tentar contornar a proteção dos dados.',
    ],
  },
  {
    title: 'Segurança e confiabilidade',
    lead: 'Contas certas e guardadas para a pessoa certa.',
    paragraphs: [
      'O acesso pede senha e um código enviado por e-mail, dispensado só em dispositivos marcados como confiáveis. Cinco erros seguidos bloqueiam a conta por 15 minutos.',
      'Cada pessoa vê apenas os próprios dados. O filtro vale para as consultas, e a gravação confere o dono outra vez.',
      'As regras são verificadas no código e também no banco. Cada operação é gravada por inteiro ou não é gravada. Se duas alterarem o mesmo cartão ao mesmo tempo, só uma passa.',
      'Registros confirmados não são apagados, e sim estornados. Mais de 650 testes automatizados conferem esse conjunto, boa parte deles com um SQL Server real.',
    ],
  },
  {
    title: 'Tecnologias e código-fonte',
    lead: 'As ferramentas da casa e a chave para ver tudo por dentro.',
    paragraphs: [
      'O PFM é escrito em C#, com .NET 11 e ASP.NET Core. O SQL Server 2022 guarda os dados, e o Entity Framework Core liga o código ao banco.',
      'O ASP.NET Core Identity cuida das contas, o FluentValidation confere os pedidos, o MailKit envia os e-mails e o Serilog registra o que acontece no sistema.',
      'Os testes usam xUnit e Testcontainers, que cria um banco descartável no Docker. O GitHub Actions executa todos a cada proposta de mudança.',
      'O código é público. O README explica as regras e mostra como executar o projeto, e a documentação da API pode ser explorada no Scalar ou no Swagger.',
      'Quer trocar uma ideia sobre o PFM? O Lucas atende por e-mail e está no GitHub e no LinkedIn.',
    ],
    links: [
      { label: 'Ver o repositório no GitHub', href: repository },
      { label: 'Explorar o código por camadas', href: `${repository}/tree/main/src` },
      { label: 'Conhecer os testes', href: `${repository}/tree/main/tests/PFM.Tests` },
      ...contactLinks,
    ],
  },
]
