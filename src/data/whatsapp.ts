export const WHATSAPP_NUMBER = '5511916944105';

/** Monta um link wa.me, opcionalmente com uma mensagem pré-preenchida. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
