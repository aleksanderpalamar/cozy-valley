import { RegionId } from '../domain/regionIds.js';
import { SpeciesId } from '../domain/sea/speciesIds.js';

const { OPEN_SEA, SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;

const kindOf = (kind) => (name, regionId, text) => Object.freeze({ kind, name, regionId, text });
const fish = kindOf('Peixe');
const crustacean = kindOf('Crustáceo');
const mollusk = kindOf('Molusco');
const coral = kindOf('Coral e parentes');
const plant = kindOf('Planta ou alga');
const starKin = kindOf('Estrela e parentes');

export const SPECIES = Object.freeze({
  [SpeciesId.SERGEANT_FISH]: fish('Sargentinho', SEA_SHALLOWS, 'Amarelo, com cinco listras escuras. Vive em grupo, perto de píer e de pedra. O macho cuida dos ovos e afasta até peixes maiores que ele.'),
  [SpeciesId.SILVERSIDE]: fish('Manjubinha', SEA_SHALLOWS, 'Fininha e prateada. Sozinha, quase não se vê. Vive em cardumes grandes, que mudam de direção todos juntos.'),
  [SpeciesId.BLUE_CRAB]: crustacean('Siri-azul', SEA_SHALLOWS, 'Anda de lado, rente à areia. As patas de trás são achatadas e servem para nadar. Se você chega perto, ele levanta as pinças e recua.'),
  [SpeciesId.SEA_STAR]: starKin('Estrela-do-mar', SEA_SHALLOWS, 'Parece parada. Não está: anda com centenas de pezinhos, embaixo dos braços. Ela se move muito devagar.'),
  [SpeciesId.SEAHORSE]: fish('Cavalo-marinho', SEA_SHALLOWS, 'Segura o capim com o rabo para a corrente não levar. Não parece, mas é um peixe. Quem carrega os filhotes é o pai.'),
  [SpeciesId.REEF_SHRIMP]: crustacean('Camarão-limpador', SEA_REEF, 'Balança as antenas brancas para chamar os peixes. Eles param na frente dele e abrem a boca, e o camarão come os parasitas da pele e das guelras.'),
  [SpeciesId.PARROTFISH]: fish('Budião-azul', SEA_REEF, 'Tem bico no lugar de dentes e raspa as algas da pedra. O barulho de lixa que se ouve no recife é ele comendo. Boa parte da areia branca passou por um budião.'),
  [SpeciesId.BUTTERFLYFISH]: fish('Peixe-borboleta', SEA_REEF, 'Quase sempre em par. Leva uma mancha escura perto do rabo, para confundir quem procura o olho.'),
  [SpeciesId.BLUE_TANG]: fish('Cirurgião-azul', SEA_REEF, 'Come alga o dia inteiro, em bando. O recife fica limpo, e o coral ganha lugar para crescer.'),
  [SpeciesId.OCTOPUS]: mollusk('Polvo', SEA_REEF, 'Muda de cor e de textura sem sair do lugar. Tem três corações e uma toca com conchas na porta. O Domingos, do Pingo, é um polvo.'),
  [SpeciesId.SEA_URCHIN]: starKin('Ouriço-do-mar', SEA_REEF, 'Uma bola de espinhos que come alga bem devagar. De dia fica na fresta. De noite, sai para comer.'),
  [SpeciesId.GREEN_TURTLE]: kindOf('Réptil')('Tartaruga-verde', SEA_BLUE, 'Pasta capim-marinho, quase sempre nos mesmos trechos. Sobe para respirar e desce de novo. Volta à praia onde nasceu, mesmo muitos anos depois.'),
  [SpeciesId.GROUPER]: fish('Garoupa', SEA_WRECK, 'Grande e calma. Passa anos no mesmo abrigo e não foge à toa: fica na sombra, de frente para você, até você ir embora.'),
  [SpeciesId.MORAY]: fish('Moreia', SEA_WRECK, 'Fica com a cabeça para fora da madeira, abrindo e fechando a boca. Não é ameaça: é assim que ela respira.'),
  [SpeciesId.JACK]: fish('Xaréu', SEA_BLUE, 'Peixe de mar aberto, prateado e forte. O cardume gira em roda, sem líder que se perceba, e nunca se tromba.'),
  [SpeciesId.EAGLE_RAY]: fish('Raia-chita', SEA_BLUE, 'Azul-escura, cheia de pintas claras. Nada batendo as nadadeiras largas para cima e para baixo. Procura comida na areia com o focinho.'),
  [SpeciesId.REEF_SQUID]: mollusk('Lula-de-recife', SEA_BLUE, 'Anda de ré, em fila, com ondinhas nas nadadeiras. Muda de cor para se comunicar com as outras. Quando você chega perto, a fila inteira escurece.'),
  [SpeciesId.SPINNER_DOLPHIN]: kindOf('Mamífero')('Golfinho-rotador', OPEN_SEA, 'Salta e gira no ar, várias vezes. Ninguém sabe ao certo por quê. Pode ser um jeito de se comunicar com o grupo.'),
  [SpeciesId.LANTERN_FISH]: fish('Peixe-lanterna', SEA_DEEP, 'Pequeno, com luzinhas na barriga. De noite sobe para comer e, antes do sol, desce de novo. Muitos animais do fundo fazem esse mesmo trajeto todos os dias.'),
  [SpeciesId.COMB_JELLY]: kindOf('Gelatinoso')('Carambola-do-mar', SEA_DEEP, 'Transparente, com fileiras que cintilam. Não queima. As fileiras são de pelinhos que ela bate para nadar e que refletem a luz em várias cores.'),
  [SpeciesId.SPIDER_CRAB]: crustacean('Caranguejo-aranha', SEA_DEEP, 'Pernas compridas e passo lento. Prende pedacinhos de esponja na casca e, parado, some no meio do fundo.'),
  [SpeciesId.SEAGRASS]: plant('Capim-marinho', SEA_SHALLOWS, 'Não é alga: tem raiz, folha e até flor. Segura a areia no lugar e serve de abrigo para filhotes de peixe.'),
  [SpeciesId.KELP]: plant('Sargaço', SEA_REEF, 'Alga comprida, presa na pedra, com bolinhas de ar que a deixam de pé. Peixes pequenos se escondem ali, e peixes maiores vão caçar por perto.'),
  [SpeciesId.BRAIN_CORAL]: coral('Coral-cérebro', SEA_REEF, 'Redondo e cheio de caminhos. Cresce menos de um dedo por ano. Este já estava aqui antes da primeira casa da vila.'),
  [SpeciesId.BRANCH_CORAL]: coral('Coral-de-fogo', SEA_REEF, 'Ramos cor de mel com a ponta clara. Tem esse nome porque queima a pele de quem encosta.'),
  [SpeciesId.SEA_FAN]: coral('Leque-do-mar', SEA_REEF, 'Fica de frente para a corrente e pega comida que passa. Se todos os leques apontam para o mesmo lado, você sabe de onde vem a água.'),
  [SpeciesId.SEA_SPONGE]: kindOf('Esponja')('Esponja-barril', SEA_REEF, 'É um animal, embora tenha forma de vaso. Puxa água pelos lados, solta por cima e deixa tudo mais limpo.'),
  [SpeciesId.ANEMONE]: coral('Anêmona', SEA_REEF, 'Parece flor e é bicho. Os braços balançam mesmo sem corrente. Camarões miúdos moram entre eles.'),
  [SpeciesId.GLOW_WEED]: plant('Alga-lume', SEA_DEEP, 'Só existe no Vale do Lume Fundo. Acende de leve quando a água passa. O brilho lembra os cristais de orvalho, mas é só dela.'),
  [SpeciesId.SEA_PEN]: coral('Pena-do-mar', SEA_DEEP, 'Tem a forma de uma pena e fica presa na areia. É uma colônia de muitos bichinhos juntos. Quando algo encosta, passa uma onda de luz.'),
});
