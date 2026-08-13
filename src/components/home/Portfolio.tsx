import { useState } from 'react';
import { filtros, portfolioItens, type CategoriaPortfolio } from '../../data/portfolio';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';

function PortfolioCard({
  imagem,
  titulo,
  hidden,
}: {
  imagem: string;
  titulo: string;
  hidden: boolean;
}) {
  const { ref, visible } = useRevealOnScroll<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`portfolio-item ${visible ? 'visivel-anim' : ''} ${hidden ? 'oculto' : ''}`}
    >
      <div className="portfolio-img">
        <img src={imagem} alt={titulo} loading="lazy" />
        <div className="portfolio-overlay">
          <i className="fas fa-search-plus" />
          <p>{titulo}</p>
        </div>
      </div>
    </div>
  );
}

export function Portfolio() {
  const [filtroAtivo, setFiltroAtivo] = useState<'todos' | CategoriaPortfolio>('todos');

  return (
    <section className="portfolio" id="portfolio">
      <div className="container">
        <div className="section-header">
          <p className="section-tag">Nosso trabalho</p>
          <h2>Portfólio</h2>
          <p className="section-desc">Alguns dos projetos que realizamos com dedicação e cuidado.</p>
        </div>

        <div className="portfolio-filtros">
          {filtros.map((f) => (
            <button
              key={f.value}
              className={`filtro ${filtroAtivo === f.value ? 'ativo' : ''}`}
              onClick={() => setFiltroAtivo(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="portfolio-grid">
          {portfolioItens.map((item) => (
            <PortfolioCard
              key={item.titulo}
              imagem={item.imagem}
              titulo={item.titulo}
              hidden={filtroAtivo !== 'todos' && item.categoria !== filtroAtivo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
