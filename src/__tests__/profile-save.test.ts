// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

type Call = { table: string; op: string; payload?: unknown };
const st = vi.hoisted(() => ({
  calls: [] as Call[],
  profileRow: { data: { goal: 'manter', goal_history: [] } as unknown, error: null as unknown },
  upsertErrors: [] as unknown[],
  oldPlan: null as unknown,
  saved: null as unknown,
}));

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve(st.profileRow) }) }),
      upsert: (payload: unknown) => { st.calls.push({ table, op: 'upsert', payload }); return Promise.resolve({ error: st.upsertErrors.shift() ?? null }); },
    }),
  },
  loadUserPlan: async () => st.oldPlan,
}));
vi.mock('../planDataQueue', () => ({ flushAndSaveUserPlan: async (_u: string, p: unknown) => { st.saved = p; } }));

import { saveProfileAndPlan, colunaFaltando } from '../profileSave';
import type { UserProfile } from '../types';

const form: UserProfile = { weight: 78, height: 175, age: 30, sex: 'M' as UserProfile['sex'], activity: 'moderate' as UserProfile['activity'], goal: 'emagrecer' as UserProfile['goal'], target_weight: 72 };

beforeEach(() => {
  st.calls = []; st.upsertErrors = []; st.saved = null; st.oldPlan = null;
  st.profileRow = { data: { goal: 'manter', goal_history: [] }, error: null };
});

describe('saveProfileAndPlan', () => {
  it('grava peso-alvo e histórico de objetivo e salva o plano de 7 dias', async () => {
    const r = await saveProfileAndPlan('u1', form);
    const p = st.calls[0].payload as Record<string, unknown>;
    expect(p.weight).toBe(78);
    expect(p.target_weight).toBe(72);
    expect((p.goal_history as unknown[]).length).toBeGreaterThan(0);
    expect(r.plan).toHaveLength(7);
    expect(st.saved).toBe(r.plan);
  });

  it('banco sem as colunas novas: tenta de novo só com o básico', async () => {
    st.upsertErrors = [{ code: '42703', message: 'column target_weight does not exist' }];
    await saveProfileAndPlan('u1', form);
    expect(st.calls).toHaveLength(2);
    expect('target_weight' in (st.calls[1].payload as object)).toBe(false);
    expect((st.calls[1].payload as { weight: number }).weight).toBe(78);
  });

  it('mantém o treino de cada dia do plano antigo', async () => {
    st.oldPlan = Array.from({ length: 7 }, () => ({ type: 'gym', typeLabel: 'Peito', exercises: [{ name: 'Supino' }] }));
    const r = await saveProfileAndPlan('u1', form);
    for (const d of r.plan) { expect(d.typeLabel).toBe('Peito'); expect(d.exercises).toEqual([{ name: 'Supino' }]); }
  });

  it('peso/altura/idade ausentes: erro PERFIL_INCOMPLETO e nada é gravado', async () => {
    await expect(saveProfileAndPlan('u1', { ...form, height: '' })).rejects.toThrow('PERFIL_INCOMPLETO');
    expect(st.calls).toHaveLength(0);
    expect(st.saved).toBeNull();
  });

  it('erro real do banco interrompe antes de refazer o plano', async () => {
    st.upsertErrors = [{ code: '23505', message: 'boom' }];
    await expect(saveProfileAndPlan('u1', form)).rejects.toBeTruthy();
    expect(st.saved).toBeNull();
  });
});

describe('colunaFaltando', () => {
  it('reconhece só erros de coluna ausente', () => {
    expect(colunaFaltando({ code: '42703' })).toBe(true);
    expect(colunaFaltando({ code: 'PGRST204' })).toBe(true);
    expect(colunaFaltando({ message: 'x goal_history y' })).toBe(true);
    expect(colunaFaltando({ code: '23505', message: 'dup' })).toBe(false);
    expect(colunaFaltando(null)).toBe(false);
  });
});
