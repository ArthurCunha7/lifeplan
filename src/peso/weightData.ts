// src/peso/weightData.ts — Acesso a dados do peso: lê/grava body_metrics e monta a entrada do insight mensal.
// A lógica de cálculo fica em weightInsights.ts (pura); aqui só há rede e leitura de dados locais.
import { supabase, fetchUserPlanData, extractPlanDays } from '../supabaseClient';
import { readScopedLocal } from '../planDataQueue';
import { dietDayScore } from '../habitos/habitsAnalytics';
import type { HabitsDatabase } from '../habitos/habitsTypes';
import type { GoalHistoryEntry, NutritionGoal } from '../types';
import { dataLocal } from '../weeklySummary';
import { analisarPesoMensal, diasDoMes, parsePesoKg, type PesoMensal, type PesoRegistro } from './weightInsights';

const DIA_MS = 86400000;

// Últimos ~13 meses de peso (suficiente para o mês atual, o anterior e médias móveis)
export async function fetchBodyWeights(userId: string): Promise<PesoRegistro[]> {
  const desde = dataLocal(new Date(Date.now() - 400 * DIA_MS));
  const { data, error } = await supabase
    .from('body_metrics')
    .select('recorded_at,weight_kg')
    .eq('user_id', userId)
    .not('weight_kg', 'is', null)
    .gte('recorded_at', desde)
    .order('recorded_at', { ascending: true });
  if (error) throw error;
  return (data || []) as PesoRegistro[];
}

// Grava só o peso do dia. O upsert atualiza apenas as colunas enviadas, então músculo, gordura,
// observações e foto que já existem nesse dia são preservados.
export async function saveWeight(userId: string, kg: number | string, data: string = dataLocal(new Date())): Promise<number> {
  const valor = parsePesoKg(kg);
  if (valor == null) throw new Error('Digite um peso entre 20 e 400 kg.');
  const { error } = await supabase
    .from('body_metrics')
    .upsert({ user_id: userId, recorded_at: data, weight_kg: valor }, { onConflict: 'user_id,recorded_at' });
  if (error) throw error;
  return valor;
}

export interface PerfilPeso {
  pesoPerfilKg: number | null;
  objetivo: NutritionGoal | null;
  pesoAlvoKg: number | null;
  historicoObjetivo: GoalHistoryEntry[];
}

// Colunas novas (target_weight, goal_history) podem ainda não existir no banco: cai para as antigas.
export async function loadPerfilPeso(userId: string): Promise<PerfilPeso> {
  const vazio: PerfilPeso = { pesoPerfilKg: null, objetivo: null, pesoAlvoKg: null, historicoObjetivo: [] };
  try {
    let r = await supabase.from('profiles').select('weight,goal,target_weight,goal_history').eq('id', userId).maybeSingle();
    if (r.error) r = (await supabase.from('profiles').select('weight,goal').eq('id', userId).maybeSingle()) as typeof r;
    const d = r.data as { weight?: unknown; goal?: unknown; target_weight?: unknown; goal_history?: unknown } | null;
    if (!d) return vazio;
    return {
      pesoPerfilKg: parsePesoKg(d.weight as number | string | null),
      objetivo: (d.goal as NutritionGoal | null) || null,
      pesoAlvoKg: parsePesoKg(d.target_weight as number | string | null),
      historicoObjetivo: Array.isArray(d.goal_history) ? (d.goal_history as GoalHistoryEntry[]) : [],
    };
  } catch {
    return vazio;
  }
}

// Nota de dieta (0-100) de cada dia entre `de` e `ate`, a partir dos Hábitos deste aparelho
function dietaPorDia(db: HabitsDatabase | null, nutritionDays: ReturnType<typeof extractPlanDays>, de: Date, ate: Date): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  if (!db?.records) return out;
  for (const d = new Date(de); d <= ate; d.setDate(d.getDate() + 1)) {
    const key = dataLocal(d);
    try { out[key] = dietDayScore(db, key, nutritionDays); } catch { out[key] = null; }
  }
  return out;
}

export interface InsightCarregado {
  resultado: PesoMensal;
  perfil: PerfilPeso;
}

// Reúne Perfil, treinos e dieta e calcula o insight de um mês.
// `registros` pode ser passado para evitar uma segunda ida ao banco.
export async function loadMonthInsight(userId: string, ano: number, mes: number, registros?: PesoRegistro[]): Promise<InsightCarregado> {
  const hoje = new Date();
  const [regs, perfil, pd] = await Promise.all([
    registros ? Promise.resolve(registros) : fetchBodyWeights(userId),
    loadPerfilPeso(userId),
    fetchUserPlanData(userId).catch(() => null),
  ]);
  const db = readScopedLocal<HabitsDatabase>('habitsAppV4', userId);
  const nutritionDays = extractPlanDays(pd);
  const inicio = new Date(ano, mes - 1, 1);
  const fimMes = new Date(ano, mes - 1, diasDoMes(ano, mes));
  fimMes.setDate(fimMes.getDate() + 6); // semanas que começam no fim do mês terminam no seguinte
  const ate = fimMes < hoje ? fimMes : hoje;
  const resultado = analisarPesoMensal({
    ano, mes, hoje,
    registros: regs,
    objetivoAtual: perfil.objetivo,
    historicoObjetivo: perfil.historicoObjetivo,
    pesoAlvoKg: perfil.pesoAlvoKg,
    pesoPerfilKg: perfil.pesoPerfilKg,
    dietaPorDia: dietaPorDia(db, nutritionDays, inicio, ate),
    treinos: pd?.workoutLog || null,
    metaTreinosSemana: pd?.workoutGoalPerWeek || null,
  });
  return { resultado, perfil };
}
