export interface Chapter {
  title: string
  paragraphs: readonly string[]
  links?: readonly { label: string; href: string }[]
}

export const bookTitle = 'O livro do ClinicAgent'

const repository = 'https://github.com/lucas1vs/ClinicAgent'

/** README resumido do projeto. Segue o que está no repositório, sem apresentar planos como prontos. */
export const chapters: readonly Chapter[] = [
  {
    title: 'Sobre o projeto',
    paragraphs: [
      'O ClinicAgent automatiza o agendamento de consultas em clínicas e consultórios. O paciente faz o pedido em linguagem comum, e o sistema encontra um horário, aplica as regras da clínica e mantém a agenda em dia.',
      'Ele parte de um problema cotidiano: muitas clínicas dependem de uma pessoa respondendo mensagens o dia inteiro para marcar, remarcar e cancelar. A proposta é aliviar esse trabalho repetitivo sem abrir mão do controle sobre a agenda.',
      'O público são clínicas pequenas de áreas como estética, odontologia, massagem e medicina. A primeira versão foi delimitada de propósito: uma clínica e um profissional, com atendimento particular.',
      'O projeto está em desenvolvimento. O backend de agendamento está pronto, e o assistente já conversa em uma rota de demonstração. A interface de conversa e a integração com o WhatsApp são as próximas etapas.',
    ],
  },
  {
    title: 'Como funciona',
    paragraphs: [
      'O paciente escreve o que precisa. O assistente interpreta a mensagem, consulta os serviços e os horários livres e combina uma opção. Ao ser escolhido, o horário fica reservado por 30 minutos, à espera da confirmação.',
      'Um horário só está livre quando cabe no expediente do profissional e não esbarra em bloqueios, em outras consultas nem em compromissos do Google Agenda. Depois da confirmação, a consulta também vira um evento nessa agenda, quando o profissional a conectou.',
      'Remarcar e cancelar seguem o mesmo caminho, com limites que valem para todos: o paciente pode mudar a consulta até 4 horas antes, e remarcar no máximo duas vezes por dia. Um responsável também pode cuidar das consultas de seus dependentes menores.',
      'Rotinas automáticas liberam as reservas vencidas, corrigem diferenças com o Google Agenda e preparam os lembretes de 24 horas. Esses lembretes ainda não chegam ao paciente: por enquanto, ficam apenas registrados pelo sistema.',
    ],
  },
  {
    title: 'Arquitetura e engenharia',
    paragraphs: [
      'A aplicação segue a Clean Architecture, em quatro camadas. No centro está o domínio, com as entidades e as políticas da agenda. Ao redor dele, a camada de aplicação reúne os casos de uso, como marcar ou remarcar uma consulta.',
      'A infraestrutura cuida do que é externo: banco de dados, Google Agenda, e-mail e criptografia. A API recebe as requisições e traduz os erros em respostas claras. As dependências apontam para o centro, então as regras não conhecem os detalhes técnicos que as cercam.',
      'A decisão mais importante foi separar interpretação de execução. O modelo de linguagem só escolhe uma ferramenta e seus parâmetros. Cada ferramenta chama um caso de uso que já existe, com as mesmas validações usadas pela API.',
      'As próprias entidades protegem suas mudanças de estado. Uma autorização recusada, por exemplo, não pode ser aceita depois, porque a transição inválida é rejeitada antes de chegar ao banco.',
    ],
  },
  {
    title: 'Tecnologias e bibliotecas',
    paragraphs: [
      'A API foi construída com C#, .NET 10 e ASP.NET Core. A tipagem forte e a injeção de dependência da plataforma ajudam a manter as regras de negócio separadas do que é infraestrutura.',
      'O SQL Server guarda consultas, pacientes e conversas, e é a referência final sobre o que foi marcado. O Entity Framework Core faz a ponte com o código e versiona as mudanças de estrutura do banco. O FluentValidation reúne as validações dos cadastros em classes próprias, fáceis de testar.',
      'O modelo de linguagem roda localmente com o Ollama, sem custo por mensagem e sem enviar a conversa a um serviço externo de IA. O acesso passa pela biblioteca Microsoft.Extensions.AI, cuja interface comum evita que o assistente dependa diretamente desse fornecedor.',
      'O Google Agenda entra porque é onde o profissional pode já organizar seus compromissos. Cada um autoriza o próprio acesso por OAuth 2.0, sem compartilhar a senha. O MailKit envia o código que confirma o e-mail do paciente.',
      'O Docker Compose sobe a API e o banco com um único comando, para que o projeto rode do mesmo jeito em outra máquina.',
    ],
  },
  {
    title: 'Qualidade e confiabilidade',
    paragraphs: [
      'O projeto tem mais de 350 testes automatizados. Eles cobrem o domínio, os casos de uso, a persistência e a API, e usam um relógio controlado para verificar prazos sem esperar o tempo passar. Nos testes da conversa, um modelo simulado reproduz falhas difíceis de provocar com um modelo real.',
      'Boa parte do cuidado está nos momentos em que algo dá errado. As alterações feitas pelo assistente são idempotentes: cada uma recebe uma chave única e é registrada antes de começar. Se o resultado ficar incerto, o sistema consulta o estado real no banco e não repete a operação por conta própria.',
      'Quando nem essa consulta resolve a dúvida, a conversa é encaminhada para a clínica, e o paciente é avisado de que nada será refeito automaticamente.',
      'Os erros têm tratamento centralizado. Uma regra de negócio violada, um dado inválido e um serviço fora do ar geram respostas diferentes, para que quem usa a API saiba o que aconteceu.',
    ],
  },
  {
    title: 'Segurança',
    paragraphs: [
      'O CPF é criptografado antes de ser guardado, e a busca usa um código derivado dele. O acesso de cada profissional ao Google Agenda também fica criptografado. Já o código que confirma o e-mail do paciente tem validade curta e limite de tentativas.',
      'Na conversa, a proteção está no código, e não apenas nas instruções dadas ao modelo. CPF, e-mail e telefone são removidos antes da gravação e antes da interpretação. A identidade de quem conversa vem do servidor, e o sistema confere se aquele contato está autorizado a agir pelo paciente.',
      'O histórico é apagado após um período sem mensagens, de 180 dias por padrão, e também pode ser excluído a pedido.',
      'A autenticação da API ainda não foi implementada, e o filtro de dados pessoais não reconhece nomes nem relatos escritos livremente. Por isso o assistente só funciona em ambiente de desenvolvimento e não deve receber dados de pacientes reais.',
    ],
  },
  {
    title: 'Processo de desenvolvimento',
    paragraphs: [
      'As regras de negócio foram escritas em um documento antes de virar código: antecedências, prazos, dependentes, privacidade e atendimento humano. Ele continua no repositório e serve de referência para cada mudança.',
      'O sistema cresceu em entregas pequenas, reunidas em pull requests. Vieram primeiro o domínio e a agenda, depois o cadastro, o Google Agenda e as rotinas automáticas. A inteligência artificial só entrou quando já existiam regras confiáveis para ela usar.',
      'O maior desafio foi unir um modelo imprevisível a uma agenda que não pode errar. Ao preparar a conversa, surgiram as perguntas difíceis: e se a mensagem chegar duas vezes? E se o sistema cair logo após marcar? As respostas viraram o histórico persistente, as operações idempotentes e o encaminhamento para a clínica.',
      'As limitações conhecidas são documentadas junto com o que funciona. Isso orienta os próximos passos e evita prometer o que ainda não está pronto.',
    ],
  },
  {
    title: 'Habilidades demonstradas',
    paragraphs: [
      'No lado técnico, o projeto exercita o desenvolvimento de APIs com C# e .NET, a modelagem de domínio, a arquitetura em camadas e a persistência com SQL Server. Também envolve integrações reais, com OAuth, e-mail e um modelo de linguagem, além de criptografia, controle de concorrência e testes automatizados.',
      'A resolução de problemas aparece no tratamento das falhas: em vez de supor que tudo dará certo, o sistema define o que fazer quando uma resposta se perde no caminho.',
      'O pensamento crítico está na escolha de limitar a inteligência artificial ao que ela faz bem, e de não marcar quando a agenda não pode ser consultada.',
      'Já a organização e a comunicação se veem nas regras documentadas, nas entregas pequenas e na clareza sobre o que ainda falta. São hábitos que facilitam a vida de quem vier a trabalhar no mesmo código.',
    ],
  },
  {
    title: 'Código-fonte',
    paragraphs: [
      'Todo o código do ClinicAgent é público. O README explica como executar o projeto e mostra o que está pronto, o que está em construção e o que vem depois.',
      'Para se aprofundar, vale começar pelas regras de negócio e seguir para o documento do assistente, que descreve em detalhes o caminho de uma mensagem e o que acontece em cada tipo de falha.',
      'Ainda não há uma demonstração pública para usar no navegador. Quem quiser experimentar pode executar a API localmente com o Docker.',
    ],
    links: [
      { label: 'Ver o repositório no GitHub', href: repository },
      { label: 'Ler as regras de negócio', href: `${repository}/blob/main/docs/regras-de-negocio.md` },
      { label: 'Ler como o assistente funciona', href: `${repository}/blob/main/docs/assistente.md` },
    ],
  },
]
