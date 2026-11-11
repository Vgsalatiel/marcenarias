import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

interface StatDef {
  target: number;
  label: string;
  format: (value: number) => string;
}

const STATS: StatDef[] = [
  { target: 350, label: 'projetos entregues', format: (v) => `${v}+` },
  { target: 15, label: 'anos de experiência', format: (v) => `${v}+` },
  { target: 98, label: 'clientes satisfeitos', format: (v) => `${v}%` },
  { target: 5, label: 'avaliação média', format: (v) => `${v},0 ★` },
];

function StatItem({ target, label, format }: StatDef) {
  const { ref, value } = useAnimatedCounter(target);

  return (
    <div>
      <p className="stat-number">
        <span ref={ref} aria-hidden="true">{format(value)}</span>
        {/* Leitores de tela leem o valor final, não a contagem animada */}
        <span className="sr-only">{format(target)}</span>
      </p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

export function Stats() {
  return (
    <section className="stats" aria-label="Números">
      <div className="container stats-grid">
        {STATS.map((stat) => (
          <StatItem key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
}
