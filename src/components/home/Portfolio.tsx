import { useState } from 'react';
import { CATEGORIA_LABEL, filtros, portfolioItens, type CategoriaPortfolio } from '../../data/portfolio';

type Filtro = 'todos' | CategoriaPortfolio;

export function Portfolio() {
  const [filtroAtivo, setFiltroAtivo] = useState<Filtro>('todos');
  const filtrado = filtroAtivo !== 'todos';

  return (
    <section className="section" id="portfolio">
      <div className="container">
        <div className="portfolio-head">
          <div>
            <p className="section-tag">Portfólio</p>
            <h2 className="section-title">Projetos recentes</h2>
          </div>
          <div className="portfolio-filtros" role="group" aria-label="Filtrar projetos">
            {filtros.map((f) => (
              <button
                key={f.value}
                type="button"
                className={`filtro ${filtroAtivo === f.value ? 'ativo' : ''}`}
                aria-pressed={filtroAtivo === f.value}
                onClick={() => setFiltroAtivo(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sem filtro: mosaico com destaques nas pontas. Com filtro: grade simples. */}
        <div className={`portfolio-grid ${filtrado ? 'filtrado' : ''}`}>
          {portfolioItens.map((item) => {
            const oculto = filtrado && item.categoria !== filtroAtivo;
            const destaque = !filtrado && item.destaque;
            return (
              <figure
                key={item.titulo}
                className={`portfolio-item ${destaque ? 'destaque' : ''} ${oculto ? 'oculto' : ''}`}
              >
                <div className="portfolio-img">
                  <img src={item.imagem} alt={item.titulo} loading="lazy" />
                </div>
                <figcaption>
                  <span className="portfolio-titulo">{item.titulo}</span>
                  <span className="portfolio-cat">{CATEGORIA_LABEL[item.categoria]}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
