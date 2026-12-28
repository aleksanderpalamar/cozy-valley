# Alto da Saudade

O antigo cemitério de Flora-Lume, ao norte da vila. **Contém as soluções das duas investigações.** É um lugar de memória: não há combate, susto, coleta, custo nem prazo.

## O mapa

Entra-se pelo caminho ao norte da praça. O mapa tem uma saída só, sempre aberta. Do portão, a ladeira sobe até o mural das primeiras famílias. A oeste ficam as pedras mais antigas, a cadeira de pedra e a pedra em pé; a leste, a feira, o barco, o ipê e as pedras recentes. Há dois bancos de contemplação, e as lanternas acendem à noite. Neve, chuva, neblina, luz e estações são as do vale.

## Anos da fonte

As pedras contam os anos desde a chegada, que é o Ano 1, há uns 109 anos. O calendário da fazenda é outro. `src/domain/cemetery/fountainYears.js` faz a conversão, e a inscrição de cada pedra sai do catálogo `ancestors.js`.

| Pessoa | Ofício | Vida | Ligação |
| --- | --- | --- | --- |
| Zeferino | Feirante | Chegou com 20, até o Ano 73 | Bisavô do Bento |
| Eulália | Contadora da feira | Chegou com 19, até o Ano 66 | Bisavó do Bento |
| Firmino | Feirante e contador de histórias | Ano 10 ao 78 | Avô do Bento |
| Quitéria | Cozinheira | Chegou com 22, até o Ano 54 | Avó da Dona Amora |
| Celestina | Costureira | Ano 8 ao 74 | Mãe da Dona Amora |
| Damiana | Barqueira | Chegou com 16, até o Ano 61 | Avó da Cora |
| Tomé | Barqueiro | Ano 14 ao 79 | Pai da Cora |
| Rosalina | Parteira | Chegou com 17, até o Ano 44 | A cadeira na porta |
| Anacleto | Marceneiro | Chegou com 25, até o Ano 59 | Fez a primeira cadeira |
| Belmira | Lavadeira | Chegou com 30, até o Ano 49 | |
| Honorato | Carteiro | Ano 3 ao 70 | Copiava os recados |
| Isidoro | Sanfoneiro | Ano 22 ao 88 | |
| Leopoldina | Professora | Ano 30 ao 93 | |
| Otília | Jardineira | Ano 12 ao 96 | Ensinou a Jasmim |
| Viajante | Trouxe as sementes de ipê | Passou no Ano 19 | Sem nome conhecido |

Continuam em aberto: quem era o viajante e quem pôs a pedra em pé. O avô não tem pedra ali, porque ninguém sabe o que aconteceu com ele.

## Investigações

As soluções estão em [investigacoes.md](investigacoes.md). As lápides usadas como pista são lidas a qualquer momento e entram no caso por `readOnStone`, sem cópia no save.

## Visitas

`src/domain/cemetery/visits.js`: em dias secos, Jasmim rega as flores, Amora conta o cardápio, Cora fica quieta, Celina relê as pedras, Nilo escora degraus e Breu acende lanternas. Bento e Tico não têm visita própria. Se a pessoa juntar as duas famílias no banco, Bento e Cora passam a sentar lá de quatro em quatro dias. Visitar ou não visitar não muda laço nem karma.

## Save

O formato 23 não muda dados antigos: apenas passa a aceitar a região, os lugares, o livro e as pistas novas. Tudo fica no slot da partida.

## Tradição e ficção

São reais o Dia de Finados, o Kuarup, as incelências, as parteiras tradicionais e a conversa na calçada ao fim da tarde. São invenção do jogo as famílias, os sinais nas portas, os anos da fonte, a cadeira **vazia** e o nome do lugar.

- Dia de Finados: [Agência Brasil](https://agenciabrasil.ebc.com.br/geral/noticia/2024-11/familiares-homenageiam-entes-queridos-em-dia-de-finados)
- Kuarup: [Agência Senado](https://www12.senado.leg.br/noticias/materias/2024/12/17/ce-aprova-cerimonia-do-kuarup-no-xingu-como-manifestacao-da-cultura-nacional)
- Incelências: [Revista Incelências, 2011](https://cesmac.emnuvens.com.br/incelencias/article/download/109/71/378)
- Cemitérios como lugares de memória, também de grupos afro-brasileiros: [Revista M, UNIRIO](https://seer.unirio.br/revistam/article/download/15016/13846/86123)
- Parteiras tradicionais, reconhecidas como patrimônio cultural em 2024: [dossiê do Iphan](https://www.gov.br/iphan/pt-br/assuntos/noticias/copy_of_Dossie___Parteiras_Tradicionais_do_Brasil.pdf)
- Cadeira na calçada: [Diário do Nordeste](https://diariodonordeste.verdesmares.com.br/opiniao/colunistas/xico-sa/a-conversa-na-calcada-como-ideia-de-um-brasil-civilizado-1.3145101)

## Regras de escrita

1. Nada de susto, violência ou imagem perturbadora, e nenhuma dor tratada como solução.
2. Nenhuma crença é exigida nem corrigida. Quem reza, quem canta e quem fica quieto tem o mesmo lugar.
3. Cada pedra diz algo da pessoa, e não da perda.
4. Data, idade e parentesco vêm do catálogo; `tests/ancestors.test.js` confere.
