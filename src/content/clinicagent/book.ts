export interface Chapter {
  title: string
  /** Ideia central do capítulo, em uma frase. */
  lead: string
  paragraphs: readonly string[]
  links?: readonly { label: string; href: string }[]
}

export const bookTitle = 'O livro do ClinicAgent'

const repository = 'https://github.com/lucas1vs/ClinicAgent'

/** README resumido do projeto. Segue o que está no repositório, sem apresentar planos como prontos. */
export const chapters: readonly Chapter[] = [
  {
    title: 'Sobre o projeto',
    lead: 'Um assistente que cuida da agenda enquanto a equipe cuida das pessoas.',
    paragraphs: [
      'O ClinicAgent ajuda clínicas e consultórios a marcar, remarcar e cancelar consultas. O paciente conversa em linguagem comum, e o sistema cuida dos horários seguindo as regras do atendimento.',
      'Ele foi pensado para lugares em que alguém passa o dia respondendo mensagens, como clínicas de estética, odontologia e massagem ou consultórios médicos.',
      'O projeto já reúne a agenda, o assistente com inteligência artificial e o acesso da equipe. A conversa funciona em um ambiente de demonstração. Uma tela própria de conversa e a integração com o WhatsApp são os próximos passos.',
    ],
  },
  {
    title: 'Como funciona',
    lead: 'O caminho de um pedido, da primeira mensagem à consulta marcada.',
    paragraphs: [
      'O assistente identifica o que o paciente precisa, consulta os serviços e os horários livres e combina uma opção. O horário fica reservado por 30 minutos, até a confirmação. Se o profissional conectou o Google Agenda, a consulta confirmada aparece lá também.',
      'Algumas regras valem para todos: é possível marcar com 5 horas a 30 dias de antecedência, mudar ou cancelar até 4 horas antes e remarcar no máximo duas vezes por dia. Um responsável pode cuidar das consultas de dependentes menores.',
      'Enquanto isso, rotinas automáticas liberam reservas vencidas e acertam diferenças com o Google Agenda. Os lembretes de 24 horas já são gerados, mas ainda não são enviados: falta o canal, que será o WhatsApp.',
    ],
  },
  {
    title: 'Arquitetura e engenharia',
    lead: 'Cada parte tem uma função, e as regras da agenda ficam no centro.',
    paragraphs: [
      'O código segue a Clean Architecture, uma forma de organizar o sistema em camadas. No centro estão as regras: o que é uma consulta, quando ela pode mudar e quem pode agir por um paciente.',
      'Em volta, os casos de uso descrevem cada ação, como marcar ou cancelar. As camadas de fora cuidam do banco de dados, do Google Agenda, do e-mail e da comunicação com outros programas.',
      'A inteligência artificial é mais uma peça externa. Ela escolhe entre ferramentas, e cada ferramenta aciona um caso de uso que já existe. Um pedido feito na conversa passa pelas mesmas regras que um pedido feito pela recepção.',
    ],
  },
  {
    title: 'Tecnologias e bibliotecas',
    lead: 'As ferramentas do projeto e o papel de cada uma.',
    paragraphs: [
      'C#, .NET 10 e ASP.NET Core formam a base do sistema e de sua API, a porta por onde outros programas falam com ele.',
      'O SQL Server guarda consultas, pacientes e conversas. O Entity Framework Core liga o código ao banco e registra cada mudança em sua estrutura, e o FluentValidation confere os dados dos cadastros.',
      'O modelo de linguagem roda no Ollama, acessado pela biblioteca Microsoft.Extensions.AI. Ela oferece uma forma comum de conversar com modelos diferentes, o que reduz a dependência de um único fornecedor.',
      'As contas da equipe usam o ASP.NET Core Identity e tokens JWT, credenciais digitais de curta duração. O Google Agenda é conectado por OAuth 2.0, sem que o profissional entregue sua senha, e o MailKit envia os códigos que confirmam o e-mail do paciente.',
    ],
  },
  {
    title: 'Qualidade e confiabilidade',
    lead: 'O sistema foi preparado para o dia em que algo dá errado.',
    paragraphs: [
      'Imagine que a conexão caia logo depois de um pedido de marcação. A consulta foi criada ou não? Em vez de tentar outra vez às cegas, o sistema confere o banco de dados. Se a dúvida continuar, a conversa vai para a equipe.',
      'Isso é possível porque cada mudança feita pelo assistente tem uma identificação única e é registrada antes de começar. Em programação, essa proteção contra repetições se chama idempotência.',
      'Mais de 400 testes automatizados acompanham o código e rodam a cada proposta de mudança. Parte deles usa um SQL Server real para verificar o que acontece quando duas ações chegam ao mesmo tempo.',
    ],
  },
  {
    title: 'Segurança',
    lead: 'Dados de pacientes pedem cuidado em todas as etapas.',
    paragraphs: [
      'A equipe entra com login e senha, e cada papel tem suas permissões. Quando um acesso é retirado, o efeito é imediato. Tentativas repetidas com a senha errada bloqueiam a conta por um tempo.',
      'Cada clínica enxerga só os próprios dados. Se alguém pedir um registro de outra, o sistema responde como se ele não existisse.',
      'O CPF é guardado criptografado. Nas conversas, CPF, e-mail e telefone são removidos antes da gravação e antes de chegar à inteligência artificial.',
      'Ainda há o que evoluir. O login não tem segundo fator nem recuperação de senha por e-mail, e o filtro das conversas não reconhece nomes ou relatos de saúde.',
    ],
  },
  {
    title: 'Processo de desenvolvimento',
    lead: 'Primeiro as regras, depois a inteligência artificial.',
    paragraphs: [
      'As regras da clínica foram escritas em um documento no início do projeto. Ele continua no repositório e é atualizado junto com o código.',
      'O sistema cresceu em etapas pequenas: agenda, cadastro de pacientes, Google Agenda, assistente e, por último, o login da equipe e a separação entre clínicas. Cada etapa ficou registrada em pull requests, as propostas de mudança do GitHub.',
      'A separação entre clínicas trouxe um bom desafio: o que fazer com pacientes atendidos em mais de uma clínica? O cadastro foi dividido, e cada consulta ficou ligada à clínica certa. Já o aceite de privacidade não foi copiado, porque vale só para a clínica que o recebeu.',
    ],
  },
  {
    title: 'Habilidades demonstradas',
    lead: 'O que a construção deste projeto põe em prática.',
    paragraphs: [
      'Na parte técnica, o projeto envolve criar APIs com C# e .NET, transformar regras de negócio em código, modelar um banco de dados e integrar serviços como o Google Agenda e um modelo de linguagem.',
      'Também pede atenção ao que não aparece na tela: controle de acesso, criptografia, tratamento de falhas e testes automatizados.',
      'E há habilidades que vão além do código. Resolver problemas pensando no que pode falhar, avaliar com senso crítico o que cabe à inteligência artificial, trabalhar em etapas organizadas e comunicar com clareza o que está pronto e o que falta.',
    ],
  },
  {
    title: 'Código-fonte',
    lead: 'A porta fica aberta para quem quiser ver por dentro.',
    paragraphs: [
      'Todo o código do ClinicAgent é público no GitHub. O README mostra o que está pronto e como executar o projeto.',
      'Três documentos aprofundam o que você viu aqui: as regras da clínica, o caminho de uma mensagem e o acesso da equipe.',
      'Ainda não há uma versão para experimentar no navegador. Quem programa pode executar o sistema no próprio computador, com o Docker.',
    ],
    links: [
      { label: 'Ver o repositório no GitHub', href: repository },
      { label: 'Ler as regras de negócio', href: `${repository}/blob/main/docs/regras-de-negocio.md` },
      { label: 'Ler como o assistente funciona', href: `${repository}/blob/main/docs/assistente.md` },
      { label: 'Ler como o acesso é protegido', href: `${repository}/blob/main/docs/autenticacao.md` },
    ],
  },
]
