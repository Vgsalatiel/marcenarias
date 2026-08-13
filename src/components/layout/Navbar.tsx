import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScrollNavbar } from '../../hooks/useScrollNavbar';

interface NavbarProps {
  variant: 'home' | 'configurador';
}

export function Navbar({ variant }: NavbarProps) {
  const scrolled = useScrollNavbar();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const isConfigurador = variant === 'configurador';

  return (
    <nav
      id="navbar"
      className={`navbar ${scrolled || isConfigurador ? 'scrolled' : ''}`}
    >
      <div className="nav-container">
        <div className="nav-logo">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'inherit' }}>
            <i className="fas fa-tree" />
            <span>Marcenaria</span>
          </Link>
        </div>

        <ul className={`nav-links ${open ? 'aberto' : ''}`}>
          {isConfigurador ? (
            <>
              <li><Link to="/" onClick={close}>Início</Link></li>
              <li><Link to="/#servicos" onClick={close}>Serviços</Link></li>
              <li><Link to="/#portfolio" onClick={close}>Portfólio</Link></li>
              <li><Link to="/#contato" className="btn-nav" onClick={close}>Orçamento</Link></li>
            </>
          ) : (
            <>
              <li><a href="#inicio" onClick={close}>Início</a></li>
              <li><a href="#sobre" onClick={close}>Sobre</a></li>
              <li><a href="#servicos" onClick={close}>Serviços</a></li>
              <li><a href="#portfolio" onClick={close}>Portfólio</a></li>
              <li>
                <Link to="/3d" onClick={close}>
                  <i className="fas fa-cube" style={{ fontSize: '.8rem' }} /> Visualizar 3D
                </Link>
              </li>
              <li><a href="#contato" className="btn-nav" onClick={close}>Contato</a></li>
            </>
          )}
        </ul>

        <button className="hamburger" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
