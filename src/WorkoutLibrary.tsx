// src/WorkoutLibrary.tsx — Biblioteca de treinos: lista → prévia → escolher os dias
import { useMemo, useState, type CSSProperties } from 'react';
import { BIBLIOTECA, GRUPOS, type GrupoTreino, type TreinoBiblioteca } from './workoutLibrary';
import { MODELOS, type ModeloTreino } from './workoutTemplates';
import { lerExercicios } from './workoutFormat';
import { WorkoutTemplates } from './WorkoutProfilesPage';
import type { MealPlanDay, WorkoutProfile } from './types';

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const rotuloBib = (t: TreinoBiblioteca) => `${t.nome} – ${t.foco}`;

const btn = (primary: boolean): CSSProperties => ({
  minHeight: 48, borderRadius: 14, fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', padding: '0 16px',
  border: primary ? 'none' : '1px solid var(--border)',
  background: primary ? 'var(--accent-fill, var(--accent))' : 'transparent',
  color: primary ? 'var(--on-accent, #fff)' : 'var(--text)',
});
const chip: CSSProperties = { fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: 'var(--accent-soft)', color: 'var(--text)' };

export function WorkoutLibrary({ profiles, plan, onAddToPlan, onSaveOnly, onApplyTemplate, onClose }: {
  profiles: WorkoutProfile[];
  plan: MealPlanDay[];
  onAddToPlan: (t: TreinoBiblioteca, dias: number[]) => void;
  onSaveOnly: (t: TreinoBiblioteca) => void;
  onApplyTemplate: (m: ModeloTreino) => void;
  onClose: () => void;
}) {
  const [aba, setAba] = useState<'treinos' | 'programas'>('treinos');
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState<GrupoTreino | null>(null);
  const [sel, setSel] = useState<TreinoBiblioteca | null>(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [dias, setDias] = useState<number[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);

  const noPlano = (t: TreinoBiblioteca) => {
    const l = rotuloBib(t);
    return (plan || []).map((d, i) => (d && d.typeLabel === l ? i : -1)).filter(i => i >= 0);
  };
  const salvo = (t: TreinoBiblioteca) => profiles.some(p => p.typeLabel === rotuloBib(t));

  const lista = useMemo(() => {
    const q = norm(busca.trim());
    return BIBLIOTECA.filter(t => (!grupo || t.grupo === grupo) && (!q || norm(`${t.nome} ${t.foco} ${t.exercicios}`).includes(q)));
  }, [busca, grupo]);

  const root: CSSProperties = { position: 'fixed', inset: 0, zIndex: 250, background: 'var(--surface-solid)', color: 'var(--text)', overflowY: 'auto', fontFamily: 'inherit' };
  const head = (titulo: string, voltar: () => void, rotulo: string) => (
    <div style={{ position: 'sticky', top: 0, background: 'var(--surface-solid)', zIndex: 2, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
      <button aria-label={rotulo} onClick={voltar} style={{ ...btn(false), width: 44, padding: 0, fontSize: 20 }}>‹</button>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500 }}>{titulo}</h1>
    </div>
  );

  // ── 2. Prévia
  if (sel) {
    const linhas = lerExercicios(sel.exercicios);
    const ja = noPlano(sel);
    return (
      <div style={root} role="dialog" aria-label="Prévia do treino" data-testid="lib-previa">
        {head(`${sel.nome} ${sel.foco}`, () => { setSel(null); setEscolhendo(false); }, 'Voltar')}
        <div style={{ padding: '16px 16px 150px' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={chip}>{linhas.filter(l => l.tipo === 'serie').length} exercícios</span>
            <span style={chip}>{sel.duracao}</span>
            <span style={chip}>{sel.nivel}</span>
          </div>
          <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.55, color: 'var(--muted2)' }}>{sel.descricao}</p>
          {linhas.map((l, i) => l.tipo === 'serie' ? (
            <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 14px', marginBottom: 8 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{l.nome}</div>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
                {[l.dose, l.rir && `RIR ${l.rir}`, l.intervalo && `descanso ${l.intervalo}`].filter(Boolean).join(' · ')}
              </div>
            </div>
          ) : (
            <div key={i} style={{ background: 'var(--accent-soft)', borderRadius: 14, padding: '12px 14px', marginBottom: 8, fontSize: 14, lineHeight: 1.5 }}>{l.texto}</div>
          ))}
          {aviso && <div role="status" style={{ background: 'var(--success-soft)', borderRadius: 12, padding: '10px 14px', marginTop: 8, fontSize: 14 }}>{aviso}</div>}
        </div>

        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: 'var(--surface-solid)', borderTop: '1px solid var(--border)', padding: '12px 16px calc(12px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 8, zIndex: 3 }}>
          <button style={btn(true)} onClick={() => { setDias(ja); setEscolhendo(true); }}>Colocar no meu plano</button>
          <button style={btn(false)} disabled={salvo(sel)} onClick={() => { onSaveOnly(sel); setAviso(`"${rotuloBib(sel)}" salvo na sua lista de treinos.`); }}>
            {salvo(sel) ? 'Já está na sua lista' : 'Só salvar na minha lista'}
          </button>
        </div>

        {escolhendo && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 10, display: 'flex', alignItems: 'flex-end' }} onClick={() => setEscolhendo(false)}>
            <div role="dialog" aria-label="Escolher os dias" data-testid="lib-dias" onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxHeight: '88vh', overflowY: 'auto', background: 'var(--surface-solid)', borderRadius: '22px 22px 0 0', padding: '18px 16px calc(16px + env(safe-area-inset-bottom))', border: '1px solid var(--border)' }}>
              <h2 style={{ margin: '0 0 4px', fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500 }}>Em quais dias?</h2>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 12 }}>Escolha um ou mais dias da semana.</div>
              {DIAS.map((d, i) => {
                const on = dias.includes(i);
                const atual = plan?.[i];
                const tem = atual && atual.type !== 'rest' && atual.typeLabel && atual.typeLabel !== rotuloBib(sel);
                return (
                  <button key={d} role="checkbox" aria-checked={on} onClick={() => setDias(v => on ? v.filter(x => x !== i) : [...v, i])}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 56, textAlign: 'left', padding: '8px 12px', marginBottom: 6, borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit', color: 'var(--text)',
                      border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`, background: on ? 'var(--accent-soft)' : 'var(--surface)' }}>
                    <span aria-hidden style={{ width: 24, height: 24, borderRadius: 8, flexShrink: 0, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 800,
                      border: `2px solid ${on ? 'var(--accent)' : 'var(--muted2)'}`, background: on ? 'var(--accent-fill, var(--accent))' : 'transparent', color: 'var(--on-accent, #fff)' }}>{on ? '✓' : ''}</span>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 16, fontWeight: 700 }}>{d}</span>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginTop: 1 }}>
                        {on && tem ? `Troca "${atual.typeLabel}"` : atual && atual.type !== 'rest' ? atual.typeLabel : 'Descanso'}
                      </span>
                    </span>
                  </button>
                );
              })}
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button style={{ ...btn(false), flex: 1 }} onClick={() => setEscolhendo(false)}>Cancelar</button>
                <button style={{ ...btn(true), flex: 2, opacity: dias.length ? 1 : .5 }} disabled={!dias.length}
                  onClick={() => { onAddToPlan(sel, dias); onClose(); }}>
                  Aplicar em {dias.length} {dias.length === 1 ? 'dia' : 'dias'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── 1. Biblioteca
  const seg = (k: 'treinos' | 'programas', t: string) => (
    <button role="tab" aria-selected={aba === k} onClick={() => setAba(k)}
      style={{ flex: 1, minHeight: 44, borderRadius: 12, border: 'none', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer',
        background: aba === k ? 'var(--accent-fill, var(--accent))' : 'transparent', color: aba === k ? 'var(--on-accent, #fff)' : 'var(--text)' }}>{t}</button>
  );
  return (
    <div style={root} role="dialog" aria-label="Biblioteca de treinos" data-testid="lib-lista">
      {head('Biblioteca de treinos', onClose, 'Fechar biblioteca')}
      <div style={{ padding: '14px 16px 60px' }}>
        <div role="tablist" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)', marginBottom: 14 }}>
          {seg('treinos', 'Treinos')}{seg('programas', 'Programas da semana')}
        </div>

        {aba === 'programas' ? (
          <>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.5 }}>Programas montam a semana inteira de uma vez.</div>
            <WorkoutTemplates onApply={m => { onApplyTemplate(m); onClose(); }} />
            {MODELOS.length === 0 && <div style={{ color: 'var(--muted)' }}>Nenhum programa disponível.</div>}
          </>
        ) : (
          <>
            <input aria-label="Buscar treino ou exercício" placeholder="Buscar treino ou exercício" value={busca} onChange={e => setBusca(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', minHeight: 48, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', padding: '0 14px', fontSize: 16, fontFamily: 'inherit', marginBottom: 12 }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingBottom: 10, marginBottom: 4 }}>
              {([null, ...GRUPOS] as (GrupoTreino | null)[]).map(g => (
                <button key={g || 'todos'} aria-pressed={grupo === g} onClick={() => setGrupo(g)}
                  style={{ flexShrink: 0, minHeight: 40, padding: '0 14px', borderRadius: 999, fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                    border: `1px solid ${grupo === g ? 'var(--accent)' : 'var(--border)'}`, background: grupo === g ? 'var(--accent-soft)' : 'var(--surface)', color: 'var(--text)' }}>{g || 'Todos'}</button>
              ))}
            </div>
            {lista.map(t => {
              const ja = noPlano(t);
              const n = lerExercicios(t.exercicios).filter(l => l.tipo === 'serie').length;
              return (
                <button key={t.id} onClick={() => { setSel(t); setAviso(null); }} data-testid="lib-card"
                  style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '14px 16px', marginBottom: 10, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontFamily: 'inherit' }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 500 }}>{t.nome}</span>
                    <span style={{ display: 'block', fontSize: 14, color: 'var(--muted)', margin: '2px 0 8px' }}>{t.foco}</span>
                    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={chip}>{n} exercícios</span><span style={chip}>{t.duracao}</span><span style={chip}>{t.nivel}</span>
                    </span>
                  </span>
                  {ja.length > 0
                    ? <span style={{ ...chip, background: 'var(--success-soft)', flexShrink: 0 }}>No plano · {ja.map(i => DIAS[i]).join(', ')}</span>
                    : <span aria-hidden style={{ width: 36, height: 36, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 22, background: 'var(--accent-soft)', flexShrink: 0 }}>+</span>}
                </button>
              );
            })}
            {lista.length === 0 && <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>Nenhum treino encontrado.</div>}
          </>
        )}
      </div>
    </div>
  );
}
