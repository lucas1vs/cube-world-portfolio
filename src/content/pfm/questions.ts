import type { Question } from '../guidedTour.ts'

export const questionsIntro = {
  first: 'E assim fechamos as contas do passeio. Antes de ir, quer ver o que acontece atrás do balcão?',
  again: 'Mais alguma curiosidade sobre os nossos registros?',
} as const

/** Curiosidades do fim da visita, na ordem em que aparecem. */
export const questions: readonly Question[] = [
  {
    question: 'Para onde vai o centavo que sobra?',
    answer: [
      'Gosto dessa! Cem reais em três vezes dão 33,33 para cada parcela, e sobra um centavo. Em muito caderno por aí, ele some.',
      'Aqui ele vai para a primeira parcela: uma de 33,34 e duas de 33,33. A soma das parcelas é sempre o total da compra.',
    ],
  },
  {
    question: 'E se duas compras disputarem o mesmo limite?',
    answer: [
      'Imagine duas compras no mesmo cartão, no mesmo instante, e limite para uma só. Se as duas passassem, a conta não fecharia.',
      'Por isso, cada operação muda a versão do cartão. A primeira é gravada. A outra percebe que algo mudou, é recusada e pode tentar de novo com o limite atualizado.',
    ],
  },
  {
    question: 'O vale-refeição conta como renda?',
    answer: [
      'Ele tem saldo próprio e entra no resumo do mês. Já no orçamento, os vales ficam de fora da renda, porque não podem ser usados para qualquer coisa.',
      'Assim, ninguém planeja o aluguel contando com o dinheiro do almoço.',
    ],
  },
  {
    question: 'Alguém pode espiar as contas de outra pessoa?',
    answer: [
      'Não por este balcão. Cada consulta já procura apenas os registros de quem entrou. Pedir o de outra pessoa dá a mesma resposta que pedir algo que não existe.',
      'E, na hora de gravar, o sistema confere mais uma vez quem é o dono do registro.',
    ],
  },
  {
    question: 'Quem confere as contas do próprio PFM?',
    answer: [
      'Mais de 650 testes automatizados. Eles conferem saldos, faturas, parcelas, orçamentos e acessos sempre que uma mudança no código é proposta.',
      'Boa parte usa um SQL Server de verdade, criado só para o teste. Assim, até as regras do banco de dados são postas à prova.',
    ],
  },
]
