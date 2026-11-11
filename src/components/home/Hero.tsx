import { Link } from 'react-router-dom';
import { whatsappLink } from '../../data/whatsapp';

const CHECKS = [
  'Medidas exatas para o seu espaço',
  'Produção em oficina própria',
  'Instalação feita pela mesma equipe',
];

export function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="container hero-inner">
        <div className="hero-text">
          <span className="hero-badge">
            <i className="fas fa-star" aria-hidden="true" /> 5,0 de avaliação · 350+ projetos entregues
          </span>
          <h1>Seu móvel planejado, do projeto em <span>3D</span> à instalação.</h1>
          <p className="hero-sub">
            Monte o móvel no nosso configurador, receba o orçamento pelo WhatsApp e deixe a produção e a
            instalação com a gente.
          </p>
          <ul className="hero-checks">
            {CHECKS.map((c) => (
              <li key={c}><i className="fas fa-check" aria-hidden="true" />{c}</li>
            ))}
          </ul>
          <div className="hero-btns">
            <Link to="/3d" className="btn btn-primary">
              <i className="fas fa-cube" aria-hidden="true" /> Montar meu móvel em 3D
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn btn-outline">
              <i className="fab fa-whatsapp" aria-hidden="true" /> Falar no WhatsApp
            </a>
          </div>
        </div>

        <ConfigPreview />
      </div>
    </section>
  );
}

/** Ilustração estática do configurador — o cartão inteiro leva para /3d. */
function ConfigPreview() {
  return (
    <Link to="/3d" className="config-preview" aria-label="Abrir o configurador 3D">
      <div className="config-preview-bar">
        <span>Configurador 3D</span>
        <span>Guarda-roupa · Quarto</span>
      </div>
      <div className="config-preview-cena">
        <svg viewBox="0 0 220 200" width="210" aria-hidden="true">
          <path d="M40 30 L150 18 L190 34 L190 176 L80 188 L40 172 Z" fill="#E9E3D8" stroke="#7A6A58" strokeWidth="1.2" />
          <path d="M80 46 L190 34 L190 176 L80 188 Z" fill="#FBF8F3" stroke="#7A6A58" strokeWidth="1.2" />
          <path d="M135 40 L135 182" stroke="#7A6A58" strokeWidth="1.2" />
          <rect x="126" y="100" width="4" height="18" rx="1" fill="#8A3F17" />
          <rect x="140" y="98" width="4" height="18" rx="1" fill="#8A3F17" />
        </svg>
      </div>
      <div className="config-preview-body">
        <div className="config-preview-tipos">
          <span className="chip ativo">Guarda-roupa</span>
          <span className="chip">Armário</span>
          <span className="chip">Estante</span>
        </div>
        <div className="config-preview-dims">
          <div>Largura<strong>200 cm</strong></div>
          <div>Altura<strong>220 cm</strong></div>
          <div>Profund.<strong>60 cm</strong></div>
        </div>
        <div className="config-preview-cores">
          <span>Cor</span>
          <span className="swatch ativo" style={{ background: '#FFFFFF' }} />
          <span className="swatch" style={{ background: '#D6B27C' }} />
          <span className="swatch" style={{ background: '#8B5E3C' }} />
          <span className="swatch" style={{ background: '#536B50' }} />
        </div>
      </div>
    </Link>
  );
}
