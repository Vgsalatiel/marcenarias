import { useEffect, useRef, useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { TopBar } from '../components/layout/TopBar';
import { WhatsappFloat } from '../components/layout/WhatsappFloat';
import { whatsappLink } from '../data/whatsapp';
import { FurnitureEngine } from '../three/furnitureEngine';
import {
  CONFIG_INICIAL,
  DIM_LIMITS,
  MATERIAL_TIPOS,
  normalizarConfig,
  opcoesPortas,
  PALETAS,
  resolveRoom,
  ROOM_LABEL,
  TIPO_LABEL,
  type FurnitureConfig,
  type MaterialTipo,
  type Paleta,
  type TipoMovel,
} from '../types/furniture';
import '../styles/configurator.css';

const TIPOS: { tipo: TipoMovel; icon: string; label: string }[] = [
  { tipo: 'guarda-roupa', icon: 'fa-door-closed', label: 'Guarda-Roupa' },
  { tipo: 'armario', icon: 'fa-box-open', label: 'Armário' },
  { tipo: 'estante', icon: 'fa-align-justify', label: 'Estante' },
];

const MATERIAL_TIPO_ICON: Record<MaterialTipo, string> = {
  MDF: 'fa-layer-group',
  MDP: 'fa-cubes',
  Compensado: 'fa-clone',
};

function sliderFill(value: number, min: number, max: number) {
  const pct = ((value - min) / (max - min)) * 100;
  return { background: `linear-gradient(to right, #E0A47A ${pct}%, rgba(255,255,255,.15) ${pct}%)` };
}

/** Swatches muito claros precisam de uma borda sutil pra não se perderem no fundo escuro do painel. */
function corClara(hex: string): boolean {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.8;
}

export function Configurador() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FurnitureEngine | null>(null);

  const [config, setConfig] = useState<FurnitureConfig>(CONFIG_INICIAL);
  const [gerado, setGerado] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [portasAbertas, setPortasAbertas] = useState(false);
  /** Última configuração enviada à engine — evita reconstruir a cena sem necessidade. */
  const configRenderizadaRef = useRef<FurnitureConfig | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new FurnitureEngine();
    engine.mount(canvasRef.current);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
      configRenderizadaRef.current = null;
    };
  }, []);

  // Depois da primeira geração, qualquer mudança na configuração atualiza o 3D na hora,
  // mantendo o modelo sempre igual ao resumo e à mensagem de orçamento.
  useEffect(() => {
    if (!gerado || !engineRef.current || configRenderizadaRef.current === config) return;
    engineRef.current.build(config, { manterCamera: true });
    configRenderizadaRef.current = config;
    setPortasAbertas(false);
  }, [config, gerado]);

  /** Toda alteração passa por normalizarConfig para manter campos dependentes coerentes. */
  const mudar = (fn: (prev: FurnitureConfig) => FurnitureConfig) => {
    setConfig((prev) => normalizarConfig(fn(prev)));
  };

  const update = <K extends keyof FurnitureConfig>(key: K, value: FurnitureConfig[K]) => {
    mudar((prev) => ({ ...prev, [key]: value }));
  };

  const selecionarTipo = (tipo: TipoMovel) => {
    mudar((prev) => ({ ...prev, tipo }));
  };

  const selecionarPaleta = (paleta: Paleta) => {
    mudar((prev) => ({
      ...prev,
      paletaId: paleta.id,
      corHex: paleta.cores[0].cor,
      corNome: paleta.cores[0].nome,
    }));
  };

  const paletaAtual = PALETAS.find((p) => p.id === config.paletaId) ?? PALETAS[0];

  const gerar = () => {
    if (!engineRef.current) return;
    engineRef.current.build(config);
    configRenderizadaRef.current = config;
    setGerado(true);
    setPortasAbertas(false);
  };

  const resetarCamera = () => engineRef.current?.resetCamera(config);

  const toggleWireframe = () => {
    const next = engineRef.current?.toggleWireframe() ?? false;
    setWireframe(next);
  };

  const toggleDoors = () => {
    const next = engineRef.current?.toggleDoors() ?? false;
    setPortasAbertas(next);
  };

  const resumo = buildResumo(config);

  return (
    <div className="page-3d">
      <TopBar />
      <Navbar variant="configurador" />

      <div className="hero-compact">
        <div className="hero-compact-content">
          <p className="section-tag">Configurador Interativo</p>
          <h1>Visualize seu <span>móvel em 3D</span></h1>
          <p>Configure as dimensões e características do seu futuro móvel e veja o resultado em tempo real.</p>
        </div>
      </div>

      <main className="configurador-app">
        <aside className="config-painel">
          <div className="config-step">
            <h2><span className="step-num">1</span> Tipo de Móvel</h2>
            <div className="tipo-grid">
              {TIPOS.map((t) => (
                <button
                  key={t.tipo}
                  className={`tipo-btn ${config.tipo === t.tipo ? 'ativo' : ''}`}
                  onClick={() => selecionarTipo(t.tipo)}
                >
                  <i className={`fas ${t.icon}`} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`config-step ${config.tipo ? '' : 'oculto'}`}>
            <h2><span className="step-num">2</span> Características</h2>
            <div className="opcoes-form">
              {config.tipo === 'guarda-roupa' && (
                <>
                  <SelectField
                    label="Tipo de Porta"
                    value={config.tipoPortaGuarda}
                    options={[
                      { value: 'abrir', label: 'Portas de Abrir' },
                      { value: 'deslizar', label: 'Portas Deslizantes' },
                    ]}
                    onChange={(v) => update('tipoPortaGuarda', v as FurnitureConfig['tipoPortaGuarda'])}
                  />
                  {config.tipoPortaGuarda === 'abrir' && (
                    <SelectField
                      label="Número de Portas"
                      value={config.portas}
                      options={opcoesPortas('guarda-roupa', config.largura)}
                      onChange={(v) => update('portas', Number(v))}
                    />
                  )}
                  <SelectField
                    label="Número de Gavetas"
                    value={config.gavetas}
                    options={[0, 1, 2, 3, 4, 5, 6]}
                    onChange={(v) => update('gavetas', Number(v))}
                  />
                </>
              )}

              {config.tipo === 'armario' && (
                <>
                  <SelectField
                    label="Número de Portas"
                    value={config.portas}
                    options={opcoesPortas('armario', config.largura)}
                    onChange={(v) => update('portas', Number(v))}
                  />
                  <ToggleField
                    label="Armário de Cozinha?"
                    checked={config.armarioCozinha}
                    onChange={(v) => update('armarioCozinha', v)}
                  />
                </>
              )}

              {config.tipo === 'estante' && (
                <>
                  <SelectField
                    label="Número de Prateleiras"
                    value={config.prateleiras}
                    options={[2, 3, 4, 5, 6, 7, 8]}
                    onChange={(v) => update('prateleiras', Number(v))}
                  />
                  <ToggleField
                    label="Terá Porta?"
                    checked={config.estanteComPorta}
                    onChange={(v) => update('estanteComPorta', v)}
                  />
                </>
              )}
            </div>
          </div>

          <div className={`config-step ${config.tipo ? '' : 'oculto'}`}>
            <h2><span className="step-num">3</span> Dimensões (cm)</h2>
            <div className="dim-grid">
              <DimField
                label="Largura"
                icon="fa-arrows-left-right"
                value={config.largura}
                {...DIM_LIMITS.largura}
                onChange={(v) => update('largura', v)}
              />
              <DimField
                label="Altura"
                icon="fa-arrows-up-down"
                value={config.altura}
                {...DIM_LIMITS.altura}
                onChange={(v) => update('altura', v)}
              />
              <DimField
                label="Profundidade"
                icon="fa-cube"
                value={config.profundidade}
                {...DIM_LIMITS.profundidade}
                onChange={(v) => update('profundidade', v)}
              />
            </div>
          </div>

          <div className={`config-step ${config.tipo ? '' : 'oculto'}`}>
            <h2><span className="step-num">4</span> Material</h2>

            <div className="opcao-field">
              <label>Tipo de Material</label>
            </div>
            <div className="tipo-grid" style={{ marginBottom: 20 }}>
              {MATERIAL_TIPOS.map((tipoMat) => (
                <button
                  key={tipoMat}
                  className={`tipo-btn ${config.materialTipo === tipoMat ? 'ativo' : ''}`}
                  onClick={() => update('materialTipo', tipoMat)}
                >
                  <i className={`fas ${MATERIAL_TIPO_ICON[tipoMat]}`} />
                  <span>{tipoMat}</span>
                </button>
              ))}
            </div>

            <div className="opcao-field">
              <label>Paleta de Cores</label>
            </div>
            <div className="paleta-grid">
              {PALETAS.map((paleta) => (
                <button
                  key={paleta.id}
                  className={`paleta-btn ${config.paletaId === paleta.id ? 'ativo' : ''}`}
                  onClick={() => selecionarPaleta(paleta)}
                >
                  <span className="paleta-swatches">
                    {paleta.cores.map((c) => (
                      <span
                        key={c.cor}
                        className="paleta-swatch"
                        style={{ background: c.cor, borderColor: corClara(c.cor) ? '#ccc' : undefined }}
                      />
                    ))}
                  </span>
                  {paleta.nome}
                </button>
              ))}
            </div>

            <div className="opcao-field" style={{ marginTop: 16, marginBottom: 8 }}>
              <label>Cor</label>
            </div>
            <div className="material-grid">
              {paletaAtual.cores.map((c) => (
                <button
                  key={c.nome}
                  className={`mat-btn ${config.corHex === c.cor ? 'ativo' : ''}`}
                  onClick={() => mudar((prev) => ({ ...prev, corHex: c.cor, corNome: c.nome }))}
                >
                  <span className="mat-cor" style={{ background: c.cor, border: corClara(c.cor) ? '1px solid #ccc' : undefined }} />
                  {c.nome}
                </button>
              ))}
            </div>
          </div>

          <button className={`btn-gerar ${config.tipo ? '' : 'oculto'}`} onClick={gerar}>
            <i className="fas fa-rotate" /> {gerado ? 'Recentralizar Visualização' : 'Gerar Visualização 3D'}
          </button>

          <div className={`resumo-card ${gerado ? '' : 'oculto'}`}>
            <h3><i className="fas fa-list-check" /> Resumo do Projeto</h3>
            <ul>
              {resumo.map(([k, v]) => (
                <li key={k}><span>{k}</span><strong>{v}</strong></li>
              ))}
            </ul>
            <a
              href={whatsappLink(buildOrcamentoMessage(resumo))}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-full"
              style={{ marginTop: 16 }}
            >
              <i className="fab fa-whatsapp" /> Solicitar Orçamento
            </a>
          </div>
        </aside>

        <div className="viewer-painel">
          <div className="viewer-toolbar">
            <button className="tool-btn" title="Resetar câmera" onClick={resetarCamera}>
              <i className="fas fa-arrows-to-dot" />
            </button>
            <button className={`tool-btn ${wireframe ? 'ativo' : ''}`} title="Wireframe" onClick={toggleWireframe}>
              <i className="fas fa-border-all" />
            </button>
            <button className={`tool-btn ${portasAbertas ? 'ativo' : ''}`} title="Abrir/fechar portas" onClick={toggleDoors}>
              <i className="fas fa-door-open" />
            </button>
            <span className="tool-hint"><i className="fas fa-mouse" /> Arraste para girar · Scroll para zoom</span>
          </div>

          <canvas id="canvas3d" ref={canvasRef} />

          {!gerado && (
            <div className="viewer-placeholder">
              <div className="placeholder-icon"><i className="fas fa-cube" /></div>
              <p>Configure o móvel ao lado<br />e clique em <strong>Gerar Visualização 3D</strong></p>
            </div>
          )}

          {gerado && config.tipo && (
            <div className="viewer-legenda">
              <span><i className="fas fa-info-circle" /> {TIPO_LABEL[config.tipo]} · {ROOM_LABEL[resolveRoom(config)]}</span>
              <span>{config.largura} × {config.altura} × {config.profundidade} cm</span>
            </div>
          )}
        </div>
      </main>

      <WhatsappFloat />
    </div>
  );
}

function buildResumo(config: FurnitureConfig): [string, string | number][] {
  if (!config.tipo) return [];

  const paleta = PALETAS.find((p) => p.id === config.paletaId);

  const base: [string, string | number][] = [
    ['Tipo', TIPO_LABEL[config.tipo]],
    ['Dimensões', `${config.largura} × ${config.altura} × ${config.profundidade} cm`],
    ['Material', config.materialTipo],
    ['Paleta', paleta?.nome ?? ''],
    ['Cor', config.corNome],
  ];

  if (config.tipo === 'guarda-roupa') {
    base.push(['Portas', config.portas]);
    base.push(['Tipo de porta', config.tipoPortaGuarda === 'abrir' ? 'De Abrir' : 'Deslizante']);
    base.push(['Gavetas', config.gavetas]);
  } else if (config.tipo === 'armario') {
    base.push(['Portas', config.portas]);
    base.push(['Armário de cozinha', config.armarioCozinha ? 'Sim' : 'Não']);
  } else if (config.tipo === 'estante') {
    base.push(['Prateleiras', config.prateleiras]);
    base.push(['Com porta', config.estanteComPorta ? 'Sim' : 'Não']);
  }

  return base;
}

function buildOrcamentoMessage(resumo: [string, string | number][]): string {
  const linhas = resumo.map(([label, value]) => `${label}: ${value}`).join('\n');
  return `Olá! Gostaria de saber o valor do:\n\n${linhas}`;
}

interface SelectFieldProps<T extends string | number> {
  label: string;
  value: T;
  options: T[] | { value: T; label: string }[];
  onChange: (value: string) => void;
}

function SelectField<T extends string | number>({ label, value, options, onChange }: SelectFieldProps<T>) {
  return (
    <div className="opcao-field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => {
          const isObj = typeof opt === 'object';
          const optValue = isObj ? opt.value : opt;
          const optLabel = isObj ? opt.label : opt;
          return (
            <option key={String(optValue)} value={optValue}>{optLabel}</option>
          );
        })}
      </select>
    </div>
  );
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="opcao-field">
      <label className="toggle-wrap">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="toggle-track" />
        <span className="toggle-label">{label}</span>
      </label>
    </div>
  );
}

function DimField({
  label,
  icon,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  icon: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  // O campo numérico guarda o texto digitado como rascunho e só aplica (com clamp) ao sair do
  // campo ou apertar Enter — senão digitar "150" viraria 40 → 405 → 600 a cada tecla.
  const [rascunho, setRascunho] = useState<string | null>(null);

  const confirmar = () => {
    if (rascunho === null) return;
    const n = Number(rascunho.replace(',', '.'));
    if (rascunho.trim() !== '' && Number.isFinite(n)) onChange(clamp(Math.round(n)));
    setRascunho(null);
  };

  return (
    <div className="dim-field">
      <label><i className={`fas ${icon}`} /> {label}</label>
      <div className="dim-input-wrap">
        <input
          type="number"
          value={rascunho ?? value}
          min={min}
          max={max}
          onChange={(e) => setRascunho(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirmar();
            if (e.key === 'Escape') setRascunho(null);
          }}
        />
        <span>cm</span>
      </div>
      <input
        type="range"
        className="slider-dim"
        min={min}
        max={max}
        value={value}
        style={sliderFill(value, min, max)}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
      />
    </div>
  );
}
