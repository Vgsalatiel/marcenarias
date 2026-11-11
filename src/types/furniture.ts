export type TipoMovel = 'guarda-roupa' | 'armario' | 'estante';
export type TipoPortaGuarda = 'abrir' | 'deslizar';

export type MaterialTipo = 'MDF' | 'MDP' | 'Compensado';

export const MATERIAL_TIPOS: MaterialTipo[] = ['MDF', 'MDP', 'Compensado'];

export interface Cor {
  cor: string;
  nome: string;
}

export interface Paleta {
  id: string;
  nome: string;
  cores: Cor[];
}

export const PALETAS: Paleta[] = [
  {
    id: 'branco-madeira',
    nome: 'Branco + Madeira',
    cores: [
      { cor: '#FFFFFF', nome: 'Branco' },
      { cor: '#D6B27C', nome: 'Madeira Clara' },
      { cor: '#8B5E3C', nome: 'Madeira Escura' },
    ],
  },
  {
    id: 'bege-madeira',
    nome: 'Bege + Madeira',
    cores: [
      { cor: '#E8DED0', nome: 'Bege' },
      { cor: '#C8A97E', nome: 'Madeira Clara' },
      { cor: '#8A6848', nome: 'Madeira Média' },
      { cor: '#3F342A', nome: 'Marrom Escuro' },
    ],
  },
  {
    id: 'cinza-madeira',
    nome: 'Cinza + Madeira',
    cores: [
      { cor: '#F2F2F2', nome: 'Cinza Claro' },
      { cor: '#A8A8A8', nome: 'Cinza' },
      { cor: '#4A4A4A', nome: 'Cinza Escuro' },
      { cor: '#B8895B', nome: 'Madeira' },
    ],
  },
  {
    id: 'preto-madeira',
    nome: 'Preto + Madeira',
    cores: [
      { cor: '#111111', nome: 'Preto' },
      { cor: '#292929', nome: 'Grafite' },
      { cor: '#8B5E3C', nome: 'Madeira' },
      { cor: '#C49A6C', nome: 'Madeira Clara' },
    ],
  },
  {
    id: 'verde-madeira',
    nome: 'Verde + Madeira',
    cores: [
      { cor: '#536B50', nome: 'Verde Oliva' },
      { cor: '#D8D0C0', nome: 'Bege' },
      { cor: '#B58B5A', nome: 'Madeira' },
      { cor: '#F5F1E8', nome: 'Off-White' },
    ],
  },
  {
    id: 'tons-terrosos',
    nome: 'Tons Terrosos',
    cores: [
      { cor: '#A66A4C', nome: 'Terracota' },
      { cor: '#C8A27A', nome: 'Caramelo' },
      { cor: '#E3D2BD', nome: 'Areia' },
      { cor: '#4B382E', nome: 'Marrom' },
      { cor: '#F5F0E8', nome: 'Off-White' },
    ],
  },
];

export interface FurnitureConfig {
  tipo: TipoMovel | null;
  portas: number;
  tipoPortaGuarda: TipoPortaGuarda;
  gavetas: number;
  armarioCozinha: boolean;
  prateleiras: number;
  estanteComPorta: boolean;
  largura: number;
  altura: number;
  profundidade: number;
  materialTipo: MaterialTipo;
  paletaId: string;
  corHex: string;
  corNome: string;
}

export const CONFIG_INICIAL: FurnitureConfig = {
  tipo: null,
  portas: 2,
  tipoPortaGuarda: 'abrir',
  gavetas: 2,
  armarioCozinha: false,
  prateleiras: 4,
  estanteComPorta: false,
  largura: 200,
  altura: 220,
  profundidade: 60,
  materialTipo: 'MDF',
  paletaId: PALETAS[0].id,
  corHex: PALETAS[0].cores[0].cor,
  corNome: PALETAS[0].cores[0].nome,
};

export const TIPO_LABEL: Record<TipoMovel, string> = {
  'guarda-roupa': 'Guarda-Roupa',
  armario: 'Armário',
  estante: 'Estante',
};

export const DIM_LIMITS = {
  largura: { min: 40, max: 600 },
  altura: { min: 40, max: 350 },
  profundidade: { min: 20, max: 120 },
} as const;

export type RoomType = 'quarto' | 'cozinha' | 'sala';

export const ROOM_LABEL: Record<RoomType, string> = {
  quarto: 'Quarto',
  cozinha: 'Cozinha',
  sala: 'Sala',
};

/** Deduz um ambiente ilustrativo para o cenário 3D a partir do tipo de móvel escolhido. */
export function resolveRoom(config: FurnitureConfig): RoomType {
  if (config.tipo === 'guarda-roupa') return 'quarto';
  if (config.tipo === 'armario') return config.armarioCozinha ? 'cozinha' : 'sala';
  return 'sala';
}

/** Espessura padrão das placas (cm) — compartilhada entre a UI e a engine 3D. */
export const ESPESSURA_PLACA = 2.4;

/** Largura mínima de uma porta de abrir (cm). Abaixo disso a peça deixa de ser realista (e a geometria degenera). */
export const LARGURA_MIN_PORTA = 25;

/** Opções de nº de portas de abrir para cada tipo de móvel (estante usa sempre 2). */
const OPCOES_PORTAS: Record<'guarda-roupa' | 'armario', number[]> = {
  'guarda-roupa': [2, 3, 4, 5, 6],
  armario: [1, 2, 3, 4],
};

/**
 * Quantidades de porta que cabem na largura escolhida. Sempre devolve ao menos a menor
 * opção do tipo, mesmo que o móvel seja estreito demais para ela.
 */
export function opcoesPortas(tipo: 'guarda-roupa' | 'armario', largura: number): number[] {
  const opcoes = OPCOES_PORTAS[tipo];
  const vaoInterno = largura - ESPESSURA_PLACA * 2;
  const cabem = opcoes.filter((n) => vaoInterno / n >= LARGURA_MIN_PORTA);
  return cabem.length > 0 ? cabem : [opcoes[0]];
}

/** Ajusta campos dependentes (ex.: nº de portas × largura) para a configuração continuar coerente. */
export function normalizarConfig(config: FurnitureConfig): FurnitureConfig {
  if (config.tipo === 'guarda-roupa' && config.tipoPortaGuarda === 'deslizar') {
    // Portas deslizantes correm em 2 trilhos (frente/trás) — só existem em pares
    return config.portas === 2 ? config : { ...config, portas: 2 };
  }
  if (config.tipo === 'guarda-roupa' || config.tipo === 'armario') {
    const permitidas = opcoesPortas(config.tipo, config.largura);
    if (!permitidas.includes(config.portas)) {
      const maiorQueCabe = permitidas.filter((n) => n <= config.portas).pop() ?? permitidas[0];
      return { ...config, portas: maiorQueCabe };
    }
  }
  return config;
}
