/** Monta a URL de uma foto do Pexels (CDN images.pexels.com, uso livre — Pexels License). */
export function pexelsPhoto(id: number, width = 1200): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}
