// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Res = { data: unknown; error: unknown };
const db = vi.hoisted(() => ({ tables: {} as Record<string, Res>, fromCalls: [] as string[] }));

vi.mock('../supabaseClient', () => {
  const chain = (res: Res) => {
    const c: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'not', 'gte', 'lte', 'order', 'in']) c[m] = () => c;
    c.maybeSingle = () => Promise.resolve(res);
    c.then = (ok: (r: Res) => unknown, ko: (e: unknown) => unknown) => Promise.resolve(res).then(ok, ko);
    return c;
  };
  return {
    supabase: { from: (t: string) => { db.fromCalls.push(t); return chain(db.tables[t] ?? { data: null, error: null }); } },
    fetchUserPlanData: async () => ({ workoutLog: {}, workoutGoalPerWeek: 3 }),
    extractPlanDays: () => null,
  };
});

import { atualizarPesoDoPerfil, escolherBancoHabitos, loadMonthInsight } from '../peso/weightData';
import { createDefaultDb } from '../habitos/habitsStorage';
import type { HabitsDatabase } from '../habitos/habitsTypes';

const U = 'u1';
const iso = (d: number) => `2026-12-${String(d).padStart(2, '0')}`;
const pesos = Array.from({ length: 30 }, (_, i) => ({ recorded_at: iso(i + 1), weight_kg: i + 1 <= 3 ? 80.0 : i + 1 >= 28 ? 79.2 : 79.5 }));

// Banco de Hábitos com a dieta de todos os dias de dezembro marcada como `followed`
function habitos(followed: 'full' | 'partial'): HabitsDatabase {
  const base = createDefaultDb();
  const records: HabitsDatabase['records'] = {};
  for (let d = 1; d <= 31; d++) records[iso(d)] = { diet: { meals: { m1: { followed } } } } as HabitsDatabase['records'][string];
  return { ...base, records };
}
const setLocal = (d: HabitsDatabase) => {
  localStorage.setItem('habitsAppV4', JSON.stringify(d));
  localStorage.setItem('habitsAppV4_uid', U);
};
const adesao = async () => {
  const r = (await loadMonthInsight(U, 2026, 12)).resultado;
  if (r.status !== 'ok') throw new Error('esperava ok, veio ' + r.status);
  return r.dieta;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 31, 12, 0, 0));
  localStorage.clear();
  db.fromCalls = [];
  db.tables = {
    body_metrics: { data: pesos, error: null },
    profiles: { data: { weight: 82, goal: 'emagrecer', target_weight: null, goal_history: [] }, error: null },
    app_data: { data: null, error: null },
  };
});
afterEach(() => vi.useRealTimers());

describe('escolherBancoHabitos', () => {
  it('prefere a nuvem, cai para o local e ignora blobs sem "records"', () => {
    const nuvem = habitos('full'), local = habitos('partial');
    expect(escolherBancoHabitos(nuvem, local)).toBe(nuvem);
    expect(escolherBancoHabitos(null, local)).toBe(local);
    expect(escolherBancoHabitos({}, local)).toBe(local);          // blob vazio na nuvem
    expect(escolherBancoHabitos('lixo', null)).toBeNull();
    expect(escolherBancoHabitos(undefined, undefined)).toBeNull();
  });

  it('completa dietPlan ausente em blobs antigos, sem mexer no original', () => {
    const antigo = { ...habitos('full'), dietPlan: undefined } as unknown as HabitsDatabase;
    const r = escolherBancoHabitos(antigo, null)!;
    expect(r.dietPlan).toEqual([]);
    expect((antigo as { dietPlan?: unknown }).dietPlan).toBeUndefined();
  });
});

describe('loadMonthInsight — origem da dieta', () => {
  it('usa a dieta da nuvem mesmo sem nada neste aparelho', async () => {
    db.tables.app_data = { data: { data: habitos('full') }, error: null };
    const d = await adesao();
    expect(db.fromCalls).toContain('app_data');
    expect(d.adesaoPct).toBe(100);
    expect(d.leitura).toBe('dentro');
  });

  it('a nuvem vence a cópia local quando as duas existem', async () => {
    setLocal(habitos('full'));
    db.tables.app_data = { data: { data: habitos('partial') }, error: null };
    expect((await adesao()).adesaoPct).toBe(50);
  });

  it('com erro de rede na nuvem, usa a cópia local como reserva', async () => {
    setLocal(habitos('full'));
    db.tables.app_data = { data: null, error: { message: 'offline' } };
    expect((await adesao()).adesaoPct).toBe(100);
  });

  it('com blob vazio na nuvem, usa a cópia local', async () => {
    setLocal(habitos('full'));
    db.tables.app_data = { data: { data: {} }, error: null };
    expect((await adesao()).adesaoPct).toBe(100);
  });

  it('sem dieta em lugar nenhum, não compara (e não inventa)', async () => {
    const d = await adesao();
    expect(d.adesaoPct).toBeNull();
    expect(d.leitura).toBe('sem-dieta');
  });

  it('ignora a cópia local de outra conta', async () => {
    setLocal(habitos('full'));
    localStorage.setItem('habitsAppV4_uid', 'outra-pessoa');
    expect((await adesao()).leitura).toBe('sem-dieta');
  });
});

describe('atualizarPesoDoPerfil', () => {
  it('Perfil sem altura/idade: PERFIL_INCOMPLETO, sem tocar no plano', async () => {
    db.tables.profiles = { data: { goal: 'manter', sex: 'M', activity: 'moderate' }, error: null };
    await expect(atualizarPesoDoPerfil(U, 78)).rejects.toThrow('PERFIL_INCOMPLETO');
  });
  it('peso inválido é recusado', async () => {
    await expect(atualizarPesoDoPerfil(U, 0)).rejects.toThrow('PERFIL_INCOMPLETO');
  });
});
