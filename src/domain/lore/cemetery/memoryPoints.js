import { ANCESTORS, AncestorId } from '../../cemetery/ancestors.js';
import { describeLife } from '../../cemetery/fountainYears.js';
import { CaseId } from '../../inquiry/inquiryIds.js';
import { PointId } from '../../pointIds.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { Season } from '../../time/calendar.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { at, point, restingPlace } from '../describePoint.js';
import { FactId } from '../factIds.js';
import { MomentId } from '../storyIds.js';

const { DAWN, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { SPRING, AUTUMN, WINTER } = Season;

const seen = (text, when = {}, momentId = null) => Object.freeze({ text, when, momentId });
const place = (prop, column, row, width) => at(RegionId.CEMETERY, prop, column, row, width);

const headstone = (ancestorId, position, epitaph, facts = [], later = []) => {
  const person = ANCESTORS[ancestorId];
  const inscription = `${person.name}, ${person.craft}. ${describeLife(person)} ${epitaph}`;
  return point(`Pedra de ${person.name}`, position, [{ text: inscription }, ...later], { facts });
};

export const MEMORY_POINTS = Object.freeze({
  [PointId.MEMORY_GATE]: point('Inscrição do portão', place(Prop.GATE_POST, 20, 31), [
    { text: '“Entre devagar. Aqui os anos se contam pela fonte: o Ano 1 é o da chegada, há uns cento e nove anos. O calendário da roça é outro, e não se ofende.”' },
  ], { facts: [FactId.MEMORY_GARDEN] }),
  [PointId.MEMORY_WALL]: point('Mural das primeiras famílias', place(Prop.FAMILY_WALL, 22, 9, 2), [
    { text: '“Chegamos no Ano 1, em nove dias, cada casa com um sinal na porta.” Embaixo, os sinais: uma corda, uma panela, um remo. Depois vêm fileiras de nomes. No fim, um pedaço liso: “Quem faltou, escreva.”' },
  ], { facts: [FactId.FIRST_HOUSES] }),
  [PointId.MEMORY_STANDING_STONE]: point('Pedra em pé', place(Prop.STANDING_STONE, 8, 8), [
    { text: 'Uma pedra alta, sem nome e sem data. O musgo cresce só do lado do vale. Ela não se parece com as da vila, nem com as das ruínas. Ao pé, uma plaquinha: “Já estava.”' },
    { when: { periods: [DUSK] }, text: 'No fim da tarde, a sombra da pedra em pé atravessa o gramado e toca o mural das famílias. Pode ser coincidência. Pode ser que tenham escolhido o lugar do mural por causa dela.' },
  ], { facts: [FactId.STANDING_STONE] }),
  [PointId.MEMORY_CHAIR]: point('Cadeira de pedra', place(Prop.STONE_CHAIR, 14, 16), [
    { text: 'Uma cadeira de pedra, do tamanho das de verdade, vazia. No encosto há sete portas pequenas, cada uma com uma cadeira ao lado. Embaixo do assento, dois números: “Ano 41.”' },
  ], { facts: [FactId.STONE_CHAIR] }),
  [PointId.MEMORY_SHARED_BENCH]: point('Banco gasto nas pontas', place(Prop.STONE_BENCH, 32, 22), [
    { text: 'O banco está gasto em dois lugares, um em cada ponta, como se sempre viessem duas pessoas. Embaixo do assento: “Z e D, Ano 35. Combinado: sempre deste lado.”' },
  ], { facts: [FactId.SHARED_BENCH] }),
  [PointId.GRAVE_ROSALINA]: headstone(AncestorId.ROSALINA, place(Prop.OLD_HEADSTONE, 10, 16), '“Andou de porta em porta, de noite, e nunca chegou de mãos vazias.” Embaixo do nome há uma cadeira gravada.', [FactId.MIDWIFE]),
  [PointId.GRAVE_ANACLETO]: headstone(AncestorId.ANACLETO, place(Prop.OLD_HEADSTONE, 10, 22), '“Fez a primeira no Ano 41. Não cobrou.”', [FactId.WOODWORKER]),
  [PointId.GRAVE_ZEFERINO]: headstone(AncestorId.ZEFERINO, place(Prop.OLD_HEADSTONE, 29, 16), 'Embaixo do nome há um remo e uma linha miúda: “O remo foi ela que me deu. Quero que fique comigo.”', [FactId.OAR_STONE, FactId.ROPE_HOUSE]),
  [PointId.GRAVE_DAMIANA]: headstone(AncestorId.DAMIANA, place(Prop.OLD_HEADSTONE, 33, 16), 'Embaixo do nome há uma balança de feira e uma linha: “Pesou as palavras melhor do que eu. Z.”', [FactId.SCALE_STONE, FactId.OAR_HOUSE]),
  [PointId.GRAVE_BELMIRA]: headstone(AncestorId.BELMIRA, place(Prop.ROUND_HEADSTONE, 6, 16), '“Lavou a roupa de todo mundo e nunca contou o que achou nos bolsos.”'),
  [PointId.GRAVE_HONORATO]: headstone(AncestorId.HONORATO, place(Prop.ROUND_HEADSTONE, 6, 22), '“Entregou tudo. Menos uma carta, que devolveu com um abraço.”'),
  [PointId.GRAVE_QUITERIA]: headstone(AncestorId.QUITERIA, place(Prop.OLD_HEADSTONE, 15, 22), '“Sempre cabe mais um.” Há uma colher gravada, e a borda dela está lisa de tanto dedo.', [FactId.POT_HOUSE]),
  [PointId.GRAVE_CELESTINA]: headstone(AncestorId.CELESTINA, place(Prop.ROUND_HEADSTONE, 18, 22), '“Remendou metade da vila. A outra metade ela ensinou a remendar.”', [FactId.POT_HOUSE]),
  [PointId.GRAVE_EULALIA]: headstone(AncestorId.EULALIA, place(Prop.ROUND_HEADSTONE, 26, 16), '“Fez as contas certas. Os descontos também.”', [FactId.ROPE_HOUSE]),
  [PointId.GRAVE_FIRMINO]: headstone(AncestorId.FIRMINO, place(Prop.OLD_HEADSTONE, 26, 28), '“Contava tão bem que ninguém perguntava se ele estava lá.”', [FactId.ROPE_HOUSE]),
  [PointId.GRAVE_TOME]: headstone(AncestorId.TOME, place(Prop.ROUND_HEADSTONE, 37, 16), '“Dizia que o rio não tem pressa e nunca chegou atrasado.” Um pedaço de corda foi amarrado na pedra. O nó é novo.', [FactId.OAR_HOUSE]),
  [PointId.GRAVE_ISIDORO]: headstone(AncestorId.ISIDORO, place(Prop.NEW_HEADSTONE, 30, 28), '“Tocou em todo casamento da vila. Errou em todos, no mesmo compasso. A gente já esperava, e sente falta.”'),
  [PointId.GRAVE_LEOPOLDINA]: headstone(AncestorId.LEOPOLDINA, place(Prop.NEW_HEADSTONE, 34, 28), '“Ensinou três gerações a ler. Se achar um erro nesta pedra, foi de propósito: ela pediu.” Você lê de novo. “Geraçoes” está sem o til.'),
  [PointId.GRAVE_OTILIA]: headstone(AncestorId.OTILIA, place(Prop.NEW_HEADSTONE, 14, 28), '“Plantou estas árvores sabendo que a sombra seria dos outros.” As flores em volta estão molhadas de hoje.', [FactId.GARDENER], [
    { when: { seasons: [WINTER] }, text: 'A neve cobriu o canteiro da Otília, mas alguém abriu um buraquinho para cada muda respirar. A jardineira plantou estas árvores sabendo que a sombra seria dos outros.' },
  ]),
  [PointId.GRAVE_TRAVELER]: point('Pedra sem nome', place(Prop.ROUND_HEADSTONE, 36, 9), [
    { text: '“Passou por aqui no Ano 19. Não deu tempo de perguntar o nome. Trouxe no bolso sementes de ipê.” A árvore ao lado floresce quando bem entende, sem consultar estação nenhuma.' },
  ], { facts: [FactId.SEED_TRAVELER] }),
  [PointId.MEMORY_WALL_BENCH]: restingPlace('Banco do mural', place(Prop.STONE_BENCH, 16, 12), [
    seen('Daqui se veem os nomes todos e, mais embaixo, os telhados. A vila parece caber na palma da mão. Os nomes, não.'),
    seen('As folhas caem em cima das pedras antigas e das novas, sem escolher.', { seasons: [AUTUMN] }),
    seen('Entre duas pedras nasceu uma flor que ninguém plantou. Alguém colocou três gravetos em volta, para ninguém pisar.', { seasons: [SPRING] }),
    seen('A luz baixa entra de lado e acende as letras, uma fileira por vez. Por alguns minutos dá para ler até as mais gastas.', { periods: [DUSK] }, MomentId.HILL_DUSK),
    seen('As lanternas do chão fazem rodinhas de luz. Entre uma e outra, os grilos cuidam do resto.', { periods: [NIGHT, LATE_NIGHT] }),
  ], ['Um passarinho pousa numa pedra, canta duas notas e vai contar para outro.', 'Você lê um nome em voz baixa. Não custou nada.', 'O vento vira uma folha, como quem procura a página.']),
  [PointId.MEMORY_TREE_BENCH]: restingPlace('Banco do lado do ipê', place(Prop.STONE_BENCH, 27, 12), [
    seen('Uma pétala amarela cai no banco. Depois outra. A árvore não tem pressa de ficar vazia.'),
    seen('O orvalho ainda está nas pedras. Cada nome tem uma gota pendurada na última letra.', { periods: [DAWN] }, MomentId.HILL_DAWN),
    seen('A neve parou em cima do banco e deixou um canto limpo. Você cabe nele certinho.', { seasons: [WINTER] }),
    seen('No escuro, o ipê é só um contorno e um cheiro. Já basta para saber que ele está ali.', { periods: [NIGHT, LATE_NIGHT] }),
    seen('Você pensa nas duas famílias que discordaram por tanto tempo de uma manhã de névoa. O banco delas fica logo ali, virado para o mesmo lado.', { finished: [CaseId.BANKS] }),
  ], ['Alguém deixou uma pedrinha branca no encosto. Você deixa onde está.', 'Uma abelha confere o ipê, flor por flor, com muita seriedade.', 'De longe, sobe da vila um cheiro de pão.']),
});
