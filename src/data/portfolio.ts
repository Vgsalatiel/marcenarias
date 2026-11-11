import { pexelsPhoto } from './pexels';

export type CategoriaPortfolio = 'moveis' | 'cozinha' | 'externo';

export interface PortfolioItem {
  categoria: CategoriaPortfolio;
  titulo: string;
  imagem: string;
  /**
   * Ocupa duas linhas no mosaico (só sem filtro). A ordem do array importa: com 4 colunas,
   * os destaques nas posições 0 e 3 ficam nas pontas e os outros quatro formam um 2×2 no meio.
   */
  destaque?: boolean;
}

export const portfolioItens: PortfolioItem[] = [
  { categoria: 'cozinha', titulo: 'Cozinha Planejada', imagem: pexelsPhoto(100575), destaque: true },
  { categoria: 'moveis', titulo: 'Armário Embutido', imagem: pexelsPhoto(19050707) },
  { categoria: 'externo', titulo: 'Deck Externo', imagem: pexelsPhoto(10847167) },
  { categoria: 'externo', titulo: 'Pergolado', imagem: pexelsPhoto(36410012), destaque: true },
  { categoria: 'moveis', titulo: 'Mesa de Jantar', imagem: pexelsPhoto(534172) },
  { categoria: 'cozinha', titulo: 'Bancada Gourmet', imagem: pexelsPhoto(7167993) },
];

export const CATEGORIA_LABEL: Record<CategoriaPortfolio, string> = {
  moveis: 'Móveis',
  cozinha: 'Cozinhas',
  externo: 'Externos',
};

export const filtros: { label: string; value: 'todos' | CategoriaPortfolio }[] = [
  { label: 'Todos', value: 'todos' },
  { label: 'Móveis', value: 'moveis' },
  { label: 'Cozinhas', value: 'cozinha' },
  { label: 'Externos', value: 'externo' },
];
