// src/peso/weightInsights.ts — Insight mensal de peso (lógica pura, sem rede e sem React).
//
// Compara, no mesmo intervalo de tempo:
//   1) o peso REAL (média dos primeiros registros do mês x média dos últimos);
//   2) o peso ESPERADO pelo objetivo do Perfil (balanço diário de kcal / 7700 kcal por kg),
//      ajustado pela dieta que a pessoa de fato seguiu (nota por refeição dos Hábitos);
//   3) treinos e dieta, semana a semana, só como RELAÇÃO (nunca afirma que um causou o outro).
// Nenhum texto devolvido tem valores em reais.
import { GOAL_ADJUSTMENTS } from '../tacoDb';
import { LIMITE_BOM, META_TREINOS_PADRAO, dataLocal } from '../weeklySummary';
import type { GoalHistoryEntry, NutritionGoal, WorkoutLog } from '../types';

export type { GoalHistoryEntry };

export const KCAL_POR_KG = 7700;
export const MIN_REGISTROS = 6;          // dias com peso para o mês poder ser analisado
export const MIN_VAO_DIAS = 14;          // distância mínima entre início e fim para falar em ritmo
export const TOLERANCIA_KG = 0.5;        // oscilação normal da balança (água, sal, horário)
export const MIN_DIAS_DIETA = 7;         // dias com dieta registrada para comparar com o objetivo
export const MIN_SEMANAS_GRUPO = 2;      // semanas em cada grupo para comparar dieta/treino
export const MIN_DIF_SEMANAS_KG = 0.3;   // diferença entre grupos para valer o aviso
export const RITMO_RAPIDO_PCT = 1;       // % do peso por semana
export const PERFIL_DESATUALIZADO_KG = 3;
export const PERFIL_DESATUALIZADO_PCT = 4;
export const ALVO_ATINGIDO_KG = 0.3;
export const MAX_SEMANAS_PROJECAO = 104;
export const PESO_MIN_KG = 20;
export const PESO_MAX_KG = 400;

export interface PesoRegistro { recorded_at: string; weight_kg: number | string | null }

export interface PesoMensalInput {
  ano: number;
  mes: number; // 1..12
  hoje?: Date;
  registros: PesoRegistro[];
  objetivoAtual?: NutritionGoal | null;
  historicoObjetivo?: GoalHistoryEntry[] | null;
  pesoAlvoKg?: number | null;
  pesoPerfilKg?: number | null;
  dietaPorDia?: Record<string, number | null> | null; // 0-100 por data
  treinos?: WorkoutLog | null;
  metaTreinosSemana?: number | null;
}

export interface PontoPeso { data: string; kg: number; mm7: number }

export type LeituraObjetivo = 'dentro' | 'menos' | 'mais' | 'oposto' | 'variou' | 'sem-dieta' | 'curto' | 'sem-objetivo';

export interface DietaVsPeso {
  leitura: LeituraObjetivo;
  objetivo: NutritionGoal | null;
  objetivoLabel: string;
  ajusteKcalDia: number | null;
  adesaoPct: number | null;
  diasComDieta: number;
  esperadoKg: number | null;          // se a dieta fosse 100% seguida
  esperadoAjustadoKg: number | null;  // proporcional à adesão
  realKg: number;
  frase: string;
}

export interface ComparacaoSemanas {
  grupoBom: { n: number; mediaKg: number };
  grupoOutro: { n: number; mediaKg: number };
  frase: string;
}

export interface TreinoMes {
  total: number;
  mediaPorSemana: number;
  meta: number;
  semanasCompletas: number;
  semanasNaMeta: number;
  frase: string;
}

export type ProjecaoAlvo =
  | { status: 'atingida'; alvoKg: number; frase: string }
  | { status: 'sem-ritmo'; alvoKg: number; faltaKg: number; frase: string }
  | { status: 'afastando'; alvoKg: number; faltaKg: number; frase: string }
  | { status: 'longe'; alvoKg: number; faltaKg: number; frase: string }
  | { status: 'ok'; alvoKg: number; faltaKg: number; semanas: number; dataEstimada: string; frase: string };

export interface PesoMensalOk {
  periodo: string;
  ano: number;
  mes: number;
  diasNoMes: number;
  diasPassados: number;
  registros: number;
  consistenciaPct: number;
  pontos: PontoPeso[];
  inicioKg: number;
  fimKg: number;
  deltaKg: number;
  deltaPct: number;
  vaoDias: number;
  ritmoSemanalKg: number | null;
  minKg: number;
  maxKg: number;
  mediaKg: number;
  mesAnterior: { deltaKg: number; ritmoSemanalKg: number | null } | null;
  dieta: DietaVsPeso;
  semanasDieta: ComparacaoSemanas | null;
  treino: TreinoMes | null;
  semanasTreino: ComparacaoSemanas | null;
  alvo: ProjecaoAlvo | null;
  perfil: { perfilKg: number; atualKg: number; diffKg: number; frase: string } | null;
  avisos: string[];
  resumo: string;
}

export type PesoMensal =
  | { status: 'sem-dados' }
  | { status: 'faltam-dados'; registros: number; minimo: number }
  | ({ status: 'ok' } & PesoMensalOk);

// ── Utilidades de data e número ──────────────────────────────────────────────
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const pad = (n: number): string => String(n).padStart(2, '0');
const isoDe = (a: number, m: number, d: number): string => `${a}-${pad(m)}-${pad(d)}`;
const parse = (s: string): Date => new Date(s + 'T12:00:00');
export const diasDoMes = (ano: number, mes: number): number => new Date(ano, mes, 0).getDate();
const diffDias = (a: string, b: string): number => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
const addDiasISO = (s: string, n: number): string => { const d = parse(s); d.setDate(d.getDate() + n); return dataLocal(d); };
const segundaDe = (s: string): string => addDiasISO(s, -((parse(s).getDay() + 6) % 7));
const media = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const r1 = (x: number): number => Math.round(x * 10) / 10;

export const fmtKg = (v: number): string => {
  const r = r1(v);
  return (r < 0 ? '−' : '') + Math.abs(r).toFixed(1).replace('.', ',') + ' kg';
};
export const fmtDeltaKg = (v: number): string => {
  const r = r1(v);
  if (r === 0) return '0,0 kg';
  return (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1).replace('.', ',') + ' kg';
};
export const fmtDeltaPct = (v: number): string => {
  const r = r1(v);
  if (r === 0) return '0,0%';
  return (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1).replace('.', ',') + '%';
};
const plural = (n: number, um: string, varios: string): string => (n === 1 ? um : varios);

// "76,4", "76.4" ou "76" -> 76.4 (uma casa). Fora de 20–400 kg ou texto inválido -> null.
export function parsePesoKg(txt: string | number | null | undefined): number | null {
  if (txt == null) return null;
  const n = typeof txt === 'number' ? txt : parseFloat(String(txt).trim().replace(',', '.'));
  if (!isFinite(n) || n < PESO_MIN_KG || n > PESO_MAX_KG) return null;
  return r1(n);
}

// ── Histórico do objetivo do Perfil ──────────────────────────────────────────
export function objetivoEm(
  data: string,
  historico: GoalHistoryEntry[] | null | undefined,
  atual: NutritionGoal | null | undefined
): NutritionGoal | null {
  const h = [...(historico || [])].filter(e => e && e.from && GOAL_ADJUSTMENTS[e.goal]).sort((a, b) => a.from.localeCompare(b.from));
  if (h.length) {
    let g: NutritionGoal | null = null;
    for (const e of h) if (e.from <= data) g = e.goal;
    return g ?? h[0].goal;
  }
  return atual && GOAL_ADJUSTMENTS[atual] ? atual : null;
}

// Chamado ao salvar o Perfil: só acrescenta quando o objetivo realmente mudou.
// Sem histórico prévio e com objetivo anterior diferente, o anterior vale "desde sempre" (1970-01-01).
export function appendGoalHistory(
  historico: GoalHistoryEntry[] | null | undefined,
  objetivoAnterior: NutritionGoal | null | undefined,
  objetivoNovo: NutritionGoal,
  hojeISO: string
): GoalHistoryEntry[] {
  const h = [...(historico || [])].sort((a, b) => a.from.localeCompare(b.from));
  if (!h.length) {
    if (objetivoAnterior && objetivoAnterior !== objetivoNovo) {
      return [{ from: '1970-01-01', goal: objetivoAnterior }, { from: hojeISO, goal: objetivoNovo }];
    }
    return [{ from: '1970-01-01', goal: objetivoNovo }];
  }
  const ultimo = h[h.length - 1];
  if (ultimo.goal === objetivoNovo) return h;
  // mudou duas vezes no mesmo dia: a última escolha vence
  if (ultimo.from === hojeISO) return [...h.slice(0, -1), { from: hojeISO, goal: objetivoNovo }];
  return [...h, { from: hojeISO, goal: objetivoNovo }];
}

// Janela em que a Início mostra o resumo completo: últimos 3 dias do mês (o mês que está acabando)
// e primeiros 7 dias do seguinte (o mês que acabou de fechar).
export function janelaInsightInicio(hoje: Date): { ano: number; mes: number; fechado: boolean } | null {
  const ano = hoje.getFullYear(), mes = hoje.getMonth() + 1, dia = hoje.getDate();
  if (dia <= 7) return mes === 1 ? { ano: ano - 1, mes: 12, fechado: true } : { ano, mes: mes - 1, fechado: true };
  if (dia >= diasDoMes(ano, mes) - 2) return { ano, mes, fechado: false };
  return null;
}

export function nomeDoMes(ano: number, mes: number): string {
  return `${MESES[mes - 1]} de ${ano}`;
}

// ── Núcleo: variação de um mês ───────────────────────────────────────────────
interface Ponto { data: string; kg: number }
interface Variacao { inicioKg: number; fimKg: number; deltaKg: number; ancoraIni: string; ancoraFim: string; vaoDias: number; ritmoSemanalKg: number | null }

function dataMedia(grupo: Ponto[]): string {
  const base = grupo[0].data;
  return addDiasISO(base, Math.round(media(grupo.map(p => diffDias(base, p.data)))));
}

// Média dos primeiros x média dos últimos registros (até 3 de cada lado): a balança oscila ±1 kg por dia.
function variacaoDoMes(pts: Ponto[]): Variacao | null {
  const n = pts.length;
  if (n < MIN_REGISTROS) return null;
  const k = Math.min(3, Math.floor(n / 2));
  const ini = pts.slice(0, k), fim = pts.slice(-k);
  const inicioKg = media(ini.map(p => p.kg)), fimKg = media(fim.map(p => p.kg));
  const ancoraIni = dataMedia(ini), ancoraFim = dataMedia(fim);
  const vaoDias = diffDias(ancoraIni, ancoraFim);
  const deltaKg = fimKg - inicioKg;
  return { inicioKg, fimKg, deltaKg, ancoraIni, ancoraFim, vaoDias, ritmoSemanalKg: vaoDias >= MIN_VAO_DIAS ? deltaKg / (vaoDias / 7) : null };
}

function pontosDoMes(todos: Ponto[], ano: number, mes: number, limite: string): Ponto[] {
  const ini = isoDe(ano, mes, 1), fim = isoDe(ano, mes, diasDoMes(ano, mes));
  return todos.filter(p => p.data >= ini && p.data <= fim && p.data <= limite);
}

function rotuloObjetivo(g: NutritionGoal | null): string {
  return g ? GOAL_ADJUSTMENTS[g].label.replace(/\s*\(.*\)\s*$/, '') : '';
}

function comparar(
  semanas: Array<{ delta: number; bom: boolean }>,
  fraseFn: (bom: { n: number; mediaKg: number }, outro: { n: number; mediaKg: number }) => string
): ComparacaoSemanas | null {
  const A = semanas.filter(s => s.bom), B = semanas.filter(s => !s.bom);
  if (A.length < MIN_SEMANAS_GRUPO || B.length < MIN_SEMANAS_GRUPO) return null;
  const grupoBom = { n: A.length, mediaKg: media(A.map(s => s.delta)) };
  const grupoOutro = { n: B.length, mediaKg: media(B.map(s => s.delta)) };
  if (Math.abs(grupoBom.mediaKg - grupoOutro.mediaKg) < MIN_DIF_SEMANAS_KG) return null;
  return { grupoBom, grupoOutro, frase: fraseFn(grupoBom, grupoOutro) };
}

// ── API principal ────────────────────────────────────────────────────────────
export function analisarPesoMensal(entrada: PesoMensalInput): PesoMensal {
  const hoje = entrada.hoje || new Date();
  const hojeISO = dataLocal(hoje);
  const { ano, mes } = entrada;
  const diasNoMes = diasDoMes(ano, mes);
  const primeiro = isoDe(ano, mes, 1), ultimo = isoDe(ano, mes, diasNoMes);
  if (hojeISO < primeiro) return { status: 'sem-dados' };

  // um peso por data, só valores plausíveis
  const porData = new Map<string, number>();
  for (const r of entrada.registros || []) {
    const kg = parsePesoKg(r?.weight_kg as number | string | null);
    if (kg != null && r.recorded_at) porData.set(String(r.recorded_at).slice(0, 10), kg);
  }
  const todos: Ponto[] = [...porData.entries()].map(([data, kg]) => ({ data, kg })).sort((a, b) => a.data.localeCompare(b.data));
  const doMes = pontosDoMes(todos, ano, mes, hojeISO);
  if (!doMes.length) return { status: 'sem-dados' };
  const v = variacaoDoMes(doMes);
  if (!v) return { status: 'faltam-dados', registros: doMes.length, minimo: MIN_REGISTROS };

  const diasPassados = hojeISO > ultimo ? diasNoMes : parseInt(hojeISO.slice(8, 10), 10);
  const consistenciaPct = Math.min(100, Math.round((doMes.length / Math.max(1, diasPassados)) * 100));
  const pontos: PontoPeso[] = doMes.map(p => {
    const janela = todos.filter(q => q.data <= p.data && diffDias(q.data, p.data) <= 6);
    return { data: p.data, kg: p.kg, mm7: r1(media(janela.map(q => q.kg))) };
  });
  const kgs = doMes.map(p => p.kg);
  const deltaPct = (v.deltaKg / v.inicioKg) * 100;

  // mês anterior, com as mesmas regras
  const anoAnt = mes === 1 ? ano - 1 : ano, mesAnt = mes === 1 ? 12 : mes - 1;
  const vAnt = variacaoDoMes(pontosDoMes(todos, anoAnt, mesAnt, hojeISO));
  const mesAnterior = vAnt ? { deltaKg: vAnt.deltaKg, ritmoSemanalKg: vAnt.ritmoSemanalKg } : null;

  // ── objetivo x dieta x peso real, na mesma janela das âncoras ──
  const dietaPorDia = entrada.dietaPorDia || {};
  let somaKcal = 0, diasSemObjetivo = 0, ajusteMedio: number | null = null;
  const objetivosVistos: NutritionGoal[] = [];
  for (let i = 1; i <= v.vaoDias; i++) {
    const d = addDiasISO(v.ancoraIni, i);
    const g = objetivoEm(d, entrada.historicoObjetivo, entrada.objetivoAtual);
    if (!g) { diasSemObjetivo++; continue; }
    somaKcal += GOAL_ADJUSTMENTS[g].delta;
    objetivosVistos.push(g);
  }
  const objetivoFim = objetivoEm(v.ancoraFim, entrada.historicoObjetivo, entrada.objetivoAtual);
  const semObjetivo = !objetivoFim || diasSemObjetivo > 0 || v.vaoDias <= 0;
  if (!semObjetivo && v.vaoDias > 0) ajusteMedio = somaKcal / v.vaoDias;
  const esperadoKg = semObjetivo ? null : somaKcal / KCAL_POR_KG;
  const notas: number[] = [];
  for (let i = 1; i <= v.vaoDias; i++) {
    const s = dietaPorDia[addDiasISO(v.ancoraIni, i)];
    if (typeof s === 'number') notas.push(s);
  }
  const adesaoPct = notas.length >= MIN_DIAS_DIETA ? Math.round(media(notas)) : null;
  const esperadoAjustadoKg = esperadoKg != null && adesaoPct != null ? esperadoKg * (adesaoPct / 100) : null;
  const mudouObjetivo = new Set(objetivosVistos).size > 1;

  let leitura: LeituraObjetivo;
  if (semObjetivo || esperadoKg == null) leitura = 'sem-objetivo';
  else if (v.vaoDias < MIN_VAO_DIAS) leitura = 'curto';
  else if (adesaoPct == null || esperadoAjustadoKg == null) leitura = 'sem-dieta';
  else {
    const sentido = Math.abs(esperadoKg) < 0.05 ? 0 : Math.sign(esperadoKg);
    const diff = v.deltaKg - esperadoAjustadoKg;
    if (sentido === 0) leitura = Math.abs(v.deltaKg) <= TOLERANCIA_KG ? 'dentro' : 'variou';
    else if (Math.abs(diff) <= TOLERANCIA_KG) leitura = 'dentro';
    else if (v.deltaKg * sentido <= -TOLERANCIA_KG) leitura = 'oposto';
    else leitura = diff * sentido < 0 ? 'menos' : 'mais';
  }
  const rotulo = rotuloObjetivo(objetivoFim);
  const adesaoAlta = adesaoPct != null && adesaoPct >= LIMITE_BOM;
  const cabeca = objetivoFim ? `Objetivo: ${rotulo.toLowerCase()}${mudouObjetivo ? ' (você mudou de objetivo no período)' : ''}. ` : '';
  const comp = esperadoAjustadoKg != null ? `Dieta seguida em ${adesaoPct}%: esperado ≈ ${fmtDeltaKg(esperadoAjustadoKg)}, real ≈ ${fmtDeltaKg(v.deltaKg)}. ` : '';
  const dir = (esperadoKg ?? 0) < 0 ? 'perdeu' : 'ganhou';
  const frasesLeitura: Record<LeituraObjetivo, string> = {
    'dentro': cabeca + comp + 'Dentro da margem normal da balança.',
    'menos': cabeca + comp + (esperadoKg! < 0 ? 'Você perdeu menos' : 'Você ganhou menos') + ' do que o plano previa'
      + (adesaoAlta ? ', mesmo com a dieta em dia. Pode ser retenção de líquido ou o nível de atividade do Perfil estar alto para o seu gasto real; vale revisar o Perfil.'
        : '. Parte da diferença pode vir das refeições fora do plano.'),
    'mais': cabeca + comp + `Você ${dir} mais do que o plano previa. Se não foi intencional, vale acompanhar nas próximas semanas.`,
    'oposto': cabeca + comp + 'O peso foi na direção contrária ao objetivo neste mês. Veja abaixo em quais semanas a dieta mais variou.',
    'variou': cabeca + comp + `O objetivo é manter o peso e ele variou ${fmtDeltaKg(v.deltaKg)} no período.`,
    'sem-dieta': cabeca + `Ainda não há ${MIN_DIAS_DIETA} dias de dieta registrada neste período para comparar com o objetivo`
      + (esperadoKg != null ? ` (seguindo 100%, o esperado seria ≈ ${fmtDeltaKg(esperadoKg)}).` : '.'),
    'curto': cabeca + 'O período entre o primeiro e o último registro é curto demais para comparar com o objetivo.',
    'sem-objetivo': 'Defina o seu objetivo no Perfil para comparar o peso com o que a dieta previa.',
  };
  const dieta: DietaVsPeso = {
    leitura, objetivo: objetivoFim, objetivoLabel: rotulo,
    ajusteKcalDia: ajusteMedio == null ? null : Math.round(ajusteMedio),
    adesaoPct, diasComDieta: notas.length, esperadoKg, esperadoAjustadoKg, realKg: v.deltaKg,
    frase: frasesLeitura[leitura],
  };

  // ── semana a semana: dieta e treino (só semanas completas, só relação) ──
  const metaTreino = Math.max(1, Math.round(entrada.metaTreinosSemana || META_TREINOS_PADRAO));
  const semanasInfo: Array<{ delta: number; dietaPct: number | null; treinos: number }> = [];
  const mediaSemana = (seg: string): number | null => {
    const xs = todos.filter(p => p.data >= seg && p.data <= addDiasISO(seg, 6)).map(p => p.kg);
    return xs.length ? media(xs) : null;
  };
  const segundas = new Set<string>();
  for (let d = 1; d <= diasNoMes; d++) {
    const iso = isoDe(ano, mes, d);
    if (parse(iso).getDay() === 1) segundas.add(iso);
  }
  let semanasCompletas = 0, semanasNaMeta = 0, totalTreinos = 0;
  const log = entrada.treinos || null;
  for (const seg of [...segundas].sort()) {
    const dom = addDiasISO(seg, 6);
    if (dom > hojeISO) continue;
    const datas = Array.from({ length: 7 }, (_, i) => addDiasISO(seg, i));
    const nTreinos = log ? datas.filter(d => !!log[d]).length : 0;
    semanasCompletas++;
    if (nTreinos >= metaTreino) semanasNaMeta++;
    const atual = mediaSemana(seg), anterior = mediaSemana(addDiasISO(seg, -7));
    if (atual == null || anterior == null) continue;
    const ds = datas.map(d => dietaPorDia[d]).filter((x): x is number => typeof x === 'number');
    semanasInfo.push({ delta: atual - anterior, dietaPct: ds.length >= 3 ? media(ds) : null, treinos: nTreinos });
  }
  if (log) {
    totalTreinos = Object.keys(log).filter(d => log[d] && d >= primeiro && d <= ultimo && d <= hojeISO).length;
  }
  const semanasDieta = comparar(
    semanasInfo.filter(s => s.dietaPct != null).map(s => ({ delta: s.delta, bom: (s.dietaPct as number) >= LIMITE_BOM })),
    (a, b) => `Nas ${a.n} semanas em que você seguiu a dieta em ${LIMITE_BOM}% ou mais, o peso variou em média ${fmtDeltaKg(a.mediaKg)} por semana; nas outras ${b.n}, ${fmtDeltaKg(b.mediaKg)}.`
  );
  const semanasTreino = log ? comparar(
    semanasInfo.map(s => ({ delta: s.delta, bom: s.treinos >= metaTreino })),
    (a, b) => `Nas ${a.n} semanas em que você bateu a meta de ${metaTreino} ${plural(metaTreino, 'treino', 'treinos')}, o peso variou em média ${fmtDeltaKg(a.mediaKg)} por semana; nas outras ${b.n}, ${fmtDeltaKg(b.mediaKg)}.`
  ) : null;
  const mediaPorSemana = r1(totalTreinos / Math.max(1, diasPassados / 7));
  const treino: TreinoMes | null = log ? {
    total: totalTreinos, mediaPorSemana, meta: metaTreino, semanasCompletas, semanasNaMeta,
    frase: totalTreinos === 0
      ? 'Nenhum treino marcado como feito neste mês.'
      : `${totalTreinos} ${plural(totalTreinos, 'treino', 'treinos')} no mês (${String(mediaPorSemana).replace('.', ',')} por semana, meta ${metaTreino}).`
      + (semanasCompletas ? ` Meta batida em ${semanasNaMeta} de ${semanasCompletas} ${plural(semanasCompletas, 'semana completa', 'semanas completas')}.` : ''),
  } : null;

  // ── projeção até o peso-alvo ──
  let alvo: ProjecaoAlvo | null = null;
  const alvoKg = parsePesoKg(entrada.pesoAlvoKg ?? null);
  if (alvoKg != null) {
    const falta = alvoKg - v.fimKg;
    const ritmo = v.ritmoSemanalKg;
    if (Math.abs(falta) <= ALVO_ATINGIDO_KG) {
      alvo = { status: 'atingida', alvoKg, frase: `Você está no peso-alvo de ${fmtKg(alvoKg)}.` };
    } else if (ritmo == null || Math.abs(ritmo) < 0.05) {
      alvo = { status: 'sem-ritmo', alvoKg, faltaKg: falta, frase: `Faltam ${fmtKg(Math.abs(falta))} para o peso-alvo de ${fmtKg(alvoKg)}. O peso ficou estável neste período, então ainda não dá para projetar uma data.` };
    } else if (Math.sign(ritmo) !== Math.sign(falta)) {
      alvo = { status: 'afastando', alvoKg, faltaKg: falta, frase: `Faltam ${fmtKg(Math.abs(falta))} para o peso-alvo de ${fmtKg(alvoKg)}, e o peso foi na direção contrária neste período.` };
    } else {
      const semanas = Math.ceil(Math.abs(falta) / Math.abs(ritmo));
      if (semanas > MAX_SEMANAS_PROJECAO) {
        alvo = { status: 'longe', alvoKg, faltaKg: falta, frase: `Faltam ${fmtKg(Math.abs(falta))} para o peso-alvo de ${fmtKg(alvoKg)}. No ritmo deste período, levaria mais de 2 anos.` };
      } else {
        const base = doMes[doMes.length - 1].data;
        const dataEstimada = addDiasISO(base, semanas * 7);
        alvo = {
          status: 'ok', alvoKg, faltaKg: falta, semanas, dataEstimada,
          frase: `Faltam ${fmtKg(Math.abs(falta))} para o peso-alvo de ${fmtKg(alvoKg)}. No ritmo deste período, em cerca de ${semanas} ${plural(semanas, 'semana', 'semanas')}.`,
        };
      }
    }
  }

  // ── Perfil desatualizado (só para o mês atual e o anterior) ──
  let perfil: PesoMensalOk['perfil'] = null;
  const mesesAtras = (hoje.getFullYear() - ano) * 12 + (hoje.getMonth() + 1 - mes);
  const perfilKg = parsePesoKg(entrada.pesoPerfilKg ?? null);
  if (perfilKg != null && mesesAtras >= 0 && mesesAtras <= 1) {
    const diff = v.fimKg - perfilKg;
    if (Math.abs(diff) >= Math.max(PERFIL_DESATUALIZADO_KG, perfilKg * PERFIL_DESATUALIZADO_PCT / 100)) {
      perfil = {
        perfilKg, atualKg: v.fimKg, diffKg: diff,
        frase: `Seu peso mudou ${fmtKg(Math.abs(diff))} desde o que está no Perfil (${fmtKg(perfilKg)}). As metas de calorias e proteína usam esse número; vale atualizar o Perfil e conferir a dieta.`,
      };
    }
  }

  // ── avisos ──
  const avisos: string[] = [];
  if (v.ritmoSemanalKg != null && Math.abs(v.ritmoSemanalKg) / v.inicioKg * 100 >= RITMO_RAPIDO_PCT) {
    avisos.push(`A variação foi rápida (${fmtDeltaPct(v.ritmoSemanalKg / v.inicioKg * 100)} do peso por semana). Mudanças nesse ritmo merecem o acompanhamento de um profissional de saúde, principalmente se não foram planejadas.`);
  }
  if (consistenciaPct < 50) {
    avisos.push(`Você registrou o peso em ${doMes.length} de ${diasPassados} dias. Com mais registros, a análise fica mais confiável.`);
  }

  const periodo = nomeDoMes(ano, mes);
  const resumo = `Em ${periodo}, o seu peso foi de ${fmtKg(v.inicioKg)} para ${fmtKg(v.fimKg)} (${fmtDeltaKg(v.deltaKg)}, ${fmtDeltaPct(deltaPct)}).`;

  return {
    status: 'ok', periodo, ano, mes, diasNoMes, diasPassados, registros: doMes.length, consistenciaPct,
    pontos, inicioKg: v.inicioKg, fimKg: v.fimKg, deltaKg: v.deltaKg, deltaPct, vaoDias: v.vaoDias, ritmoSemanalKg: v.ritmoSemanalKg,
    minKg: Math.min(...kgs), maxKg: Math.max(...kgs), mediaKg: media(kgs),
    mesAnterior, dieta, semanasDieta, treino, semanasTreino, alvo, perfil, avisos, resumo,
  };
}
