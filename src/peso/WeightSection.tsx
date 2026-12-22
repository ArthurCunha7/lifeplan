// src/peso/WeightSection.tsx — Card "Peso" da Início: lançamento rápido do peso do dia, tendência e,
// nos últimos 3 dias do mês e na primeira semana do seguinte, o resumo mensal completo.
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { Icon } from '../ui';
import { dataLocal } from '../weeklySummary';
import { WeightMonthCard } from './WeightMonthCard';
import { fetchBodyWeights, saveWeight } from './weightData';
import { analisarPesoMensal, fmtDeltaKg, fmtKg, janelaInsightInicio, parsePesoKg, type PesoRegistro } from './weightInsights';

const HIDE_KEY = 'lifeplan_hide_weight';
const card: CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 22, backdropFilter: 'var(--blur)', WebkitBackdropFilter: 'var(--blur)', boxShadow: 'var(--shadow-glass)', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 };
const sub: CSSProperties = { fontSize: 14, lineHeight: '18px', color: 'var(--muted)' };

const lerOculto = (): boolean => { try { return localStorage.getItem(HIDE_KEY) === '1'; } catch { return false; } };
const gravarOculto = (v: boolean): void => { try { localStorage.setItem(HIDE_KEY, v ? '1' : '0'); } catch { /* sem armazenamento */ } };
const fmtData = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function WeightSection({ userId, onOpenBody }: { userId: string | null; onOpenBody: () => void }) {
  const [registros, setRegistros] = useState<PesoRegistro[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [versao, setVersao] = useState(0);
  const [texto, setTexto] = useState('');
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [oculto, setOculto] = useState(lerOculto);

  const carregar = useCallback(() => {
    if (!userId) { setRegistros([]); return Promise.resolve(); }
    return fetchBodyWeights(userId).then(r => { setRegistros(r); setFalhou(false); }).catch(() => { setFalhou(true); setRegistros(r => r ?? []); });
  }, [userId]);
  useEffect(() => { void carregar(); }, [carregar]);

  const hoje = new Date();
  const hojeISO = dataLocal(hoje);
  const info = useMemo(() => {
    const regs = registros || [];
    const doDia = regs.find(r => String(r.recorded_at).slice(0, 10) === hojeISO);
    const ultimo = regs.length ? regs[regs.length - 1] : null;
    const seteDias = regs.filter(r => {
      const d = String(r.recorded_at).slice(0, 10);
      return d <= hojeISO && (new Date(hojeISO + 'T12:00:00').getTime() - new Date(d + 'T12:00:00').getTime()) / 86400000 <= 6;
    }).map(r => Number(r.weight_kg)).filter(n => isFinite(n));
    const mm7 = seteDias.length ? seteDias.reduce((a, b) => a + b, 0) / seteDias.length : null;
    const mes = analisarPesoMensal({ ano: hoje.getFullYear(), mes: hoje.getMonth() + 1, hoje, registros: regs });
    return { doDia, ultimo, mm7, deltaMes: mes.status === 'ok' ? mes.deltaKg : null };
    // hoje muda a cada render; hojeISO muda uma vez por dia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registros, hojeISO]);

  const janela = janelaInsightInicio(hoje);
  const pesoDoDia = info.doDia ? Number(info.doDia.weight_kg) : null;
  const mostrandoForm = pesoDoDia == null || editando;
  const m = (s: string) => (oculto ? '•••' : s);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(''); setAviso('');
    if (!userId) { setErro('Entre na sua conta para salvar o peso.'); return; }
    const kg = parsePesoKg(texto);
    if (kg == null) { setErro('Digite um peso entre 20 e 400 kg, por exemplo 76,4.'); return; }
    setSalvando(true);
    try {
      await saveWeight(userId, kg, hojeISO);
      setTexto(''); setEditando(false); setAviso('Peso salvo.');
      await carregar();
      setVersao(v => v + 1);
    } catch {
      setErro('Não consegui salvar o peso agora. Tente de novo em instantes.');
    } finally {
      setSalvando(false);
    }
  }

  function alternarOculto() { setOculto(v => { gravarOculto(!v); return !v; }); }

  const linhas: string[] = [];
  if (pesoDoDia != null) linhas.push(`Hoje você pesou ${fmtKg(pesoDoDia)}.`);
  else if (info.ultimo) linhas.push(`Último registro: ${fmtKg(Number(info.ultimo.weight_kg))} em ${fmtData(String(info.ultimo.recorded_at).slice(0, 10))}.`);
  else linhas.push('Registre o seu primeiro peso para acompanhar a tendência.');
  if (info.mm7 != null) linhas.push(`Média dos últimos 7 dias: ${fmtKg(info.mm7)}.`);
  if (info.deltaMes != null) linhas.push(`Variação do mês até agora: ${fmtDeltaKg(info.deltaMes)}.`);

  return (
    <>
      <section aria-label="Peso" style={card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)' }}>
            <Icon name="scale" size={20} />
            <span style={{ fontSize: 16, lineHeight: '20px', fontWeight: 600, color: 'var(--text)' }}>Peso</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button type="button" onClick={alternarOculto} aria-pressed={oculto} aria-label={oculto ? 'Mostrar peso' : 'Ocultar peso'}
              style={{ width: 44, height: 44, margin: '-10px 0', background: 'none', border: 'none', color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
              <Icon name={oculto ? 'eye' : 'eyeOff'} size={18} />
            </button>
            <button type="button" onClick={onOpenBody} aria-label="Abrir evolução do corpo em Hábitos"
              style={{ width: 44, height: 44, margin: '-10px -10px -10px 0', background: 'none', border: 'none', color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
              <Icon name="chevron" size={20} />
            </button>
          </div>
        </div>

        {registros == null
          ? <div style={sub}>Carregando…</div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{linhas.map((l, i) => <div key={i} style={sub}>{m(l)}</div>)}</div>}
        {falhou && <div role="alert" style={{ fontSize: 13, color: 'var(--danger, #b3261e)' }}>Não consegui carregar os seus pesos agora.</div>}

        {mostrandoForm ? (
          <form onSubmit={salvar} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="peso-hoje" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Peso de hoje em kg</label>
              <input id="peso-hoje" inputMode="decimal" autoComplete="off" placeholder={pesoDoDia != null ? `Corrigir (hoje: ${String(pesoDoDia).replace('.', ',')})` : 'Peso de hoje, ex: 76,4'}
                value={texto} onChange={e => { setTexto(e.target.value); setErro(''); }} aria-invalid={!!erro} aria-describedby={erro ? 'peso-erro' : undefined}
                style={{ width: '100%', boxSizing: 'border-box', height: 44, fontSize: 16, border: `1px solid ${erro ? 'var(--danger, #b3261e)' : 'var(--border)'}`, borderRadius: 12, padding: '0 12px', outline: 'none', background: 'var(--surface2)', color: 'var(--text)', fontFamily: 'inherit' }} />
              {erro && <div id="peso-erro" role="alert" style={{ fontSize: 13, color: 'var(--danger, #b3261e)', marginTop: 4 }}>{erro}</div>}
            </div>
            <button type="submit" disabled={salvando}
              style={{ height: 44, padding: '0 18px', border: 'none', borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-dark)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: salvando ? 'default' : 'pointer', opacity: salvando ? 0.6 : 1, flexShrink: 0 }}>
              {salvando ? 'Salvando…' : 'Salvar'}
            </button>
            {editando && <button type="button" onClick={() => { setEditando(false); setErro(''); setTexto(''); }}
              style={{ height: 44, padding: '0 10px', border: 'none', background: 'none', color: 'var(--muted)', fontFamily: 'inherit', fontSize: 14, cursor: 'pointer', flexShrink: 0 }}>Cancelar</button>}
          </form>
        ) : (
          <button type="button" onClick={() => { setEditando(true); setAviso(''); }}
            style={{ height: 44, border: 'none', borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-dark)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Corrigir o peso de hoje
          </button>
        )}
        {aviso && <div role="status" style={{ fontSize: 13, color: 'var(--success, var(--accent))' }}>{aviso}</div>}
      </section>

      {janela && registros != null && (
        <WeightMonthCard userId={userId} ano={janela.ano} mes={janela.mes} registros={registros} refreshKey={versao} hidden={oculto} />
      )}
    </>
  );
}
