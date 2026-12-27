const source = (author, title, year) => Object.freeze({ author, title, year });

export const SOURCES = Object.freeze({
  ANCHIETA: source('José de Anchieta', 'Carta de São Vicente', 1560),
  SELVAGEM: source('Couto de Magalhães', 'O Selvagem', 1876),
  SACI_CENTENNIAL: source('Andriolli Costa', 'O Saci centenário', 2021),
  MATINTA_IMAGES: source('Josebel Akel Fares', 'Imagens da Matinta Perera em contexto amazônico', 2007),
  MATINTA_WONDER: source('Andressa de Jesus Araújo Ramos', 'Maravilhoso e alteridade em narrativas da Matintaperera', 2019),
  CORPO_SECO_TALES: source('Marcelo Rodrigues Jardim', 'Além do mal, aquém do bem', 2006),
  CUCA_HISTORY: source('Marina Pelluci Duarte Mortoza', 'Cuca, the “Bogeywoman” of Brasil', 2018),
  IARA_LEGEND: source('Aryane T. da Silva Morais', 'A Lenda da Iara', 2024),
  BOTO_ECHOES: source('Socorro Viana de Almeida e Cleidiane Oliveira de Paula', 'Ecos da mitologia grega: a ressimbolização semiótica da lenda do boto', 2018),
  BOTO_MARAJO: source('Cristiane do Socorro Gonçalves Farias', 'O encantado malino: a face obscura do Boto', 2017),
  SOUTHERN_LEGENDS: source('João Simões Lopes Neto', 'Lendas do Sul', 1913),
  GOLD_AND_WATER: source('Atilio Bergamini Junior', 'Capitalismo como praga: Água funda, de Ruth Guimarães', 2024),
  FOLKLORE_CHARTER: source('Comissão Nacional de Folclore', 'Carta do Folclore Brasileiro', 1995),
});
