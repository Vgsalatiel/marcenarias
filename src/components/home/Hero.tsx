export function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero-overlay" />
      <div className="hero-content">
        <p className="hero-tag">Artesanato em Madeira</p>
        <h1>
          Transformamos madeira<br />
          em <span>arte e funcionalidade</span>
        </h1>
        <p className="hero-sub">
          Móveis planejados e peças únicas feitas com dedicação, precisão e amor pelo ofício.
        </p>
        <div className="hero-btns">
          <a href="#portfolio" className="btn-primary">Ver Portfólio</a>
          <a href="#contato" className="btn-secondary">Solicitar Orçamento</a>
        </div>
      </div>
      <div className="hero-scroll">
        <span />
      </div>
    </section>
  );
}
