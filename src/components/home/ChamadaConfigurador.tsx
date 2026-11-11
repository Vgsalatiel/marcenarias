import { Link } from 'react-router-dom';

/** Faixa de chamada para o configurador 3D, no fim da seção de depoimentos. */
export function ChamadaConfigurador() {
  return (
    <section className="cta-faixa-wrap" aria-label="Configurador 3D">
      <div className="container">
        <div className="cta-faixa">
          <div className="cta-faixa-texto">
            <h2>Pronto para ver o seu móvel em <span>3D</span>?</h2>
            <p>Leva poucos minutos e o orçamento sai direto pelo WhatsApp.</p>
          </div>
          <div className="cta-faixa-btns">
            <Link to="/3d" className="btn btn-light">
              <i className="fas fa-cube" aria-hidden="true" /> Abrir configurador 3D
            </Link>
            <Link to="/#contato" className="btn btn-outline-light">Prefiro conversar</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
