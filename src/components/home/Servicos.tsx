import { servicos } from '../../data/servicos';

export function Servicos() {
  return (
    <section className="section" id="servicos">
      <div className="container">
        <div className="section-head">
          <p className="section-tag">O que fazemos</p>
          <h2>Soluções completas em marcenaria</h2>
        </div>
        <div className="servicos-grid">
          {servicos.map((s) => (
            <article key={s.titulo} className="servico-card">
              <span className="servico-icon" aria-hidden="true"><i className={`fas ${s.icon}`} /></span>
              <h3>{s.titulo}</h3>
              <p>{s.descricao}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
