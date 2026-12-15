// src/__tests__/weight-insights.test.ts — Insight mensal de peso: tendência, objetivo x dieta x peso real, treino e projeção
import { describe, it, expect } from 'vitest';
import {
  analisarPesoMensal, appendGoalHistory, objetivoEm, janelaInsightInicio, parsePesoKg, fmtKg, fmtDeltaKg,
  type PesoMensalOk, type PesoMensal, type PesoRegistro,
} from '../peso/weightInsights';

const iso = (a: number, m: number, d: number) => `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const dez = (kgDe: (d: number) => number, ate = 30): PesoRegistro[] =>
  Array.from({ length: ate }, (_, i) => ({ recorded_at: iso(2026, 12, i + 1), weight_kg: kgDe(i + 1) }));
const dieta = (pct: number, de = 1, ate = 31): Record<string, number> =>
  Object.fromEntries(Array.from({ length: ate - de + 1 }, (_, i) => [iso(2026, 12, de + i), pct]));
const HOJE = new Date(2026, 11, 31);
const ok = (r: PesoMensal): PesoMensalOk => {
  if (r.status !== 'ok') throw new Error('esperava status ok, veio ' + r.status);
  return r;
};

// 80,0 nos 3 primeiros dias, 79,5 no meio, 79,2 nos 3 últimos: real −0,8 kg em 27 dias entre as âncoras
const kgA = (d: number) => (d <= 3 ? 80.0 : d >= 28 ? 79.2 : 79.5);
const base = { ano: 2026, mes: 12, hoje: HOJE, registros: dez(kgA), objetivoAtual: 'emagrecer' as const };

describe('analisarPesoMensal — variação e tendência', () => {
  it('usa média dos 3 primeiros x 3 últimos registros e calcula ritmo semanal', () => {
    const r = ok(analisarPesoMensal({ ...base, dietaPorDia: dieta(100) }));
    expect(r.inicioKg).toBeCloseTo(80.0, 5);
    expect(r.fimKg).toBeCloseTo(79.2, 5);
    expect(r.deltaKg).toBeCloseTo(-0.8, 5);
    expect(r.vaoDias).toBe(27); // âncoras: 2 e 29 de dezembro
    expect(r.ritmoSemanalKg).toBeCloseTo(-0.8 / (27 / 7), 5);
    expect(r.registros).toBe(30);
    expect(r.consistenciaPct).toBe(97); // 30 de 31 dias
    expect(r.minKg).toBe(79.2);
    expect(r.maxKg).toBe(80.0);
    expect(r.resumo).toBe('Em dezembro de 2026, o seu peso foi de 80,0 kg para 79,2 kg (−0,8 kg, −1,0%).');
    expect(r.avisos).toEqual([]);
  });

  it('calcula a média móvel de 7 dias de cada ponto', () => {
    const r = ok(analisarPesoMensal({ ...base }));
    expect(r.pontos).toHaveLength(30);
    expect(r.pontos[0].mm7).toBe(80.0);
    expect(r.pontos[29].mm7).toBe(79.4); // (4 x 79,5 + 3 x 79,2) / 7 = 79,37
  });

  it('compara com o mês anterior quando ele também tem dados suficientes', () => {
    const nov: PesoRegistro[] = [1, 2, 3, 27, 28, 29].map(d => ({ recorded_at: iso(2026, 11, d), weight_kg: d <= 3 ? 82.0 : 81.0 }));
    const r = ok(analisarPesoMensal({ ...base, registros: [...nov, ...dez(kgA)] }));
    expect(r.mesAnterior?.deltaKg).toBeCloseTo(-1.0, 5);
    expect(ok(analisarPesoMensal({ ...base })).mesAnterior).toBeNull();
  });

  it('ignora pesos implausíveis e pede o mínimo de registros', () => {
    const poucos: PesoRegistro[] = [
      ...[1, 2, 3, 4, 5].map(d => ({ recorded_at: iso(2026, 12, d), weight_kg: 80 })),
      { recorded_at: iso(2026, 12, 6), weight_kg: 5 },
      { recorded_at: iso(2026, 12, 7), weight_kg: null },
      { recorded_at: iso(2026, 12, 8), weight_kg: 900 },
    ];
    expect(analisarPesoMensal({ ...base, registros: poucos })).toEqual({ status: 'faltam-dados', registros: 5, minimo: 6 });
  });

  it('devolve sem-dados para lista vazia e para mês que ainda não começou', () => {
    expect(analisarPesoMensal({ ...base, registros: [] }).status).toBe('sem-dados');
    expect(analisarPesoMensal({ ...base, hoje: new Date(2026, 10, 20) }).status).toBe('sem-dados');
  });

  it('não fala em ritmo quando o intervalo entre início e fim é curto', () => {
    const seis = dez(() => 80, 6);
    const r = ok(analisarPesoMensal({ ...base, registros: seis, dietaPorDia: dieta(100) }));
    expect(r.ritmoSemanalKg).toBeNull();
    expect(r.dieta.leitura).toBe('curto');
  });

  it('avisa quando a variação é rápida (≥ 1% do peso por semana)', () => {
    const r = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80 : d >= 28 ? 76 : 78)) }));
    expect(r.avisos.some(a => a.includes('profissional de saúde'))).toBe(true);
  });

  it('avisa quando há poucos registros no mês', () => {
    const dias = [1, 2, 3, 20, 21, 22].map(d => ({ recorded_at: iso(2026, 12, d), weight_kg: 80 }));
    const r = ok(analisarPesoMensal({ ...base, registros: dias }));
    expect(r.consistenciaPct).toBe(19);
    expect(r.avisos.some(a => a.includes('6 de 31 dias'))).toBe(true);
  });
});

describe('analisarPesoMensal — objetivo x dieta x peso real', () => {
  it('esperado = ajuste kcal x dias / 7700; real dentro da tolerância → "dentro"', () => {
    const r = ok(analisarPesoMensal({ ...base, dietaPorDia: dieta(100) }));
    expect(r.dieta.esperadoKg).toBeCloseTo((-250 * 27) / 7700, 5); // −0,877
    expect(r.dieta.adesaoPct).toBe(100);
    expect(r.dieta.esperadoAjustadoKg).toBeCloseTo(-0.8766, 3);
    expect(r.dieta.leitura).toBe('dentro');
    expect(r.dieta.frase).toContain('Dieta seguida em 100%');
  });

  it('ajusta o esperado pela adesão (50% da dieta = metade do déficit)', () => {
    const r = ok(analisarPesoMensal({ ...base, dietaPorDia: dieta(50) }));
    expect(r.dieta.adesaoPct).toBe(50);
    expect(r.dieta.esperadoAjustadoKg).toBeCloseTo(-0.4383, 3);
    expect(r.dieta.leitura).toBe('dentro'); // −0,8 vs −0,44: diferença 0,36 ≤ 0,5
  });

  it('perdeu menos que o esperado com dieta em dia → sugere revisar o Perfil', () => {
    const r = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 79.9 : 80)), dietaPorDia: dieta(100) }));
    expect(r.dieta.leitura).toBe('menos');
    expect(r.dieta.frase).toContain('revisar o Perfil');
  });

  it('perdeu menos com dieta baixa → culpa das refeições fora do plano, sem mandar revisar o Perfil', () => {
    const r = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 79.9 : 80)), dietaPorDia: dieta(80 - 20) }));
    expect(r.dieta.adesaoPct).toBe(60);
    // esperado ajustado −0,526; real −0,1 → diferença 0,426 ≤ 0,5 → ainda "dentro"
    expect(r.dieta.leitura).toBe('dentro');
    const r2 = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 80.1 : 80)), dietaPorDia: dieta(60) }));
    expect(r2.dieta.leitura).toBe('menos');
    expect(r2.dieta.frase).toContain('refeições fora do plano');
    expect(r2.dieta.frase).not.toContain('revisar o Perfil');
  });

  it('peso foi na direção contrária ao objetivo → "oposto"', () => {
    const r = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 80.8 : 80.4)), dietaPorDia: dieta(100) }));
    expect(r.dieta.leitura).toBe('oposto');
  });

  it('perdeu mais que o esperado → "mais"', () => {
    const r = ok(analisarPesoMensal({ ...base, registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 78.0 : 79)), dietaPorDia: dieta(100) }));
    expect(r.dieta.leitura).toBe('mais');
  });

  it('objetivo "manter" espera variação ~0', () => {
    const r1 = ok(analisarPesoMensal({ ...base, objetivoAtual: 'manter', registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 80.2 : 80.1)), dietaPorDia: dieta(100) }));
    expect(r1.dieta.esperadoKg).toBe(0);
    expect(r1.dieta.leitura).toBe('dentro');
    const r2 = ok(analisarPesoMensal({ ...base, objetivoAtual: 'manter', registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 81.5 : 80.7)), dietaPorDia: dieta(100) }));
    expect(r2.dieta.leitura).toBe('variou');
  });

  it('objetivo de ganho (+250) espera ganho', () => {
    const r = ok(analisarPesoMensal({ ...base, objetivoAtual: 'ganhar_massa', registros: dez(d => (d <= 3 ? 80.0 : d >= 28 ? 80.8 : 80.4)), dietaPorDia: dieta(100) }));
    expect(r.dieta.esperadoKg).toBeCloseTo((250 * 27) / 7700, 5);
    expect(r.dieta.leitura).toBe('dentro');
  });

  it('sem dieta registrada suficiente mostra o esperado a 100%, sem julgar', () => {
    const r = ok(analisarPesoMensal({ ...base, dietaPorDia: null }));
    expect(r.dieta.leitura).toBe('sem-dieta');
    expect(r.dieta.adesaoPct).toBeNull();
    expect(r.dieta.esperadoKg).toBeCloseTo(-0.8766, 3);
    expect(r.dieta.frase).toContain('seguindo 100%');
    expect(ok(analisarPesoMensal({ ...base, dietaPorDia: dieta(100, 10, 14) })).dieta.leitura).toBe('sem-dieta'); // só 5 dias
  });

  it('sem objetivo no Perfil não compara', () => {
    const r = ok(analisarPesoMensal({ ...base, objetivoAtual: null, dietaPorDia: dieta(100) }));
    expect(r.dieta.leitura).toBe('sem-objetivo');
    expect(r.dieta.esperadoKg).toBeNull();
  });

  it('respeita o histórico de objetivo quando ele mudou no meio do período', () => {
    const historicoObjetivo = [{ from: '1970-01-01', goal: 'manter' as const }, { from: '2026-12-16', goal: 'emagrecer' as const }];
    const r = ok(analisarPesoMensal({ ...base, historicoObjetivo, dietaPorDia: dieta(100) }));
    // dias 3..29 de dezembro: 13 dias em "manter" (0) + 14 dias em "emagrecer" (−250)
    expect(r.dieta.esperadoKg).toBeCloseTo((-250 * 14) / 7700, 5);
    expect(r.dieta.frase).toContain('mudou de objetivo');
  });
});

describe('analisarPesoMensal — semanas, treino, projeção e Perfil', () => {
  // Médias semanais constantes: seg 30/11–6/12 = 80,0 · 7–13 = 79,6 · 14–20 = 79,8 · 21–27 = 79,4 · 28–30 = 79,6
  const kgSem = (d: number) => (d <= 6 ? 80.0 : d <= 13 ? 79.6 : d <= 20 ? 79.8 : d <= 27 ? 79.4 : 79.6);
  const bom = new Set([7, 8, 9, 10, 11, 12, 13, 21, 22, 23, 24, 25, 26, 27]);
  const dietaSem: Record<string, number> = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [iso(2026, 12, i + 1), bom.has(i + 1) ? 100 : 40]));
  const treinos = Object.fromEntries([7, 8, 9, 14, 21, 22, 23, 28].map(d => [iso(2026, 12, d), true]));
  const hoje = new Date(2027, 0, 4); // segunda: a semana de 28/12 já está completa
  const semanal = () => ok(analisarPesoMensal({ ano: 2026, mes: 12, hoje, registros: dez(kgSem), objetivoAtual: 'emagrecer', dietaPorDia: dietaSem, treinos, metaTreinosSemana: 3 }));

  it('compara semanas de dieta alta x baixa como relação', () => {
    const s = semanal().semanasDieta;
    expect(s).not.toBeNull();
    expect(s!.grupoBom.n).toBe(2);
    expect(s!.grupoOutro.n).toBe(2);
    expect(s!.grupoBom.mediaKg).toBeCloseTo(-0.4, 5);
    expect(s!.grupoOutro.mediaKg).toBeCloseTo(0.2, 5);
    expect(s!.frase).toContain('70% ou mais');
  });

  it('resume treinos do mês e compara semanas que bateram a meta', () => {
    const r = semanal();
    expect(r.treino).toMatchObject({ total: 8, meta: 3, semanasCompletas: 4, semanasNaMeta: 2, mediaPorSemana: 1.8 });
    expect(r.semanasTreino?.grupoBom.mediaKg).toBeCloseTo(-0.4, 5);
    expect(r.semanasTreino?.frase).toContain('meta de 3 treinos');
  });

  it('sem registro de treino não inventa resumo de treino', () => {
    const r = ok(analisarPesoMensal({ ano: 2026, mes: 12, hoje, registros: dez(kgSem), objetivoAtual: 'emagrecer' }));
    expect(r.treino).toBeNull();
    expect(r.semanasTreino).toBeNull();
  });

  it('não compara quando a diferença entre os grupos é pequena', () => {
    const kgPlano = (d: number) => (d <= 6 ? 80.0 : d <= 13 ? 79.9 : d <= 20 ? 79.8 : d <= 27 ? 79.7 : 79.6);
    const r = ok(analisarPesoMensal({ ano: 2026, mes: 12, hoje, registros: dez(kgPlano), objetivoAtual: 'emagrecer', dietaPorDia: dietaSem }));
    expect(r.semanasDieta).toBeNull();
  });

  it('projeta a data do peso-alvo pelo ritmo do período', () => {
    const r = ok(analisarPesoMensal({ ...base, pesoAlvoKg: 76 }));
    expect(r.alvo?.status).toBe('ok');
    if (r.alvo?.status === 'ok') {
      expect(r.alvo.faltaKg).toBeCloseTo(-3.2, 5);
      expect(r.alvo.semanas).toBe(16); // 3,2 / 0,2074 = 15,4 → 16
      expect(r.alvo.dataEstimada).toBe('2027-04-21'); // 30/12 + 112 dias
    }
  });

  it('cobre alvo atingido, peso se afastando, estável e longe demais', () => {
    expect(ok(analisarPesoMensal({ ...base, pesoAlvoKg: 79.2 })).alvo?.status).toBe('atingida');
    expect(ok(analisarPesoMensal({ ...base, pesoAlvoKg: 82 })).alvo?.status).toBe('afastando');
    const estavel = dez(() => 80);
    expect(ok(analisarPesoMensal({ ...base, registros: estavel, pesoAlvoKg: 75 })).alvo?.status).toBe('sem-ritmo');
    const lento = dez(d => (d <= 3 ? 80.0 : d >= 28 ? 79.9 : 80)); // −0,1 kg em 27 dias = 0,026 kg/sem, abaixo de 0,05
    expect(ok(analisarPesoMensal({ ...base, registros: lento, pesoAlvoKg: 60 })).alvo?.status).toBe('sem-ritmo');
    // ritmo real (−0,21 kg/sem) com alvo a 39 kg de distância: 189 semanas > 104
    expect(ok(analisarPesoMensal({ ...base, pesoAlvoKg: 40 })).alvo?.status).toBe('longe');
    expect(ok(analisarPesoMensal({ ...base })).alvo).toBeNull();
  });

  it('avisa quando o peso do Perfil ficou desatualizado (≥ 3 kg e ≥ 4%)', () => {
    const r = ok(analisarPesoMensal({ ...base, pesoPerfilKg: 84 }));
    expect(r.perfil?.diffKg).toBeCloseTo(-4.8, 5);
    expect(r.perfil?.frase).toContain('atualizar o Perfil');
    expect(ok(analisarPesoMensal({ ...base, pesoPerfilKg: 80 })).perfil).toBeNull();
    // meses antigos não geram aviso de Perfil
    expect(ok(analisarPesoMensal({ ...base, hoje: new Date(2027, 3, 10), pesoPerfilKg: 84 })).perfil).toBeNull();
  });
});

describe('histórico de objetivo, janela da Início e formatação', () => {
  it('objetivoEm devolve o objetivo vigente na data', () => {
    const h = [{ from: '2026-01-01', goal: 'manter' as const }, { from: '2026-06-01', goal: 'emagrecer' as const }];
    expect(objetivoEm('2026-05-31', h, 'ganhar_massa')).toBe('manter');
    expect(objetivoEm('2026-06-01', h, 'ganhar_massa')).toBe('emagrecer');
    expect(objetivoEm('2025-01-01', h, 'ganhar_massa')).toBe('manter'); // antes do 1º registro: vale o 1º
    expect(objetivoEm('2026-06-01', [], 'ganhar_massa')).toBe('ganhar_massa');
    expect(objetivoEm('2026-06-01', null, null)).toBeNull();
  });

  it('appendGoalHistory só acrescenta quando o objetivo muda', () => {
    expect(appendGoalHistory([], null, 'manter', '2026-12-14')).toEqual([{ from: '1970-01-01', goal: 'manter' }]);
    expect(appendGoalHistory([], 'manter', 'emagrecer', '2026-12-14')).toEqual([
      { from: '1970-01-01', goal: 'manter' }, { from: '2026-12-14', goal: 'emagrecer' },
    ]);
    const h = [{ from: '1970-01-01', goal: 'manter' as const }];
    expect(appendGoalHistory(h, 'manter', 'manter', '2026-12-14')).toEqual(h);
    expect(appendGoalHistory(h, 'manter', 'emagrecer', '2026-12-14')).toHaveLength(2);
    // trocar duas vezes no mesmo dia mantém só a última escolha
    const h2 = appendGoalHistory(h, 'manter', 'emagrecer', '2026-12-14');
    expect(appendGoalHistory(h2, 'emagrecer', 'ganhar_massa', '2026-12-14')).toEqual([
      { from: '1970-01-01', goal: 'manter' }, { from: '2026-12-14', goal: 'ganhar_massa' },
    ]);
  });

  it('janelaInsightInicio: últimos 3 dias do mês e primeiros 7 do seguinte', () => {
    expect(janelaInsightInicio(new Date(2026, 11, 28))).toBeNull();
    expect(janelaInsightInicio(new Date(2026, 11, 29))).toEqual({ ano: 2026, mes: 12, fechado: false });
    expect(janelaInsightInicio(new Date(2026, 11, 31))).toEqual({ ano: 2026, mes: 12, fechado: false });
    expect(janelaInsightInicio(new Date(2027, 0, 1))).toEqual({ ano: 2026, mes: 12, fechado: true });
    expect(janelaInsightInicio(new Date(2027, 0, 7))).toEqual({ ano: 2026, mes: 12, fechado: true });
    expect(janelaInsightInicio(new Date(2027, 0, 8))).toBeNull();
    expect(janelaInsightInicio(new Date(2027, 1, 26))).toEqual({ ano: 2027, mes: 2, fechado: false }); // fevereiro tem 28 dias
    expect(janelaInsightInicio(new Date(2026, 11, 3))).toEqual({ ano: 2026, mes: 11, fechado: true });
  });

  it('parsePesoKg aceita vírgula e rejeita valores fora de 20–400 kg', () => {
    expect(parsePesoKg('76,4')).toBe(76.4);
    expect(parsePesoKg('76.4')).toBe(76.4);
    expect(parsePesoKg(' 80 ')).toBe(80);
    expect(parsePesoKg('19.9')).toBeNull();
    expect(parsePesoKg('401')).toBeNull();
    expect(parsePesoKg('abc')).toBeNull();
    expect(parsePesoKg('')).toBeNull();
    expect(parsePesoKg(null)).toBeNull();
  });

  it('formata kg em português com sinal de menos tipográfico', () => {
    expect(fmtKg(76.44)).toBe('76,4 kg');
    expect(fmtDeltaKg(-0.8)).toBe('−0,8 kg');
    expect(fmtDeltaKg(0.34)).toBe('+0,3 kg');
    expect(fmtDeltaKg(-0.04)).toBe('0,0 kg');
  });
});
