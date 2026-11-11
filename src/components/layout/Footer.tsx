import { SOCIAL_LINKS } from '../../data/social';
import { whatsappLink } from '../../data/whatsapp';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="nav-logo">
            <i className="fas fa-tree" />
            <span>Jeferson Marcenaria</span>
          </div>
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

        <div className="footer-links">
          <h4>Links Rápidos</h4>
          <ul>
            <li><a href="#inicio">Início</a></li>
            <li><a href="#sobre">Sobre</a></li>
            <li><a href="#servicos">Serviços</a></li>
            <li><a href="#portfolio">Portfólio</a></li>
            <li><a href="#contato">Contato</a></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Serviços</h4>
          <ul>
            <li><a href="#servicos">Móveis Planejados</a></li>
            <li><a href="#servicos">Portas e Janelas</a></li>
            <li><a href="#servicos">Restauração</a></li>
            <li><a href="#servicos">Deck e Pergolado</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 Jeferson Marcenaria. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
