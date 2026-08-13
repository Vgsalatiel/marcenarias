import { whatsappLink } from '../../data/whatsapp';

export function WhatsappFloat() {
  return (
    <a
      href={whatsappLink()}
      className="whatsapp-float"
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
    >
      <i className="fab fa-whatsapp" />
    </a>
  );
}
