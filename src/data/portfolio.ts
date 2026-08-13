import { pexelsPhoto } from './pexels';

export type CategoriaPortfolio = 'moveis' | 'cozinha' | 'externo';

export interface PortfolioItem {
  categoria: CategoriaPortfolio;
  titulo: string;
  imagem: string;
}

export const portfolioItens: PortfolioItem[] = [
  { categoria: 'cozinha', titulo: 'Cozinha Planejada', imagem: pexelsPhoto(100575) },
  { categoria: 'moveis', titulo: 'Armário Embutido', imagem: pexelsPhoto(19050707) },
  { categoria: 'externo', titulo: 'Deck Externo', imagem: pexelsPhoto(10847167) },
  { categoria: 'moveis', titulo: 'Mesa de Jantar', imagem: pexelsPhoto(534172) },
  { categoria: 'cozinha', titulo: 'Bancada Gourmet', imagem: pexelsPhoto(7167993) },
  { categoria: 'externo', titulo: 'Pergolado', imagem: pexelsPhoto(36410012) },
];

export const filtros: { label: string; value: 'todos' | CategoriaPortfolio }[] = [
  { label: 'Todos', value: 'todos' },
  { label: 'Móveis', value: 'moveis' },
  { label: 'Cozinhas', value: 'cozinha' },
  { label: 'Externos', value: 'externo' },
];
