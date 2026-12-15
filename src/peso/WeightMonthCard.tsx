// src/peso/WeightMonthCard.tsx — Resumo mensal de peso: variação, tendência, objetivo x dieta x peso real, treino e alvo.
// Usado na Início (fim/início de mês) e na aba Corpo de Hábitos (qualquer mês, com navegação).
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../ui';
import { atualizarPesoDoPerfil, loadMonthInsight } from './weightData';
import { confirmDialog } from '../dialog';
import {
  fmtDeltaKg, fmtDeltaPct, fmtKg, nomeDoMes,
  type PesoMensal, type PesoMensalOk, type PesoRegistro, type PontoPeso,
} from './weightInsights';

const card: CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 16, color: 'var(--text)', fontFamily: 'var(--font-body)' };
const eyebrow: CSSProperties = { fontSize: 12, lineHeight: '16px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const sub: CSSProperties = { fontSize: 14, lineHeight: '20px', color: 'var(--muted)' };
const para: CSSProperties = { fontSize: 14, lineHeight: '21px', color: 'var(--text)', margin: 0 };
const h3: CSSProperties = { fontSize: 13, fontWeight: 700, margin: '0 0 6px', color: 'var(--text)' };
const sect: CSSProperties = { borderTop: '1px solid var(--border2, var(--border))', paddingTop: 12, marginTop: 12 };
const navBtn: CSSProperties = { width: 44, height: 44, border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12 };

const mask = (hidden: boolean, s: string): string => (hidden ? s.replace(/\d+(?:[.,]\d+)?/g, '•••') : s);
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function WeightChart({ pontos, diasNoMes, alvoKg, label }: { pontos: PontoPeso[]; diasNoMes: number; alvoKg: number | null; label: string }) {
  const W = 320, H = 150, L = 38, R = 8, T = 10, B = 22;
  const kgs = pontos.flatMap(p => [p.kg, p.mm7]);
  let lo = Math.min(...kgs), hi = Math.max(...kgs);
  const alvoNoGrafico = alvoKg != null && alvoKg >= lo - 2 && alvoKg <= hi + 2;
  if (alvoNoGrafico && alvoKg != null) { lo = Math.min(lo, alvoKg); hi = Math.max(hi, alvoKg); }
  if (hi - lo < 1) { const mid = (hi + lo) / 2; lo = mid - 0.5; hi = mid + 0.5; }
  lo -= 0.2; hi += 0.2;
  const dia = (d: string) => parseInt(d.slice(8, 10), 10);
  const x = (d: number) => L + ((d - 1) / Math.max(1, diasNoMes - 1)) * (W - L - R);
  const y = (kg: number) => T + ((hi - kg) / (hi - lo)) * (H - T - B);
  const linha = pontos.map(p => `${x(dia(p.data)).toFixed(1)},${y(p.mm7).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <title>{label}</title>
      {[hi, lo].map((v, i) => (
        <g key={i}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeWidth="1" />
          <text x={L - 4} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{v.toFixed(1).replace('.', ',')}</text>
        </g>
      ))}
      {alvoNoGrafico && alvoKg != null && (
        <g>
          <line x1={L} x2={W - R} y1={y(alvoKg)} y2={y(alvoKg)} stroke="var(--warning)" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x={W - R} y={y(alvoKg) - 4} textAnchor="end" fontSize="10" fill="var(--warning)">alvo</text>
        </g>
      )}
      {pontos.map(p => <circle key={p.data} cx={x(dia(p.data))} cy={y(p.kg)} r="2.5" fill="var(--muted)" opacity="0.55" />)}
      <polyline points={linha} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {[1, Math.ceil(diasNoMes / 2), diasNoMes].map(d => (
        <text key={d} x={x(d)} y={H - 6} textAnchor={d === 1 ? 'start' : d === diasNoMes ? 'end' : 'middle'} fontSize="10" fill="var(--muted)">{d}</text>
      ))}
    </svg>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</div>
    </div>
  );
}

function AtualizarPerfil({ userId, atualKg, hidden, onFeito }: { userId: string | null; atualKg: number; hidden: boolean; onFeito: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const novo = Math.round(atualKg * 10) / 10;
  async function clicar() {
    if (!userId || busy) return;
    const ok = await confirmDialog(
      `Atualizar o peso do seu Perfil para ${fmtKg(novo)} e refazer a dieta? As metas de calorias e proteína serão recalculadas e o plano alimentar de 7 dias será refeito (edições manuais nas refeições serão substituídas). Seus treinos e registros de hábitos continuam como estão.`,
      { confirmLabel: 'Atualizar e refazer', cancelLabel: 'Cancelar' }
    );
    if (!ok) return;
    setBusy(true); setMsg(null);
    try {
      await atualizarPesoDoPerfil(userId, novo);
      setMsg({ ok: true, texto: `Perfil atualizado para ${fmtKg(novo)} e dieta refeita.` });
      onFeito();
    } catch (e) {
      const incompleto = e instanceof Error && e.message === 'PERFIL_INCOMPLETO';
      setMsg({ ok: false, texto: incompleto ? 'Complete altura, idade e demais dados no Perfil antes de atualizar o peso por aqui.' : 'Não consegui atualizar agora. Tente de novo em instantes.' });
    } finally { setBusy(false); }
  }
  return (
    <div style={{ marginTop: 10 }}>
      <button type="button" onClick={clicar} disabled={busy}
        style={{ minHeight: 44, padding: '10px 16px', borderRadius: 12, border: '1px solid var(--accent)', background: 'none', color: 'var(--accent)', fontWeight: 600, fontSize: 14, cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.6 : 1 }}>
        {busy ? 'Atualizando…' : `Atualizar peso para ${hidden ? '•••' : fmtKg(novo)} e refazer a dieta`}
      </button>
      {msg && <p role={msg.ok ? 'status' : 'alert'} style={{ ...para, marginTop: 8, color: msg.ok ? 'var(--text)' : 'var(--danger, #c0392b)' }}>{msg.texto}</p>}
    </div>
  );
}

function Corpo({ r, hidden, userId, onPerfilAtualizado }: { r: PesoMensalOk; hidden: boolean; userId: string | null; onPerfilAtualizado: () => void }) {
  const m = (s: string) => mask(hidden, s);
  const d = r.dieta;
  const comparacoes = [r.treino?.frase, r.semanasTreino?.frase, r.semanasDieta?.frase].filter((x): x is string => !!x);
  const temRelacao = !!(r.semanasTreino || r.semanasDieta);
  const alvoFrase = r.alvo
    ? r.alvo.frase + (r.alvo.status === 'ok' ? ` Por volta de ${new Date(r.alvo.dataEstimada + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}.` : '')
    : null;
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <span className="lp-num" style={{ fontSize: 30, lineHeight: '36px', fontWeight: 600, letterSpacing: hidden ? '.04em' : 0 }}>{hidden ? '•••' : fmtDeltaKg(r.deltaKg)}</span>
        <span style={sub}>{hidden ? '•••' : fmtDeltaPct(r.deltaPct)}</span>
      </div>
      <div style={{ ...sub, marginBottom: 8 }}>{m(`${fmtKg(r.inicioKg)} → ${fmtKg(r.fimKg)}`)}</div>

      {hidden
        ? <div style={{ ...sub, padding: '24px 0', textAlign: 'center' }}>Valores ocultos. Toque no olho para mostrar o gráfico.</div>
        : <WeightChart pontos={r.pontos} diasNoMes={r.diasNoMes} alvoKg={r.alvo ? r.alvo.alvoKg : null}
            label={`Gráfico do peso em ${r.periodo}: de ${fmtKg(r.inicioKg)} para ${fmtKg(r.fimKg)}. A linha é a média dos últimos 7 dias.`} />}
      <div style={{ ...sub, fontSize: 12, marginTop: 2 }}>Pontos: cada pesagem. Linha: média dos últimos 7 dias (a tendência real).</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
        <Fact label="Ritmo" value={r.ritmoSemanalKg != null ? m(`${fmtDeltaKg(r.ritmoSemanalKg)} por semana`) : 'Período curto demais'} />
        <Fact label="Registros" value={`${r.registros} de ${r.diasPassados} dias (${r.consistenciaPct}%)`} />
        <Fact label="Menor · maior" value={m(`${fmtKg(r.minKg)} · ${fmtKg(r.maxKg)}`)} />
        <Fact label="Mês anterior" value={r.mesAnterior ? m(fmtDeltaKg(r.mesAnterior.deltaKg)) : 'Sem dados'} />
      </div>

      <div style={sect}>
        <h3 style={h3}>Objetivo, dieta e peso real</h3>
        {d.esperadoAjustadoKg != null && d.adesaoPct != null && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 8 }}>
            <Fact label="Dieta seguida" value={m(`${d.adesaoPct}%`)} />
            <Fact label="Esperado" value={m(`≈ ${fmtDeltaKg(d.esperadoAjustadoKg)}`)} />
            <Fact label="Real" value={m(`≈ ${fmtDeltaKg(d.realKg)}`)} />
          </div>
        )}
        <p style={para}>{m(d.frase)}</p>
      </div>

      {comparacoes.length > 0 && (
        <div style={sect}>
          <h3 style={h3}>Treino e dieta, semana a semana</h3>
          {comparacoes.map((f, i) => <p key={i} style={{ ...para, marginTop: i ? 6 : 0 }}>{m(f)}</p>)}
          {temRelacao && <p style={{ ...sub, fontSize: 12, marginTop: 8 }}>Isso mostra uma relação entre os hábitos e o peso, não que um causou o outro. O peso oscila por vários motivos.</p>}
        </div>
      )}

      {alvoFrase && <div style={sect}><h3 style={h3}>Peso-alvo</h3><p style={para}>{m(alvoFrase)}</p></div>}
      {r.perfil && <div style={sect}><h3 style={h3}>Perfil desatualizado</h3><p style={para}>{m(r.perfil.frase)}</p><AtualizarPerfil userId={userId} atualKg={r.perfil.atualKg} hidden={hidden} onFeito={onPerfilAtualizado} /></div>}
      {r.avisos.length > 0 && (
        <div style={sect}>
          <h3 style={h3}>Vale saber</h3>
          {r.avisos.map((a, i) => <p key={i} style={{ ...para, marginTop: i ? 6 : 0 }}>{m(a)}</p>)}
        </div>
      )}
    </>
  );
}

export interface WeightMonthCardProps {
  userId: string | null;
  ano: number;
  mes: number;
  registros?: PesoRegistro[];     // se já carregados pelo pai; senão o card busca
  refreshKey?: string | number;   // mude para recarregar (ex.: depois de salvar um peso)
  hidden?: boolean;               // oculta os números
  onChangeMonth?: (delta: -1 | 1) => void; // mostra os botões de mês anterior/seguinte
  canNext?: boolean;
}

export function WeightMonthCard({ userId, ano, mes, registros, refreshKey, hidden = false, onChangeMonth, canNext = true }: WeightMonthCardProps) {
  const [res, setRes] = useState<PesoMensal | null>(null);
  const [erro, setErro] = useState(false);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    if (!userId) { setRes({ status: 'sem-dados' }); return; }
    let cancel = false;
    setErro(false);
    loadMonthInsight(userId, ano, mes, registros)
      .then(x => { if (!cancel) setRes(x.resultado); })
      .catch(() => { if (!cancel) setErro(true); });
    return () => { cancel = true; };
    // `registros` muda de identidade a cada render do pai; refreshKey controla quando recarregar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, ano, mes, refreshKey, recarga]);

  let corpo: ReactNode;
  if (erro) corpo = <p style={{ ...sub, margin: 0 }}>Não consegui carregar o resumo agora. Tente de novo em instantes.</p>;
  else if (!res) corpo = <p style={{ ...sub, margin: 0 }}>Carregando…</p>;
  else if (res.status === 'sem-dados') corpo = <p style={{ ...sub, margin: 0 }}>Nenhum peso registrado neste mês. Registre o seu peso para ver o resumo.</p>;
  else if (res.status === 'faltam-dados') {
    const falta = res.minimo - res.registros;
    corpo = <p style={{ ...sub, margin: 0 }}>Você registrou o peso em {res.registros} {res.registros === 1 ? 'dia' : 'dias'}. Faltam {falta} {falta === 1 ? 'registro' : 'registros'} para o resumo do mês ficar confiável.</p>;
  } else corpo = <Corpo r={res} hidden={hidden} userId={userId} onPerfilAtualizado={() => setRecarga(n => n + 1)} />;

  return (
    <section aria-label={`Resumo de peso de ${nomeDoMes(ano, mes)}`} style={card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
        {onChangeMonth && <button type="button" onClick={() => onChangeMonth(-1)} aria-label="Mês anterior" style={navBtn}><Icon name="chevron" size={20} style={{ transform: 'rotate(180deg)' }} /></button>}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={eyebrow}>Resumo do mês</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500 }}>{cap(nomeDoMes(ano, mes))}</div>
        </div>
        {onChangeMonth && <button type="button" onClick={() => onChangeMonth(1)} disabled={!canNext} aria-label="Próximo mês" style={{ ...navBtn, opacity: canNext ? 1 : 0.35, cursor: canNext ? 'pointer' : 'default' }}><Icon name="chevron" size={20} /></button>}
      </div>
      {corpo}
    </section>
  );
}
