// src/WorkoutDay.tsx — treino do dia: cartões por exercício, registro de carga por série
// (com "última vez"), cronômetro de descanso e modo "treino em andamento".
// O plano continua salvo como texto; aqui ele só é lido (workoutFormat.lerExercicios).
import { useEffect, useMemo, useRef, useState } from 'react';
import { lerExercicios } from './workoutFormat';
import { fetchUserPlanData } from './supabaseClient';
import { registerPlanDataField, requestPlanDataSave } from './planDataQueue';
import { mesclar, type ProgressStore } from './workoutProgress';
import { ExerciseProgressSheet, ProgressScreen } from './ProgressCharts';

export interface SetEntry { kg: string; reps: string; done: boolean }
/** data (AAAA-MM-DD) → exercício → séries */
export type WorkoutSets = Record<string, Record<string, SetEntry[]>>;

interface Item {
  key: string;
  nome: string;
  dose: string;
  rir: string;
  intervalo: string;
  series: number;
  alvo: string;
  restSec: number;
  unit: string;
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

function lerRestSec(txt: string): number {
  const m = txt.match(/(\d+)(?:\s*-\s*(\d+))?\s*(min|seg|s)\b/i);
  if (!m) return 0;
  const v = Number(m[2] || m[1]);
  return /^min/i.test(m[3]) ? v * 60 : v;
}

export function parseTreino(exercises: string): { itens: Item[]; notas: string[] } {
  const texto = String(exercises || '').replace(/(\S)·(\S)/g, '$1 · $2').replace(/\s*·\s*/g, ' · ');
  const itens: Item[] = [];
  const notas: string[] = [];
  const vistos = new Map<string, number>();
  for (const l of lerExercicios(texto)) {
    if (l.tipo === 'texto') { notas.push(l.texto); continue; }
    const m = l.dose.match(/^(\d+)\s*×\s*(.+)$/);
    const series = m ? Math.max(1, Math.min(12, Number(m[1]))) : 1;
    const alvo = m ? m[2].trim() : l.dose;
    let key = norm(l.nome);
    const n = (vistos.get(key) || 0) + 1; vistos.set(key, n);
    if (n > 1) key += '#' + n;
    itens.push({ key, nome: l.nome, dose: l.dose, rir: l.rir, intervalo: l.intervalo, series, alvo, restSec: lerRestSec(l.intervalo), unit: /\d\s*(s|seg|min)\b/i.test(alvo) ? 's' : 'reps' });
  }
  return { itens, notas };
}

const blank = (n: number): SetEntry[] => Array.from({ length: n }, () => ({ kg: '', reps: '', done: false }));
const fmtClock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function lastTime(sets: WorkoutSets, dateKey: string, key: string): { kg: string; reps: string; texto: string } | null {
  const dates = Object.keys(sets).filter(d => d < dateKey).sort().reverse();
  for (const d of dates) {
    const arr = (sets[d]?.[key] || []).filter(s => s.done);
    if (!arr.length) continue;
    const kg = arr[0].kg;
    const reps = arr.map(s => s.reps || '?').join(', ');
    return { kg, reps: arr[0].reps, texto: `${kg ? kg + ' kg × ' : ''}${reps}` };
  }
  return null;
}

const chipStyle = (accent?: boolean): React.CSSProperties => ({
  display: 'inline-flex', alignItems: 'center', minHeight: 28, padding: '0 12px', borderRadius: 14, fontSize: 13, fontWeight: 600,
  background: accent ? 'var(--accent-soft)' : 'var(--surface2)', color: accent ? 'var(--accent-dark)' : 'var(--muted)',
});
const inputStyle: React.CSSProperties = {
  width: '100%', minHeight: 44, boxSizing: 'border-box', border: 'none', background: 'transparent', color: 'var(--text)',
  fontFamily: 'inherit', fontSize: 17, fontWeight: 700, padding: 0, outline: 'none',
};

export function WorkoutDay({ userId, dateKey, exercises }: { userId?: string | null; dateKey: string; exercises: string }) {
  const { itens, notas } = useMemo(() => parseTreino(exercises), [exercises]);
  const [sets, setSets] = useState<WorkoutSets>({});
  const [loaded, setLoaded] = useState(!userId);
  const [progress, setProgress] = useState<ProgressStore>({});
  const [evo, setEvo] = useState<{ key: string; tela?: boolean } | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const [open, setOpen] = useState<string | null | undefined>(undefined);
  const [focus, setFocus] = useState(false);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const setsRef = useRef(sets);
  setsRef.current = sets;

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    fetchUserPlanData(userId).then(pd => { if (alive) { const d = pd as { workoutSets?: WorkoutSets; workoutProgress?: ProgressStore } | null; setSets(d?.workoutSets || {}); setProgress(d?.workoutProgress || {}); } })
      .catch(() => {}).finally(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, [userId]);

  useEffect(() => {
    if (!userId || !loaded) return;
    return registerPlanDataField('workoutSets', () => {
      const datas = Object.keys(setsRef.current).sort().slice(-90); // guarda só os últimos 90 dias
      return Object.fromEntries(datas.map(d => [d, setsRef.current[d]]));
    });
  }, [userId, loaded]);

  // resumo por exercício e dia, sem limite de tempo (alimenta os gráficos de progressão)
  useEffect(() => {
    if (!userId || !loaded) return;
    return registerPlanDataField('workoutProgress', () => mesclar(progressRef.current, setsRef.current));
  }, [userId, loaded]);

  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const touch = () => {
    if (!userId) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => requestPlanDataSave(userId), 600);
  };
  useEffect(() => () => { clearTimeout(saveTimer.current); if (userId) requestPlanDataSave(userId); }, [userId]);

  useEffect(() => {
    if (restEnd == null) return;
    const t = setInterval(() => {
      const n = Date.now(); setNow(n);
      if (n >= restEnd) {
        setRestEnd(null);
        try { navigator.vibrate?.([200, 100, 200]); } catch { /* ignora */ }
      }
    }, 250);
    return () => clearInterval(t);
  }, [restEnd]);

  const entries = (it: Item): SetEntry[] => {
    const arr = sets[dateKey]?.[it.key];
    if (!arr) return blank(it.series);
    return arr.length >= it.series ? arr : [...arr, ...blank(it.series - arr.length)];
  };
  const update = (it: Item, i: number, patch: Partial<SetEntry>) => {
    setSets(prev => {
      const day = { ...(prev[dateKey] || {}) };
      const arr = (day[it.key] ? [...day[it.key]] : blank(it.series));
      while (arr.length < it.series) arr.push({ kg: '', reps: '', done: false });
      arr[i] = { ...arr[i], ...patch };
      day[it.key] = arr;
      return { ...prev, [dateKey]: day };
    });
    touch();
  };
  const concluir = (it: Item, i: number) => {
    const cur = entries(it)[i];
    const last = lastTime(sets, dateKey, it.key);
    if (cur.done) { update(it, i, { done: false }); return; }
    update(it, i, { done: true, kg: cur.kg || last?.kg || '', reps: cur.reps || last?.reps || '' });
    if (it.restSec > 0) setRestEnd(Date.now() + it.restSec * 1000);
  };

  const feitos = itens.filter(it => entries(it).every(s => s.done)).length;
  const proximo = itens.find(it => !entries(it).every(s => s.done)) || null;
  const aberto = open === undefined ? proximo?.key ?? null : open;
  const restLeft = restEnd != null ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;

  if (!itens.length && !notas.length) return null;

  const restBar = restEnd != null && (
    <div role="timer" aria-live="off" style={{ position: 'fixed', left: 16, right: 16, bottom: 104, zIndex: 60, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 10px 10px 18px', borderRadius: 999, background: 'var(--surface-solid)', border: '1px solid var(--border)', boxShadow: '0 8px 30px rgba(0,0,0,.35)', maxWidth: 520, margin: '0 auto' }}>
      <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Descanso</span>
      <span style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--text)', flex: 1 }}>{fmtClock(restLeft)}</span>
      <button onClick={() => setRestEnd(e => (e ? e + 30000 : e))} style={{ minHeight: 44, padding: '0 14px', borderRadius: 22, border: '1px solid var(--border)', background: 'none', color: 'var(--text)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>+30 s</button>
      <button onClick={() => setRestEnd(null)} style={{ minHeight: 44, padding: '0 16px', borderRadius: 22, border: 'none', background: 'var(--accent-fill)', color: 'var(--on-accent)', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Pular</button>
    </div>
  );

  return (
    <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {itens.length > 0 && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--muted)' }}>
              <span>{feitos} de {itens.length} exercícios</span>
              {feitos === itens.length && <strong style={{ color: 'var(--success)' }}>Treino completo</strong>}
            </div>
            <div role="img" aria-label={`${feitos} de ${itens.length} exercícios feitos`} style={{ height: 8, borderRadius: 4, background: 'var(--track)', overflow: 'hidden' }}>
              <div style={{ width: `${(feitos / itens.length) * 100}%`, height: '100%', background: 'var(--accent-fill)', borderRadius: 4, transition: 'width .2s' }} />
            </div>
          </div>
          {proximo && (
            <button onClick={() => setFocus(true)} style={{ minHeight: 52, borderRadius: 26, border: 'none', background: 'var(--accent-fill)', color: 'var(--on-accent)', fontFamily: 'inherit', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>
              {feitos === 0 && !Object.keys(sets[dateKey] || {}).length ? 'Iniciar treino' : 'Continuar treino'}
            </button>
          )}
        </>
      )}

      {itens.map((it, idx) => {
        const arr = entries(it);
        const done = arr.every(s => s.done);
        const isOpen = aberto === it.key;
        const last = lastTime(sets, dateKey, it.key);
        const feitas = arr.filter(s => s.done).length;
        return (
          <div key={it.key} style={{ borderRadius: 22, border: `1px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`, background: 'var(--surface)', overflow: 'hidden', opacity: done && !isOpen ? 0.65 : 1 }}>
            <button onClick={() => setOpen(isOpen ? null : it.key)} aria-expanded={isOpen}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 16, border: 'none', background: 'none', color: 'inherit', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer', minHeight: 64 }}>
              <span style={{ flex: 'none', width: 22, fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{idx + 1}</span>
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 17, lineHeight: '22px', fontWeight: 600, color: 'var(--text)', textDecoration: done ? 'line-through' : 'none' }}>{it.nome}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--success)' }}>{it.dose}</span>
                  {it.rir && <span style={chipStyle(true)}>RIR {it.rir}</span>}
                  {it.intervalo && <span style={chipStyle()}>Descanso {it.intervalo}</span>}
                </span>
              </span>
              <span style={{ flex: 'none', minWidth: 44, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: done ? 'var(--accent-fill)' : 'var(--surface2)', color: done ? 'var(--on-accent)' : 'var(--muted)' }}>
                {done ? '✓' : `${feitas}/${it.series}`}
              </span>
            </button>
            {isOpen && (
              <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>{last ? `Última vez: ${last.texto}` : 'Sem registro anterior deste exercício'}</span>
                  {userId && <button onClick={() => setEvo({ key: it.key })} style={{ minHeight: 44, border: 'none', background: 'none', color: 'var(--accent)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer', padding: '0 4px', flex: 'none' }}>Ver evolução</button>}
                </span>
                {arr.map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ flex: 'none', width: 58, fontSize: 14, fontWeight: 700, color: 'var(--muted)', whiteSpace: 'nowrap' }}>Série {i + 1}</span>
                    <label style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 4, minHeight: 44, padding: '0 12px', borderRadius: 12, background: 'var(--surface2)' }}>
                      <input aria-label={`Carga da série ${i + 1}`} inputMode="decimal" value={s.kg} placeholder={last?.kg || '0'} onChange={e => update(it, i, { kg: e.target.value })} style={inputStyle} />
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>kg</span>
                    </label>
                    <label style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 4, minHeight: 44, padding: '0 12px', borderRadius: 12, background: 'var(--surface2)' }}>
                      <input aria-label={`Repetições da série ${i + 1}`} inputMode="numeric" value={s.reps} placeholder={it.alvo.split('-')[0].replace(/\D/g, '') || '0'} onChange={e => update(it, i, { reps: e.target.value })} style={inputStyle} />
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>{it.unit}</span>
                    </label>
                    <button aria-label={s.done ? `Desfazer série ${i + 1}` : `Concluir série ${i + 1}`} aria-pressed={s.done} onClick={() => concluir(it, i)}
                      style={{ flex: 'none', width: 44, height: 44, borderRadius: 12, border: s.done ? 'none' : '1.5px solid var(--border)', background: s.done ? 'var(--accent-fill)' : 'none', color: 'var(--on-accent)', fontSize: 20, cursor: 'pointer', padding: 0 }}>
                      {s.done ? '✓' : ''}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {notas.map((n, i) => (
        <div key={i} style={{ padding: '14px 16px', borderRadius: 22, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14, lineHeight: '20px', color: 'var(--muted)' }}>{n}</div>
      ))}

      {!focus && restBar}

      {evo && !evo.tela && <ExerciseProgressSheet userId={userId} exKey={evo.key} onClose={() => setEvo(null)} onCompare={k => setEvo({ key: k, tela: true })} />}
      {evo?.tela && <ProgressScreen userId={userId} inicial={evo.key} onClose={() => setEvo(null)} />}

      {focus && (
        <FocusMode itens={itens} entries={entries} sets={sets} dateKey={dateKey}
          update={update} concluir={concluir} restLeft={restLeft} restActive={restEnd != null}
          onSkipRest={() => setRestEnd(null)} onClose={() => setFocus(false)} />
      )}
    </div>
  );
}

function FocusMode({ itens, entries, sets, dateKey, update, concluir, restLeft, restActive, onSkipRest, onClose }: {
  itens: Item[]; entries: (it: Item) => SetEntry[]; sets: WorkoutSets; dateKey: string;
  update: (it: Item, i: number, patch: Partial<SetEntry>) => void; concluir: (it: Item, i: number) => void;
  restLeft: number; restActive: boolean; onSkipRest: () => void; onClose: () => void;
}) {
  const idx = itens.findIndex(it => !entries(it).every(s => s.done));
  const it = idx >= 0 ? itens[idx] : null;
  const arr = it ? entries(it) : [];
  const si = arr.findIndex(s => !s.done);
  const last = it ? lastTime(sets, dateKey, it.key) : null;
  const prox = idx >= 0 ? itens[idx + 1] : null;

  const box: React.CSSProperties = { display: 'flex', alignItems: 'baseline', gap: 6, minHeight: 56, padding: '0 14px', borderRadius: 16, background: 'var(--surface2)', border: '1px solid var(--border)' };
  return (
    <div role="dialog" aria-modal="true" aria-label="Treino em andamento" style={{ position: 'fixed', inset: 0, zIndex: 200, overflowY: 'auto', background: 'var(--surface-solid)', color: 'var(--text)', padding: '20px 20px 40px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, color: 'var(--muted)' }}>{it ? `Exercício ${idx + 1} de ${itens.length}` : 'Treino'}</span>
          <button onClick={onClose} style={{ minHeight: 44, padding: '0 18px', borderRadius: 22, border: '1px solid var(--border)', background: 'none', color: 'var(--text)', fontFamily: 'inherit', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>Sair</button>
        </div>
        {!it ? (
          <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ fontSize: 34, fontWeight: 500 }}>Treino completo</span>
            <span style={{ fontSize: 16, color: 'var(--muted)' }}>Todos os exercícios foram feitos. Bom trabalho!</span>
            <button onClick={onClose} style={{ marginTop: 16, minHeight: 56, borderRadius: 28, border: 'none', background: 'var(--accent-fill)', color: 'var(--on-accent)', fontFamily: 'inherit', fontSize: 17, fontWeight: 700, cursor: 'pointer' }}>Fechar</button>
          </div>
        ) : (
          <>
            <span style={{ fontSize: 32, lineHeight: '36px', fontWeight: 500, letterSpacing: '-0.02em' }}>{it.nome}</span>
            <div style={{ borderRadius: 22, border: '1px solid var(--border)', background: 'var(--surface)', padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>Série</span>
                  <span style={{ fontSize: 54, lineHeight: '56px', fontWeight: 700, letterSpacing: '-0.03em' }}>{si + 1}<span style={{ fontSize: 24, color: 'var(--muted)' }}> de {it.series}</span></span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  <span style={{ ...chipStyle(), color: 'var(--success)' }}>{it.alvo} {it.unit}</span>
                  {it.rir && <span style={chipStyle(true)}>RIR {it.rir}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {arr.map((s, i) => <span key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: s.done ? 'var(--accent-fill)' : 'var(--track)' }} />)}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>Carga</span>
                  <span style={box}><input inputMode="decimal" aria-label="Carga" value={arr[si].kg} placeholder={last?.kg || '0'} onChange={e => update(it, si, { kg: e.target.value })} style={{ ...inputStyle, fontSize: 26, minHeight: 54 }} /><span style={{ fontSize: 14, color: 'var(--muted)' }}>kg</span></span>
                </label>
                <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>Repetições</span>
                  <span style={box}><input inputMode="numeric" aria-label="Repetições" value={arr[si].reps} placeholder={it.alvo.split('-')[0].replace(/\D/g, '') || '0'} onChange={e => update(it, si, { reps: e.target.value })} style={{ ...inputStyle, fontSize: 26, minHeight: 54 }} /><span style={{ fontSize: 14, color: 'var(--muted)' }}>{it.unit}</span></span>
                </label>
              </div>
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>{last ? `Última vez: ${last.texto}` : 'Sem registro anterior deste exercício'}</span>
              <button onClick={() => concluir(it, si)} style={{ minHeight: 56, borderRadius: 28, border: 'none', background: 'var(--accent-fill)', color: 'var(--on-accent)', fontFamily: 'inherit', fontSize: 17, fontWeight: 700, cursor: 'pointer' }}>Concluir série</button>
            </div>
            {restActive && (
              <div role="timer" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 22, border: '1px solid var(--border)', background: 'var(--surface)' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>Descanso</span>
                  <span style={{ fontSize: 28, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtClock(restLeft)}</span>
                </div>
                <button onClick={onSkipRest} style={{ minHeight: 44, padding: '0 18px', borderRadius: 22, border: '1px solid var(--border)', background: 'none', color: 'var(--text)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Pular</button>
              </div>
            )}
            {prox && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '0 4px', fontSize: 14, color: 'var(--muted)' }}>
                <span>Próximo: <strong style={{ color: 'var(--text)' }}>{prox.nome}</strong></span><span>{prox.dose}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
