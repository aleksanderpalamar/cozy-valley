import { FactId } from './factIds.js';

const leaf = (text, when = {}) => Object.freeze({ text, when });

export const LEDGER_LEAVES = Object.freeze([
  [leaf('Caderno um. A letra é apertada, para caber mais: “6h: arar, rendeu 12. 7h: regar, rendeu 9. 8h: café, rendeu 0. Amanhã: tomar o café andando.”')],
  [leaf('Caderno quatro. “Segunda: 14 horas, rendeu 131. Terça: 14 horas, rendeu 129. Onde foram parar os 2? Procurei nas contas até tarde.” Ao lado, bem pequeno: “Procurar também não rendeu.”')],
  [leaf('Caderno sete. “Domingo. 11h: capinar, rendeu 9. 12h: capinar, rendeu 10. 13h: alguém passou cantando na estrada. Perdi a conta. Comecei de novo.”')],
  [leaf('Caderno dez. “Somei o ano inteiro. Deu um número bonito. Conferi duas vezes e fiquei olhando para ele. Depois procurei para quem contar, e já era noite.”')],
  [leaf('Caderno doze. “15h: chuva, sem serviço. 16h: chuva. Vi a água descer pela janela. Rendeu” E aí nada. O número foi escrito e apagado tantas vezes que o papel furou.')],
  [
    leaf('Caderno catorze. As contas encolhem de uma folha para outra: “rendeu 5”, “rendeu 2”, “rendeu 1”. Depois param no meio de uma página. Num canto ele anotou: “O casaco velho ficou com o espantalho. Está no bolso.”'),
    leaf('Caderno catorze, o do Ano Seco. “9h: nada. 10h: nada. 11h: subi o morro.” Não há 12h. Na folha seguinte, em vez de conta, ele prendeu um raminho de capim. Ainda tem cheiro.', { facts: [FactId.DRY_YEAR] }),
  ],
  [leaf('Fim do caderno catorze: “Contei todas as horas e não me lembro de nenhuma.” Na contracapa há uma linha a lápis, mais nova: “Comecei o quinze. Nesse não entra conta, e ele não vai ficar em gaveta.”')],
].map(Object.freeze));
