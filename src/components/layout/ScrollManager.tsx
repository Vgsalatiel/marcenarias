import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * O React Router não rola a página sozinho ao trocar de rota:
 * - com `#hash` (ex.: `/#servicos` vindo do configurador), rola até a seção, descontando a navbar fixa;
 * - sem hash, volta ao topo, em vez de herdar a posição de scroll da página anterior.
 */
export function ScrollManager() {
  // `key` muda a cada navegação: clicar de novo no mesmo link (/#servicos) também rola.
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    // Espera um frame para a página de destino estar renderizada antes de procurar a seção.
    const id = requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      const navbar = document.getElementById('navbar');
      const offset = (navbar?.offsetHeight ?? 0) + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, hash, key]);

  return null;
}
