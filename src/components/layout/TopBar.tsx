import { whatsappLink } from '../../data/whatsapp';

/** Faixa fina acima da navbar com os dados de contato mais procurados. */
export function TopBar() {
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <span>Atendemos toda a Grande São Paulo · Orçamento sem compromisso</span>
        <span>
          <a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp (11) 91694-4105</a>
          {' · '}Seg–Sex 8h–18h · Sáb 8h–12h
        </span>
      </div>
    </div>
  );
}
