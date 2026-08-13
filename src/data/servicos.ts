export interface Servico {
  icon: string;
  titulo: string;
  descricao: string;
}

export const servicos: Servico[] = [
  {
    icon: 'fa-couch',
    titulo: 'Móveis Planejados',
    descricao: 'Cozinhas, quartos, salas e banheiros projetados sob medida para o seu espaço e estilo de vida.',
  },
  {
    icon: 'fa-door-open',
    titulo: 'Portas e Janelas',
    descricao: 'Fabricação e instalação de portas, janelas e esquadrias em madeira maciça ou compensada.',
  },
  {
    icon: 'fa-bed',
    titulo: 'Móveis Sob Medida',
    descricao: 'Mesas, cadeiras, gaveteiros, armários e toda peça especial que sua casa merece.',
  },
  {
    icon: 'fa-tools',
    titulo: 'Restauração',
    descricao: 'Recuperamos móveis antigos com técnicas tradicionais, preservando história e valor afetivo.',
  },
  {
    icon: 'fa-store',
    titulo: 'Mobiliário Comercial',
    descricao: 'Balcões, prateleiras e ambientes completos para lojas, restaurantes e escritórios.',
  },
  {
    icon: 'fa-tree',
    titulo: 'Deck e Pergolado',
    descricao: 'Decks, pergolados e estruturas externas em madeira tratada para áreas de lazer.',
  },
];
