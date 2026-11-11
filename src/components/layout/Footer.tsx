import { Link } from 'react-router-dom';
import { NOME_MARCA } from '../../data/marca';
import { SOCIAL_LINKS } from '../../data/social';
import { whatsappLink } from '../../data/whatsapp';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="nav-logo-text">{NOME_MARCA}</span>
          <p>Transformando madeira em arte e funcionalidade há mais de 15 anos.</p>
          <div className="social-links">
            {SOCIAL_LINKS.filter((s) => s.url).map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}>
                <i className={`fab ${s.icon}`} />
              </a>
            ))}
            <a href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <i className="fab fa-whatsapp" />
            </a>
          </div>
        </div>

        <nav aria-label="Rodapé" className="footer-nav">
          <Link to="/#servicos">Serviços</Link>
          <Link to="/#portfolio">Projetos</Link>
          <Link to="/3d">Configurador 3D</Link>
          <Link to="/#contato">Contato</Link>
        </nav>

        <p className="footer-bottom">&copy; 2026 {NOME_MARCA}. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
