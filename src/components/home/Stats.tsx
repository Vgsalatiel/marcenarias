import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

interface StatDef {
  target: number;
  suffix: string;
  label: string;
}

const STATS: StatDef[] = [
  { target: 350, suffix: '+', label: 'Projetos Entregues' },
  { target: 15, suffix: '+', label: 'Anos de Experiência' },
  { target: 98, suffix: '%', label: 'Clientes Satisfeitos' },
  { target: 5, suffix: '★', label: 'Avaliação Média' },
];

function StatItem({ target, suffix, label }: StatDef) {
  const { ref, value } = useAnimatedCounter(target);

  return (
    <div className="stat-item">
      <span className="stat-number" ref={ref}>{value}</span>
      <span className="stat-plus">{suffix}</span>
      <p>{label}</p>
    </div>
  );
}

export function Stats() {
  return (
    <section className="stats">
      <div className="stats-container">
        {STATS.map((stat) => (
          <StatItem key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
}
