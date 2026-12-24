// src/workoutProgress.ts — resumo de progressão de carga por exercício e dia.
// O registro por série (workoutSets) guarda só os últimos 90 dias; aqui cada dia vira
// [carga máx, 1RM estimado, volume] e fica guardado sem limite (poucos bytes por dia).
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchUserPlanData } from './supabaseClient';
import { registerPlanDataField, requestPlanDataSave } from './planDataQueue';
import type { SetEntry, WorkoutSets } from './WorkoutDay';

export type Metric = 'carga' | '1rm' | 'volume';
export type DiaResumo = [number, number, number];
/** exercício (chave) → data AAAA-MM-DD → [carga máx, 1RM, volume] */
export type ProgressStore = Record<string, Record<string, DiaResumo>>;
/** chave de origem → chave de destino (exercícios unidos) */
export type Aliases = Record<string, string>;

const num = (s: string): number => { const n = parseFloat(String(s).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };

export function resumir(entries: SetEntry[]): DiaResumo | null {
  let kg = 0, e1 = 0, vol = 0;
  for (const s of entries) {
    if (!s.done) continue;
    const c = num(s.kg); if (!c) continue;
    const r = Math.max(1, Math.round(num(s.reps)) || 1);
    kg = Math.max(kg, c); e1 = Math.max(e1, c * (1 + r / 30)); vol += c * r;
  }
  return kg ? [kg, Math.round(e1 * 10) / 10, Math.round(vol)] : null;
}

/** Atualiza o resumo com o registro por série (dias presentes em `sets` são recalculados). */
export function mesclar(store: ProgressStore, sets: WorkoutSets): ProgressStore {
  const out: ProgressStore = {};
  for (const [k, v] of Object.entries(store || {})) out[k] = { ...v };
  for (const [data, dia] of Object.entries(sets || {})) {
    for (const [key, entries] of Object.entries(dia || {})) {
      const r = resumir(entries || []);
      if (r) (out[key] ||= {})[data] = r;
      else if (out[key]) { delete out[key][data]; if (!Object.keys(out[key]).length) delete out[key]; }
    }
  }
  return out;
}

export const base = (key: string) => key.replace(/#\d+$/, '');
export function resolver(key: string, aliases: Aliases): string {
  let k = base(key);
  for (let i = 0; i < 6 && aliases[k] && aliases[k] !== k; i++) k = base(aliases[k]);
  return k;
}
export const nomeDe = (key: string) => { const k = base(key); return k.charAt(0).toUpperCase() + k.slice(1); };

export interface PontoDia { d: string; kg: number; e1: number; vol: number }
export function serieDe(store: ProgressStore, aliases: Aliases, canon: string): PontoDia[] {
  const por: Record<string, PontoDia> = {};
  for (const [key, dias] of Object.entries(store)) {
    if (resolver(key, aliases) !== canon) continue;
    for (const [d, [kg, e1, vol]] of Object.entries(dias)) {
      const p = por[d] || (por[d] = { d, kg: 0, e1: 0, vol: 0 });
      p.kg = Math.max(p.kg, kg); p.e1 = Math.max(p.e1, e1); p.vol += vol;
    }
  }
  return Object.values(por).sort((a, b) => a.d.localeCompare(b.d));
}
export const valorDe = (p: PontoDia, m: Metric) => (m === 'carga' ? p.kg : m === '1rm' ? p.e1 : p.vol);

export function listar(store: ProgressStore, aliases: Aliases): { key: string; nome: string; n: number }[] {
  const keys = new Set(Object.keys(store).map(k => resolver(k, aliases)));
  return [...keys].map(key => ({ key, nome: nomeDe(key), n: serieDe(store, aliases, key).length }))
    .sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome));
}

export function corteDoPeriodo(p: '4s' | '3m' | '6m' | 'tudo'): string {
  if (p === 'tudo') return '0000-00-00';
  const dias = p === '4s' ? 28 : p === '3m' ? 91 : 182;
  const d = new Date(Date.now() - dias * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface ConfigProg { sel: string[]; metric: Metric; period: '4s' | '3m' | '6m' | 'tudo'; modo: 'sobrepor' | 'separado'; pct: boolean }
const CFG_KEY = 'lifeplan_prog_cfg';
export const cfgPadrao: ConfigProg = { sel: [], metric: 'carga', period: '3m', modo: 'sobrepor', pct: true };
export function lerCfg(): ConfigProg {
  try { return { ...cfgPadrao, ...(JSON.parse(localStorage.getItem(CFG_KEY) || '{}') as Partial<ConfigProg>) }; } catch { return cfgPadrao; }
}
export function gravarCfg(c: ConfigProg) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch { /* sem armazenamento */ } }

/** Carrega o resumo (já mesclado com o registro recente) e as uniões de nomes. */
export function useProgresso(userId?: string | null) {
  const [store, setStore] = useState<ProgressStore>({});
  const [aliases, setAliasesState] = useState<Aliases>({});
  const [loaded, setLoaded] = useState(!userId);
  const ref = useRef<Aliases>({});
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    fetchUserPlanData(userId, { fresh: true }).then(pd => {
      if (!alive) return;
      const d = (pd || {}) as { workoutProgress?: ProgressStore; workoutAliases?: Aliases; workoutSets?: WorkoutSets };
      setStore(mesclar(d.workoutProgress || {}, d.workoutSets || {}));
      ref.current = d.workoutAliases || {}; setAliasesState(ref.current);
    }).catch(() => {}).finally(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, [userId]);
  useEffect(() => {
    if (!userId || !loaded) return;
    return registerPlanDataField('workoutAliases', () => ref.current);
  }, [userId, loaded]);
  const setAliases = useCallback((a: Aliases) => {
    ref.current = a; setAliasesState(a);
    if (userId) requestPlanDataSave(userId);
  }, [userId]);
  return { store, aliases, loaded, setAliases };
}
