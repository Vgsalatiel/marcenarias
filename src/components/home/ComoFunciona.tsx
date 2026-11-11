import { passos } from '../../data/processo';

export function ComoFunciona() {
  return (
    <section className="section section-alt" id="como-funciona">
      <div className="container">
        <div className="section-head">
          <p className="section-tag">Como funciona</p>
          <h2>Do primeiro clique ao móvel instalado</h2>
        </div>
        <ol className="passos">
          {passos.map((p, i) => (
            <li key={p.titulo} className="passo">
              <span className="passo-num" aria-hidden="true">{i + 1}</span>
              <h3>{p.titulo}</h3>
              <p>{p.descricao}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
