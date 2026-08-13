import { useState, type FormEvent } from 'react';
import { whatsappLink } from '../../data/whatsapp';

interface FormState {
  nome: string;
  telefone: string;
  email: string;
  servico: string;
  mensagem: string;
}

const EMPTY_FORM: FormState = { nome: '', telefone: '', email: '', servico: '', mensagem: '' };

const SERVICOS_OPCOES = [
  'Móveis Planejados',
  'Portas e Janelas',
  'Móveis Sob Medida',
  'Restauração',
  'Mobiliário Comercial',
  'Deck e Pergolado',
];

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function Contato() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [invalidFields, setInvalidFields] = useState<Set<keyof FormState>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const setField = (field: keyof FormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setInvalidFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextInvalid = new Set<keyof FormState>();
    if (!form.nome.trim()) nextInvalid.add('nome');
    if (!form.email.trim() || !isValidEmail(form.email.trim())) nextInvalid.add('email');
    if (!form.mensagem.trim()) nextInvalid.add('mensagem');

    if (nextInvalid.size > 0) {
      setInvalidFields(nextInvalid);
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setForm(EMPTY_FORM);
      setSubmitting(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 6000);
    }, 1200);
  };

  const borderStyle = (field: keyof FormState) =>
    invalidFields.has(field) ? { borderColor: '#c62828' } : undefined;

  return (
    <section className="contato" id="contato">
      <div className="container">
        <div className="contato-info">
          <p className="section-tag">Fale conosco</p>
          <h2>Solicite um Orçamento</h2>
          <p>Entre em contato e conte-nos sobre o seu projeto. Respondemos em até 24 horas.</p>
          <ul className="contato-lista">
            <li>
              <div className="contato-icon"><i className="fab fa-whatsapp" /></div>
              <div>
                <strong>WhatsApp</strong>
                <a href={whatsappLink()} target="_blank" rel="noreferrer">(11) 91694-4105</a>
              </div>
            </li>
            <li>
              <div className="contato-icon"><i className="fas fa-envelope" /></div>
              <div>
                <strong>E-mail</strong>
                <a href="mailto:contato@jefersonmarcenaria.com.br">contato@jefersonmarcenaria.com.br</a>
              </div>
            </li>
            <li>
              <div className="contato-icon"><i className="fas fa-map-marker-alt" /></div>
              <div>
                <strong>Localização</strong>
                <span>São Paulo – SP</span>
              </div>
            </li>
            <li>
              <div className="contato-icon"><i className="fas fa-clock" /></div>
              <div>
                <strong>Horário</strong>
                <span>Seg–Sex: 8h–18h | Sáb: 8h–12h</span>
              </div>
            </li>
          </ul>
        </div>

        <form className="contato-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <input
              type="text"
              placeholder="Seu nome completo"
              value={form.nome}
              onChange={(e) => setField('nome')(e.target.value)}
              style={borderStyle('nome')}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="tel"
              placeholder="(11) 99999-9999"
              value={form.telefone}
              onChange={(e) => setField('telefone')(e.target.value)}
            />
          </div>
          <div className="form-group">
            <input
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => setField('email')(e.target.value)}
              style={borderStyle('email')}
              required
            />
          </div>
          <div className="form-group">
            <select value={form.servico} onChange={(e) => setField('servico')(e.target.value)}>
              <option value="" disabled>Selecione um serviço</option>
              {SERVICOS_OPCOES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <textarea
              rows={4}
              placeholder="Descreva seu projeto..."
              value={form.mensagem}
              onChange={(e) => setField('mensagem')(e.target.value)}
              style={borderStyle('mensagem')}
              required
            />
          </div>
          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            <i className="fas fa-paper-plane" /> {submitting ? 'Enviando...' : 'Enviar Mensagem'}
          </button>
          <p className={`form-success ${success ? 'visivel' : ''}`}>
            Mensagem enviada com sucesso! Em breve entraremos em contato.
          </p>
        </form>
      </div>
    </section>
  );
}
