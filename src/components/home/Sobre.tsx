import { pexelsPhoto } from '../../data/pexels';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';

export function Sobre() {
  const img = useRevealOnScroll<HTMLDivElement>();
  const texto = useRevealOnScroll<HTMLDivElement>();

  return (
    <section className="sobre" id="sobre">
      <div className="container">
        <div ref={img.ref} className={`sobre-img ${img.visible ? 'visivel-anim' : ''}`}>
          <div className="sobre-img-inner">
            <img
              className="sobre-img-foto"
              src={pexelsPhoto(18947396)}
              alt="Marceneiro trabalhando a madeira na oficina"
              loading="lazy"
            />
            <div className="sobre-badge">
              <i className="fas fa-award" />
              <span>Qualidade Garantida</span>
            </div>
          </div>
        </div>

        <div ref={texto.ref} className={`sobre-texto ${texto.visible ? 'visivel-anim' : ''}`}>
          <p className="section-tag">Sobre nós</p>
          <h2>Paixão pelo trabalho <br />em madeira</h2>
          <p>
            Com mais de 15 anos de experiência, transformamos cada projeto em uma obra singular.
            Trabalhamos com madeiras nobres selecionadas, garantindo durabilidade, beleza e
            sustentabilidade em cada peça produzida.
          </p>
          <p>
            Nosso compromisso é com a satisfação total do cliente — do primeiro esboço até a
            entrega e instalação do móvel.
          </p>
          <ul className="sobre-lista">
            <li><i className="fas fa-check-circle" /> Madeiras de origem certificada</li>
            <li><i className="fas fa-check-circle" /> Projetos totalmente personalizados</li>
            <li><i className="fas fa-check-circle" /> Acabamento premium e detalhado</li>
            <li><i className="fas fa-check-circle" /> Entrega e instalação inclusa</li>
          </ul>
          <a href="#contato" className="btn-primary">Fale Conosco</a>
        </div>
      </div>
    </section>
  );
}
