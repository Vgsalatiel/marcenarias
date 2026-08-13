export interface Depoimento {
  texto: string;
  autor: string;
  avatar: string;
  contexto: string;
}

export const depoimentos: Depoimento[] = [
  {
    texto: 'Ficou exatamente como eu sonhei. A cozinha planejada é linda, o acabamento é impecável e o prazo foi cumprido. Recomendo demais!',
    autor: 'Ana Maria',
    avatar: 'AM',
    contexto: 'Cliente - Cozinha Planejada',
  },
  {
    texto: 'Restauraram um armário antigo da minha avó. Ficou novo e o carinho que tiveram com a peça foi emocionante. Serviço de alta qualidade!',
    autor: 'Roberto Costa',
    avatar: 'RC',
    contexto: 'Cliente - Restauração',
  },
  {
    texto: 'O deck ficou incrível! Transformou completamente a área externa da minha casa. Profissionalismo do início ao fim. Com certeza voltarei!',
    autor: 'Juliana Santos',
    avatar: 'JS',
    contexto: 'Cliente - Deck Externo',
  },
];
