// src/profileSave.ts — Salvar o Perfil e refazer o plano alimentar (fluxo único).
// Usado pela tela do Perfil e pelo botão "Atualizar peso e refazer a dieta" do resumo mensal de peso,
// para os dois caminhos nunca divergirem.
import { supabase, loadUserPlan } from './supabaseClient';
import { flushAndSaveUserPlan } from './planDataQueue';
import { generatePlan } from './tacoDb';
import { appendGoalHistory, parsePesoKg } from './peso/weightInsights';
import { dataLocal } from './weeklySummary';
import type { GoalHistoryEntry, MealPlanDay, NutritionGoal, UserProfile } from './types';

// Aviso global de que o Perfil mudou fora da tela do Perfil (o App descarta a cópia que guarda em memória)
export const PROFILE_UPDATED_EVENT = 'lifeplan:profile-updated';
export function notifyProfileUpdated(profile: UserProfile): void {
  try { window.dispatchEvent(new CustomEvent<UserProfile>(PROFILE_UPDATED_EVENT, { detail: profile })); } catch { /* sem window */ }
}

// Banco ainda sem as colunas novas (target_weight, goal_history): o Perfil continua salvando sem elas.
export const colunaFaltando = (e: { code?: string; message?: string } | null | undefined): boolean =>
  !!e && (e.code === '42703' || e.code === 'PGRST204' || /target_weight|goal_history/.test(e.message || ''));

export interface ProfileSaveResult { plan: MealPlanDay[]; profile: UserProfile }

// Grava o Perfil (com peso-alvo e histórico de objetivo) e substitui as refeições do plano de 7 dias
// pelas metas recalculadas. Mantém os treinos que a pessoa já tinha aplicado a cada dia; o resto do
// plan_data (lista de compras, treinos feitos, etc.) é preservado por saveUserPlan.
// Valida peso, altura e idade; o peso-alvo inválido é ignorado aqui (a tela valida antes e avisa).
export async function saveProfileAndPlan(userId: string, form: UserProfile): Promise<ProfileSaveResult> {
  const alvo = parsePesoKg(form.target_weight ?? null);
  const base = {
    id: userId,
    weight: +form.weight,
    height: +form.height,
    age: +form.age,
    sex: form.sex,
    activity: form.activity,
    goal: form.goal,
  };
  if (!(base.weight > 0) || !(base.height > 0) || !(base.age > 0)) throw new Error('PERFIL_INCOMPLETO');

  // Guarda desde quando cada objetivo vale: o resumo mensal de peso compara com o que a dieta previa.
  const { data: atual, error: atualErr } = await supabase.from('profiles').select('goal,goal_history').eq('id', userId).maybeSingle();
  const extra = atualErr ? {} : {
    target_weight: alvo,
    goal_history: appendGoalHistory(
      Array.isArray(atual?.goal_history) ? (atual.goal_history as GoalHistoryEntry[]) : [],
      (atual?.goal as NutritionGoal | null | undefined) ?? null,
      form.goal,
      dataLocal(new Date())
    ),
  };
  let { error: profErr } = await supabase.from('profiles').upsert({ ...base, ...extra });
  if (profErr && colunaFaltando(profErr)) ({ error: profErr } = await supabase.from('profiles').upsert(base));
  if (profErr) throw profErr;

  const newPlan = generatePlan({
    weight: base.weight, height: base.height, age: base.age, sex: base.sex, activity: base.activity, goal: base.goal,
  });
  // Preserva os treinos que o usuário já tinha aplicado a cada dia.
  let mergedPlan = newPlan;
  try {
    const existingPlan = await loadUserPlan(userId);
    if (existingPlan && existingPlan.length) {
      mergedPlan = newPlan.map((day, i) => {
        const old = existingPlan[i];
        if (old && old.typeLabel) return { ...day, type: old.type, typeLabel: old.typeLabel, exercises: old.exercises };
        return day;
      });
    }
  } catch { /* ignora: segue com o plano novo */ }
  await flushAndSaveUserPlan(userId, mergedPlan);
  return { plan: mergedPlan, profile: form };
}
