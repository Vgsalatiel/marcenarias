import { depoimentos } from '../../data/depoimentos';

export function Depoimentos() {
  return (
    <section className="section section-alt" id="depoimentos">
      <div className="container">
        <div className="section-head">
          <p className="section-tag">Clientes</p>
          <h2>O que dizem sobre nós</h2>
        </div>

        <div className="depoimentos-grid">
          {depoimentos.map((d) => (
            <figure key={d.autor} className="depoimento-card">
              <span className="stars" role="img" aria-label="5 de 5 estrelas">★★★★★</span>
              <blockquote>“{d.texto}”</blockquote>
              <figcaption className="depoimento-autor">
                <span className="autor-avatar" aria-hidden="true">{d.avatar}</span>
                <span>
                  <strong>{d.autor}</strong>
                  <span>{d.contexto.replace('Cliente - ', '')}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
