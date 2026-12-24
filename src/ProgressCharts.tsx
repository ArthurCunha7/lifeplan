// src/ProgressCharts.tsx — gráficos de progressão de carga: tela geral (sobrepor/separado),
// folha de um exercício e card da Início.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  corteDoPeriodo, gravarCfg, lerCfg, listar, nomeDe, resolver, serieDe, useProgresso, valorDe,
  type Aliases, type ConfigProg, type Metric, type ProgressStore,
} from './workoutProgress';

const CORES = ['var(--accent)', 'var(--success)', 'var(--warning)', '#C58BFF'];
const METRICAS: [Metric, string][] = [['carga', 'Carga'], ['1rm', '1RM est.'], ['volume', 'Volume']];
const PERIODOS: [ConfigProg['period'], string][] = [['4s', '4 sem'], ['3m', '3 meses'], ['6m', '6 meses'], ['tudo', 'Tudo']];
const fmt = (n: number) => (Math.round(n * 10) / 10).toLocaleString('pt-BR');
const fmtData = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const t = (d: string) => new Date(d + 'T12:00:00').getTime();
const unidade = (m: Metric) => (m === 'volume' ? '' : ' kg');

const card: CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 22, backdropFilter: 'var(--blur)', WebkitBackdropFilter: 'var(--blur)', padding: 16 };
const btnBase: CSSProperties = { minHeight: 48, borderRadius: 24, fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', padding: '0 18px' };
const primario: CSSProperties = { ...btnBase, border: 'none', background: 'var(--accent-fill)', color: 'var(--on-accent)' };
const contorno: CSSProperties = { ...btnBase, border: '1px solid var(--border)', background: 'none', color: 'var(--text)', fontWeight: 600 };

function Chip({ on, children, onClick, flex, color }: { on?: boolean; children: ReactNode; onClick?: () => void; flex?: boolean; color?: string }) {
  return (
    <button aria-pressed={!!on} onClick={onClick}
      style={{ flex: flex ? 1 : 'none', minWidth: 0, minHeight: 44, padding: flex ? '0 6px' : '0 16px', borderRadius: 22, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        border: `1px solid ${on ? (color || 'var(--accent)') : 'var(--border)'}`, background: on ? 'var(--accent-soft)' : 'transparent', color: 'var(--text)' }}>
      {color && <span style={{ width: 10, height: 10, borderRadius: 5, background: color }} />}{children}
    </button>
  );
}

interface Linha { cor: string; pts: { d: string; v: number }[]; recorde?: number }
export function Grafico({ linhas, pct, altura = 170, unit }: { linhas: Linha[]; pct?: boolean; altura?: number; unit: string }) {
  const W = 330, H = altura, P = 10;
  const dados = linhas.map(l => {
    const ini = l.pts[0]?.v || 1;
    return { ...l, pts: l.pts.map(p => ({ d: p.d, v: pct ? (p.v / ini) * 100 : p.v })) };
  });
  const todos = dados.flatMap(l => l.pts);
  if (!todos.length) return null;
  const ts = todos.map(p => t(p.d)); const t0 = Math.min(...ts), t1 = Math.max(...ts);
  let lo = Math.min(...todos.map(p => p.v)), hi = Math.max(...todos.map(p => p.v));
  if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const X = (d: string) => (t1 === t0 ? W / 2 : P + ((t(d) - t0) / (t1 - t0)) * (W - 2 * P));
  const Y = (v: number) => H - P - ((v - lo) / (hi - lo)) * (H - 2 * P);
  const mid = new Date((t0 + t1) / 2);
  const midD = `${String(mid.getDate()).padStart(2, '0')}/${String(mid.getMonth() + 1).padStart(2, '0')}`;
  const d0 = new Date(t0), d1 = new Date(t1);
  const lab = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Gráfico de progressão, ${unit}`} style={{ display: 'block' }}>
        {[0, 1, 2, 3].map(i => <line key={i} x1="0" x2={W} y1={P + (i * (H - 2 * P)) / 3} y2={P + (i * (H - 2 * P)) / 3} stroke="var(--border)" strokeWidth="1" />)}
        {dados.map((l, i) => {
          const last = l.pts[l.pts.length - 1];
          return (
            <g key={i}>
              {l.pts.length > 1 && <polyline points={l.pts.map(p => `${X(p.d).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ')} fill="none" stroke={l.cor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
              {l.pts.length <= 31 && l.pts.slice(0, -1).map((p, j) => <circle key={j} cx={X(p.d)} cy={Y(p.v)} r="2.5" fill={l.cor} />)}
              <circle cx={X(last.d)} cy={Y(last.v)} r="5" fill={l.cor} stroke="var(--surface-solid)" strokeWidth="2" />
              {l.recorde != null && l.pts[l.recorde] && <circle cx={X(l.pts[l.recorde].d)} cy={Y(l.pts[l.recorde].v)} r="7" fill="none" stroke="var(--warning)" strokeWidth="2" />}
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
        <span>{lab(d0)}</span>{t1 !== t0 && <span>{midD}</span>}<span>{lab(d1)}</span>
      </div>
    </div>
  );
}

function periodoSerie(store: ProgressStore, aliases: Aliases, key: string, metric: Metric, period: ConfigProg['period']) {
  const corte = corteDoPeriodo(period);
  const todos = serieDe(store, aliases, key);
  const pts = todos.filter(p => p.d >= corte).map(p => ({ d: p.d, v: valorDe(p, metric) }));
  // recorde = último ponto do período que superou tudo o que veio antes
  let max = 0, rec: number | undefined;
  todos.forEach(p => { const v = valorDe(p, metric); if (v > max) { max = v; if (p.d >= corte) rec = pts.findIndex(q => q.d === p.d); } });
  return { pts, recorde: rec, nRecordes: todos.reduce((a, p, i) => { const v = valorDe(p, metric); const antes = Math.max(0, ...todos.slice(0, i).map(q => valorDe(q, metric))); return a + (v > antes && i > 0 && p.d >= corte ? 1 : 0); }, 0) };
}

function Folha({ titulo, onClose, children, alto }: { titulo: string; onClose: () => void; children: ReactNode; alto?: boolean }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 300, display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div role="dialog" aria-label={titulo} onClick={e => e.stopPropagation()}
        style={{ width: '100%', maxHeight: alto ? '92vh' : '88vh', overflowY: 'auto', background: 'var(--surface-solid)', color: 'var(--text)', borderRadius: '24px 24px 0 0', border: '1px solid var(--border)', padding: '14px 20px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
        <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--border)', margin: '0 auto 12px' }} />
        {children}
      </div>
    </div>
  );
}

function Filtros({ cfg, set, metrica = true }: { cfg: ConfigProg; set: (p: Partial<ConfigProg>) => void; metrica?: boolean }) {
  return (
    <>
      {metrica && <div style={{ display: 'flex', gap: 8 }}>{METRICAS.map(([k, n]) => <Chip key={k} on={cfg.metric === k} onClick={() => set({ metric: k })}>{n}</Chip>)}</div>}
      <div style={{ display: 'flex', gap: 6 }}>{PERIODOS.map(([k, n]) => <Chip key={k} flex on={cfg.period === k} onClick={() => set({ period: k })}>{n}</Chip>)}</div>
    </>
  );
}

function useCfg() {
  const [cfg, setCfg] = useState<ConfigProg>(lerCfg);
  const set = (p: Partial<ConfigProg>) => setCfg(c => { const n = { ...c, ...p }; gravarCfg(n); return n; });
  return [cfg, set] as const;
}

const X_ICON = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>;

// ── Tela geral
export function ProgressScreen({ userId, onClose, inicial }: { userId?: string | null; onClose: () => void; inicial?: string }) {
  const { store, aliases, loaded, setAliases } = useProgresso(userId);
  const [cfg, setCfg] = useCfg();
  const [pick, setPick] = useState(false);
  const [conf, setConf] = useState(false);
  const lista = useMemo(() => listar(store, aliases), [store, aliases]);
  const sel = useMemo(() => {
    let s = cfg.sel.map(k => resolver(k, aliases)).filter((k, i, a) => lista.some(l => l.key === k) && a.indexOf(k) === i);
    if (!s.length) s = lista.slice(0, 3).map(l => l.key);
    if (inicial && !s.includes(inicial) && lista.some(l => l.key === inicial)) s = [inicial, ...s].slice(0, 4);
    return s;
  }, [cfg.sel, aliases, lista, inicial]);
  const dados = sel.map((k, i) => ({ key: k, cor: CORES[i % CORES.length], ...periodoSerie(store, aliases, k, cfg.metric, cfg.period) }));
  const recordes = dados.reduce((a, d) => a + d.nRecordes, 0);
  const pct = cfg.pct && cfg.modo === 'sobrepor';
  const root: CSSProperties = { position: 'fixed', inset: 0, zIndex: 250, background: 'var(--surface-solid)', color: 'var(--text)', overflowY: 'auto', fontFamily: 'inherit' };

  const resumo = (d: typeof dados[number]) => {
    if (d.pts.length < 2) return { grande: '—', pequeno: d.pts.length ? `${fmt(d.pts[0].v)}${unidade(cfg.metric)}` : 'sem registro' };
    const a = d.pts[0].v, b = d.pts[d.pts.length - 1].v;
    return { grande: `${b >= a ? '+' : ''}${fmt(((b - a) / a) * 100)}%`, pequeno: `${fmt(a)} → ${fmt(b)}${unidade(cfg.metric)}`, neg: b < a };
  };
  const toggle = (k: string) => {
    const s = sel.includes(k) ? sel.filter(x => x !== k) : sel.length < 4 ? [...sel, k] : sel;
    setCfg({ sel: s });
  };

  return (
    <div style={root} role="dialog" aria-label="Progressão de carga" data-testid="prog-screen">
      <div style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--surface-solid)', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
        <button aria-label="Fechar" onClick={onClose} style={{ ...contorno, width: 44, minHeight: 44, padding: 0, fontSize: 20 }}>‹</button>
        <h1 style={{ margin: 0, flex: 1, fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500 }}>Progressão de carga</h1>
        <button aria-label="Configurar gráfico" onClick={() => setConf(true)} style={{ ...contorno, width: 44, minHeight: 44, padding: 0 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
        </button>
      </div>
      <div style={{ padding: '14px 16px 60px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {!loaded ? <div style={{ color: 'var(--muted)' }}>Carregando…</div> : lista.length === 0 ? (
          <div style={{ ...card, textAlign: 'center', color: 'var(--muted)', lineHeight: 1.5 }}>
            Ainda não há cargas registradas. Preencha carga e repetições nas séries do treino do dia e marque como concluídas: a evolução aparece aqui.
          </div>
        ) : (
          <>
            <div role="tablist" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 22, ...{ background: 'var(--surface)', border: '1px solid var(--border)' } }}>
              {(['sobrepor', 'separado'] as const).map(m => (
                <button key={m} role="tab" aria-selected={cfg.modo === m} onClick={() => setCfg({ modo: m })}
                  style={{ flex: 1, minHeight: 44, borderRadius: 18, border: 'none', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', background: cfg.modo === m ? 'var(--accent-fill)' : 'transparent', color: cfg.modo === m ? 'var(--on-accent)' : 'var(--text)' }}>
                  {m === 'sobrepor' ? 'Sobrepor' : 'Separado'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {dados.map(d => (
                <span key={d.key} style={{ minHeight: 44, padding: '0 8px 0 14px', borderRadius: 22, border: `1px solid ${d.cor}`, background: 'var(--accent-soft)', fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 5, background: d.cor }} />{nomeDe(d.key)}
                  <button aria-label={`Remover ${nomeDe(d.key)}`} onClick={() => toggle(d.key)} style={{ width: 28, height: 28, borderRadius: 14, border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'grid', placeItems: 'center', padding: 0 }}>{X_ICON}</button>
                </span>
              ))}
              {sel.length < 4 && <button onClick={() => setPick(true)} style={{ minHeight: 44, padding: '0 16px', borderRadius: 22, border: '1px dashed var(--accent)', background: 'none', color: 'var(--accent)', fontFamily: 'inherit', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>+ Adicionar</button>}
            </div>
            <Filtros cfg={cfg} set={setCfg} />

            {cfg.modo === 'sobrepor' ? (
              <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10, fontSize: 13, color: 'var(--muted)' }}>
                  <span>Variação no período</span><span>{pct ? '% da carga inicial' : cfg.metric === 'volume' ? 'volume' : 'kg'}</span>
                </div>
                <Grafico linhas={dados.map(d => ({ cor: d.cor, pts: d.pts, recorde: d.recorde }))} pct={pct} unit={pct ? '%' : 'kg'} />
                {dados.every(d => d.pts.length === 0) && <div style={{ color: 'var(--muted)', fontSize: 14, textAlign: 'center', padding: 8 }}>Sem registros neste período.</div>}
              </div>
            ) : dados.map(d => (
              <div key={d.key} style={{ ...card, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{nomeDe(d.key)}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: d.cor }}>{resumo(d).pequeno}</span>
                </div>
                {d.pts.length ? <Grafico linhas={[{ cor: d.cor, pts: d.pts, recorde: d.recorde }]} altura={90} unit="kg" /> : <div style={{ color: 'var(--muted)', fontSize: 14 }}>Sem registros neste período.</div>}
              </div>
            ))}

            {cfg.modo === 'sobrepor' && (
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, dados.length)}, minmax(0,1fr))`, gap: 8 }}>
                {dados.map(d => { const r = resumo(d); return (
                  <div key={d.key} style={{ ...card, padding: '12px 12px' }}>
                    <div style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nomeDe(d.key)}</div>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>{r.grande}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: r.neg ? 'var(--warning)' : 'var(--success)' }}>{r.pequeno}</div>
                  </div>
                ); })}
              </div>
            )}
            <div style={{ ...card, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span aria-hidden style={{ width: 36, height: 36, borderRadius: 18, background: 'var(--warning-soft)', color: 'var(--warning)', display: 'grid', placeItems: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></svg>
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{recordes} {recordes === 1 ? 'recorde' : 'recordes'} no período</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>Contado em {METRICAS.find(m => m[0] === cfg.metric)![1].toLowerCase()}, nos exercícios mostrados.</div>
              </div>
            </div>
          </>
        )}
      </div>

      {pick && (
        <Folha titulo="Escolher exercícios" onClose={() => setPick(false)} alto>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500 }}>Escolher exercícios</h2>
            <span style={{ fontSize: 14, color: 'var(--muted)' }}>{sel.length} de 4</span>
          </div>
          <Busca lista={lista} sel={sel} onToggle={toggle} />
          <button style={{ ...primario, width: '100%', marginTop: 12 }} onClick={() => setPick(false)}>Concluir</button>
        </Folha>
      )}
      {conf && (
        <Folha titulo="Configurar gráfico" onClose={() => setConf(false)} alto>
          <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500 }}>Configurar gráfico</h2>
          <label style={{ ...card, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, cursor: 'pointer' }}>
            <span style={{ flex: 1 }}>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>Mostrar em % da carga inicial</span>
              <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>Compara exercícios com cargas bem diferentes (só ao sobrepor)</span>
            </span>
            <input type="checkbox" role="switch" checked={cfg.pct} onChange={e => setCfg({ pct: e.target.checked })} style={{ width: 28, height: 28, accentColor: 'var(--accent)' }} />
          </label>
          <Unir lista={lista} aliases={aliases} onChange={setAliases} />
          <button style={{ ...primario, width: '100%', marginTop: 12 }} onClick={() => setConf(false)}>Concluir</button>
        </Folha>
      )}
    </div>
  );
}

function Busca({ lista, sel, onToggle }: { lista: { key: string; nome: string; n: number }[]; sel: string[]; onToggle: (k: string) => void }) {
  const [q, setQ] = useState('');
  const f = lista.filter(l => l.nome.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input aria-label="Buscar exercício" placeholder="Buscar exercício" value={q} onChange={e => setQ(e.target.value)}
        style={{ width: '100%', boxSizing: 'border-box', minHeight: 48, margin: '12px 0 4px', padding: '0 16px', borderRadius: 24, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit', fontSize: 16 }} />
      {f.map(l => {
        const i = sel.indexOf(l.key); const on = i >= 0;
        return (
          <button key={l.key} role="checkbox" aria-checked={on} onClick={() => onToggle(l.key)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 56, padding: '6px 4px', border: 'none', borderBottom: '1px solid var(--border)', background: 'none', color: 'var(--text)', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
            <span aria-hidden style={{ width: 22, height: 22, borderRadius: 7, flex: 'none', border: `2px solid ${on ? CORES[i % 4] : 'var(--muted)'}`, background: on ? CORES[i % 4] : 'none' }} />
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{l.nome}</span><span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>{l.n} {l.n === 1 ? 'registro' : 'registros'}</span></span>
          </button>
        );
      })}
      {!f.length && <div style={{ color: 'var(--muted)', padding: 16, textAlign: 'center' }}>Nenhum exercício encontrado.</div>}
    </>
  );
}

function Unir({ lista, aliases, onChange }: { lista: { key: string; nome: string; n: number }[]; aliases: Aliases; onChange: (a: Aliases) => void }) {
  const [de, setDe] = useState(''); const [para, setPara] = useState('');
  const uniões = Object.entries(aliases).filter(([a, b]) => a !== b);
  const sel: CSSProperties = { width: '100%', minHeight: 48, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit', fontSize: 15, padding: '0 12px' };
  return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div><div style={{ fontSize: 15, fontWeight: 600 }}>Unir exercícios com nomes diferentes</div>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>Ex.: "Supino" e "Supino reto com barra" passam a ser um só.</div></div>
      <label style={{ fontSize: 13, color: 'var(--muted)' }}>Unir este
        <select value={de} onChange={e => setDe(e.target.value)} style={sel}><option value="">Escolher…</option>{lista.map(l => <option key={l.key} value={l.key}>{l.nome}</option>)}</select></label>
      <label style={{ fontSize: 13, color: 'var(--muted)' }}>a este
        <select value={para} onChange={e => setPara(e.target.value)} style={sel}><option value="">Escolher…</option>{lista.filter(l => l.key !== de).map(l => <option key={l.key} value={l.key}>{l.nome}</option>)}</select></label>
      <button disabled={!de || !para || de === para} style={{ ...contorno, opacity: de && para && de !== para ? 1 : .5 }}
        onClick={() => { onChange({ ...aliases, [de]: para }); setDe(''); setPara(''); }}>Unir</button>
      {uniões.map(([a, b]) => (
        <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
          <span style={{ flex: 1 }}>{nomeDe(a)} → <strong>{nomeDe(b)}</strong></span>
          <button style={{ ...contorno, minHeight: 40, fontSize: 14 }} onClick={() => { const n = { ...aliases }; delete n[a]; onChange(n); }}>Desfazer</button>
        </div>
      ))}
    </div>
  );
}

// ── Folha de um exercício
export function ExerciseProgressSheet({ userId, exKey, onClose, onCompare }: { userId?: string | null; exKey: string; onClose: () => void; onCompare?: (canon: string) => void }) {
  const { store, aliases, loaded } = useProgresso(userId);
  const [cfg, setCfg] = useCfg();
  const canon = resolver(exKey, aliases);
  const todos = serieDe(store, aliases, canon);
  const { pts, recorde } = periodoSerie(store, aliases, canon, cfg.metric, cfg.period);
  const a = pts[0], b = pts[pts.length - 1];
  const ult = [...todos].reverse().slice(0, 3);
  const e1 = todos.length ? todos[todos.length - 1].e1 : 0;
  const stat = (l: string, v: string, s: string, cor?: string) => (
    <div style={{ ...card, flex: 1, padding: '12px 12px' }}><div style={{ fontSize: 12, color: 'var(--muted)' }}>{l}</div><div style={{ fontSize: 19, fontWeight: 600 }}>{v}</div><div style={{ fontSize: 12, fontWeight: 600, color: cor || 'var(--muted)' }}>{s}</div></div>
  );
  return (
    <Folha titulo="Evolução do exercício" onClose={onClose} alto>
      <div data-testid="prog-sheet" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div><div style={{ fontSize: 14, color: 'var(--muted)' }}>Evolução</div><div style={{ fontSize: 24, fontWeight: 500 }}>{nomeDe(canon)}</div></div>
          <button aria-label="Fechar" onClick={onClose} style={{ ...contorno, width: 44, minHeight: 44, padding: 0, display: 'grid', placeItems: 'center' }}>{X_ICON}</button>
        </div>
        {!loaded ? <div style={{ color: 'var(--muted)' }}>Carregando…</div> : !todos.length ? (
          <div style={{ color: 'var(--muted)', lineHeight: 1.5 }}>Ainda não há séries concluídas com carga para este exercício. Registre a carga e marque a série como feita.</div>
        ) : (
          <>
            <Filtros cfg={cfg} set={setCfg} />
            {pts.length ? <Grafico linhas={[{ cor: 'var(--accent)', pts, recorde }]} unit="kg" /> : <div style={{ color: 'var(--muted)' }}>Sem registros neste período.</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              {stat('Início', a ? `${fmt(a.v)}${unidade(cfg.metric)}` : '—', a ? fmtData(a.d) : '')}
              {stat('Agora', b ? `${fmt(b.v)}${unidade(cfg.metric)}` : '—', a && b && b.v !== a.v ? `${b.v > a.v ? '+' : ''}${fmt(b.v - a.v)}${unidade(cfg.metric)}` : '', a && b && b.v >= a.v ? 'var(--success)' : 'var(--warning)')}
              {stat('1RM est.', e1 ? `${fmt(e1)} kg` : '—', 'último treino')}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Últimas sessões</div>
              {ult.map((p, i) => (
                <div key={p.d} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--border)', fontSize: 15 }}>
                  <span style={{ color: 'var(--muted)' }}>{fmtData(p.d)}</span><span style={{ fontWeight: 600 }}>{fmt(p.kg)} kg · vol. {fmt(p.vol)}</span>
                  {i === 0 && p.kg >= Math.max(...todos.map(q => q.kg)) ? <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--warning)' }}>Recorde</span> : <span style={{ width: 52 }} />}
                </div>
              ))}
            </div>
            {onCompare && <button style={contorno} onClick={() => onCompare(canon)}>Comparar com outro exercício</button>}
          </>
        )}
      </div>
    </Folha>
  );
}

// ── Card da Início
export function ProgressHomeCard({ userId }: { userId?: string | null }) {
  const { store, aliases, loaded } = useProgresso(userId);
  const [open, setOpen] = useState(false);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const lista = useMemo(() => listar(store, aliases).filter(l => l.n >= 1), [store, aliases]);
  if (!loaded || !lista.length) return null;
  const top = lista.slice(0, 3);
  const key = escolhido && top.some(l => l.key === escolhido) ? escolhido : top[0].key;
  const { pts, recorde } = periodoSerie(store, aliases, key, 'carga', '3m');
  const a = pts[0], b = pts[pts.length - 1];
  return (
    <>
      <section aria-label="Progressão de carga" style={{ ...card, boxShadow: 'var(--shadow-glass)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 24 }}>
          <span style={{ fontSize: 14, color: 'var(--muted)' }}>Progressão de carga</span>
          <button onClick={() => setOpen(true)} style={{ minHeight: 44, border: 'none', background: 'none', color: 'var(--accent)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer', padding: '0 4px' }}>Ver tudo</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 22, fontWeight: 600 }}>{nomeDe(key)}</span>
          {a && b && pts.length > 1 && <span style={{ fontSize: 14, fontWeight: 600, color: b.v >= a.v ? 'var(--success)' : 'var(--warning)' }}>{b.v >= a.v ? '+' : ''}{fmt(b.v - a.v)} kg · 3 meses</span>}
          {pts.length === 1 && <span style={{ fontSize: 14, color: 'var(--muted)' }}>{fmt(pts[0].v)} kg</span>}
        </div>
        {pts.length ? <Grafico linhas={[{ cor: 'var(--accent)', pts, recorde }]} altura={90} unit="kg" /> : <div style={{ fontSize: 14, color: 'var(--muted)' }}>Sem registros nos últimos 3 meses.</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {top.map(l => <Chip key={l.key} on={l.key === key} onClick={() => setEscolhido(l.key)}>{l.nome}</Chip>)}
        </div>
      </section>
      {open && <ProgressScreen userId={userId} inicial={key} onClose={() => setOpen(false)} />}
    </>
  );
}
