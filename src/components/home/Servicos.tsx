import { servicos } from '../../data/servicos';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';

function ServicoCard({ icon, titulo, descricao }: { icon: string; titulo: string; descricao: string }) {
  const { ref, visible } = useRevealOnScroll<HTMLDivElement>();

  return (
    <div ref={ref} className={`servico-card ${visible ? 'visivel-anim' : ''}`}>
      <div className="servico-icon"><i className={`fas ${icon}`} /></div>
      <h3>{titulo}</h3>
      <p>{descricao}</p>
    </div>
  );
}

export function Servicos() {
  return (
    <section className="servicos" id="servicos">
      <div className="container">
        <div className="section-header">
          <p className="section-tag">O que fazemos</p>
          <h2>Nossos Serviços</h2>
          <p className="section-desc">
            Oferecemos soluções completas em marcenaria para residências, escritórios e comércios.
          </p>
        </div>
        <div className="servicos-grid">
          {servicos.map((s) => (
            <ServicoCard key={s.titulo} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
