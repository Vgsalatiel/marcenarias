export interface Passo {
  titulo: string;
  descricao: string;
}

/** Etapas da seção "Como funciona". */
export const passos: Passo[] = [
  { titulo: 'Monte em 3D', descricao: 'Escolha o tipo, as medidas, o material e a cor no configurador.' },
  { titulo: 'Envie pelo WhatsApp', descricao: 'O resumo do projeto vai pronto na mensagem — sem formulário longo.' },
  { titulo: 'Aprove o orçamento', descricao: 'Ajustamos os detalhes com você e confirmamos as medidas no local.' },
  { titulo: 'Produção e instalação', descricao: 'Fabricamos na nossa oficina e instalamos o móvel pronto para uso.' },
];
