import { depoimentos } from '../../data/depoimentos';
import { useTestimonialSlider } from '../../hooks/useTestimonialSlider';

export function Depoimentos() {
  const { current, goTo } = useTestimonialSlider(depoimentos.length);

  return (
    <section className="depoimentos">
      <div className="container">
        <div className="section-header">
          <p className="section-tag">Clientes</p>
          <h2>O que dizem sobre nós</h2>
        </div>

        <div className="depoimentos-slider">
          {depoimentos.map((d, i) => (
            <div key={d.autor} className={`depoimento-card ${i === current ? 'ativo' : ''}`}>
              <div className="stars">
                <i className="fas fa-star" /><i className="fas fa-star" /><i className="fas fa-star" />
                <i className="fas fa-star" /><i className="fas fa-star" />
              </div>
              <p>&quot;{d.texto}&quot;</p>
              <div className="depoimento-autor">
                <div className="autor-avatar">{d.avatar}</div>
                <div>
                  <strong>{d.autor}</strong>
                  <span>{d.contexto}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="slider-dots">
          {depoimentos.map((d, i) => (
            <button
              type="button"
              key={d.autor}
              className={`dot ${i === current ? 'ativo' : ''}`}
              aria-label={`Ver depoimento de ${d.autor}`}
              aria-current={i === current}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
