import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NOME_MARCA } from '../../data/marca';
import { useScrollNavbar } from '../../hooks/useScrollNavbar';

interface NavbarProps {
  variant: 'home' | 'configurador';
}

const LINKS = [
  { to: '/#servicos', label: 'Serviços' },
  { to: '/#como-funciona', label: 'Como funciona' },
  { to: '/#portfolio', label: 'Projetos' },
  { to: '/#depoimentos', label: 'Clientes' },
];

/**
 * Os links usam `/#secao` nas duas páginas: o ScrollManager rola até a seção,
 * tanto vindo do configurador quanto já estando na Home.
 */
export function Navbar({ variant }: NavbarProps) {
  const scrolled = useScrollNavbar(10);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav id="navbar" className={`navbar ${scrolled ? 'scrolled' : ''}`} aria-label="Principal">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={close}>
          <span className="nav-logo-mark" aria-hidden="true"><i className="fas fa-tree" /></span>
          <span className="nav-logo-text">{NOME_MARCA}</span>
        </Link>

        <div id="menu-principal" className={`nav-menu ${open ? 'aberto' : ''}`}>
          <ul className="nav-links">
            {LINKS.map((l) => (
              <li key={l.to}><Link to={l.to} onClick={close}>{l.label}</Link></li>
            ))}
          </ul>
          <div className="nav-actions">
            <Link
              to="/3d"
              className="btn btn-outline btn-sm"
              aria-current={variant === 'configurador' ? 'page' : undefined}
              onClick={close}
            >
              Configurador 3D
            </Link>
            <Link to="/#contato" className="btn btn-primary btn-sm" onClick={close}>Pedir orçamento</Link>
          </div>
        </div>

        <button
          type="button"
          className="hamburger"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
