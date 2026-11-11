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

  const invalido = (field: keyof FormState) => (invalidFields.has(field) ? 'invalido' : undefined);

  return (
    <section className="section" id="contato">
      <div className="container contato-inner">
        <div className="contato-info">
          <p className="section-tag">Fale conosco</p>
          <h2 className="section-title">Solicite um orçamento</h2>
          <p>Conte sobre o seu projeto. Respondemos em até 24 horas.</p>
          <ul className="contato-lista">
            <li>
              <i className="fab fa-whatsapp" aria-hidden="true" />
              <strong>WhatsApp</strong>
              <a href={whatsappLink()} target="_blank" rel="noreferrer">(11) 91694-4105</a>
            </li>
            <li>
              <i className="fas fa-map-marker-alt" aria-hidden="true" />
              <strong>Local</strong>
              <span>São Paulo – SP</span>
            </li>
            <li>
              <i className="fas fa-clock" aria-hidden="true" />
              <strong>Horário</strong>
              <span>Seg–Sex 8h–18h · Sáb 8h–12h</span>
            </li>
          </ul>
        </div>

        <form className="contato-form" onSubmit={handleSubmit} noValidate>
          <div className="form-linha">
            <label className="form-group">
              Nome
              <input
                type="text"
                placeholder="Seu nome completo"
                value={form.nome}
                onChange={(e) => setField('nome')(e.target.value)}
                className={invalido('nome')}
                aria-invalid={invalidFields.has('nome')}
                required
              />
            </label>
            <label className="form-group">
              Telefone
              <input
                type="tel"
                placeholder="(11) 99999-9999"
                value={form.telefone}
                onChange={(e) => setField('telefone')(e.target.value)}
              />
            </label>
          </div>
          <label className="form-group">
            E-mail
            <input
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => setField('email')(e.target.value)}
              className={invalido('email')}
              aria-invalid={invalidFields.has('email')}
              required
            />
          </label>
          <label className="form-group">
            Serviço
            <select value={form.servico} onChange={(e) => setField('servico')(e.target.value)}>
              <option value="" disabled>Selecione um serviço</option>
              {SERVICOS_OPCOES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="form-group">
            Mensagem
            <textarea
              rows={4}
              placeholder="Descreva seu projeto..."
              value={form.mensagem}
              onChange={(e) => setField('mensagem')(e.target.value)}
              className={invalido('mensagem')}
              aria-invalid={invalidFields.has('mensagem')}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            <i className="fas fa-paper-plane" aria-hidden="true" /> {submitting ? 'Enviando...' : 'Enviar mensagem'}
          </button>
          <p className={`form-success ${success ? 'visivel' : ''}`} role="status">
            Mensagem enviada com sucesso! Em breve entraremos em contato.
          </p>
        </form>
      </div>
    </section>
  );
}
