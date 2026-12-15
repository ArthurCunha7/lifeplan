import { describe, it, expect } from 'vitest';
import { avisosPeso, ehUltimoDiaDoMes, nomeDoMes, MIN_REGISTROS_RESUMO, JANELA_ATIVO_DIAS, type UsuarioPeso } from '../lembretesPeso';
import { MIN_REGISTROS } from '../peso/weightInsights';

const u = (p: Partial<UsuarioPeso> = {}): UsuarioPeso => ({
  user_id: 'u1', daily: true, monthly: true, ultimoPeso: '2026-12-13', pesouHoje: false, registrosNoMes: 10, ...p,
});

describe('lembretes de peso (fonte única reexportada de supabase/functions/_shared/lembretesPeso.js)', () => {
  it('o mínimo de registros do servidor é o mesmo do insight do app', () => {
    expect(MIN_REGISTROS_RESUMO).toBe(MIN_REGISTROS);
  });

  it('detecta o último dia do mês, inclusive fevereiro e ano bissexto', () => {
    expect(ehUltimoDiaDoMes('2026-12-31')).toBe(true);
    expect(ehUltimoDiaDoMes('2026-12-30')).toBe(false);
    expect(ehUltimoDiaDoMes('2027-02-28')).toBe(true);
    expect(ehUltimoDiaDoMes('2028-02-28')).toBe(false);
    expect(ehUltimoDiaDoMes('2028-02-29')).toBe(true);
    expect(ehUltimoDiaDoMes('2026-04-30')).toBe(true);
    expect(nomeDoMes('2026-12-31')).toBe('dezembro de 2026');
  });

  it('lembra quem ainda não pesou hoje, com chave única por dia e sem o peso no texto', () => {
    const r = avisosPeso({ hoje: '2026-12-14', usuarios: [u()] });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ user_id: 'u1', kind: 'peso', dedupe_key: 'peso-dia:2026-12-14' });
    expect(r[0].title + r[0].body).not.toMatch(/\d/);
  });

  it('não lembra quem já pesou hoje, quem desligou o lembrete ou quem não usa o recurso', () => {
    expect(avisosPeso({ hoje: '2026-12-14', usuarios: [u({ pesouHoje: true })] })).toEqual([]);
    expect(avisosPeso({ hoje: '2026-12-14', usuarios: [u({ daily: false })] })).toEqual([]);
    expect(avisosPeso({ hoje: '2026-12-14', usuarios: [u({ ultimoPeso: null })] })).toEqual([]);
    // 46 dias sem registrar: fora da janela de 45
    expect(JANELA_ATIVO_DIAS).toBe(45);
    expect(avisosPeso({ hoje: '2026-12-14', usuarios: [u({ ultimoPeso: '2026-10-29' })] })).toEqual([]);
    expect(avisosPeso({ hoje: '2026-12-14', usuarios: [u({ ultimoPeso: '2026-10-30' })] })).toHaveLength(1); // 45 dias
  });

  it('no último dia do mês manda o resumo (e só ele) para quem tem registros suficientes', () => {
    const r = avisosPeso({ hoje: '2026-12-31', usuarios: [u({ ultimoPeso: '2026-12-30', registrosNoMes: 20 })] });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ kind: 'resumo_peso', dedupe_key: 'peso-mes:2026-12', data: { mes: '2026-12' } });
    expect(r[0].title).toContain('dezembro');
    expect(r[0].body).toContain('Registre o peso de hoje');
    const jaPesou = avisosPeso({ hoje: '2026-12-31', usuarios: [u({ ultimoPeso: '2026-12-31', pesouHoje: true })] });
    expect(jaPesou[0].body).toContain('Veja como');
  });

  it('no último dia, com poucos registros ou resumo desligado, cai no lembrete diário', () => {
    const poucos = avisosPeso({ hoje: '2026-12-31', usuarios: [u({ ultimoPeso: '2026-12-30', registrosNoMes: 5 })] });
    expect(poucos[0].kind).toBe('peso');
    const desligado = avisosPeso({ hoje: '2026-12-31', usuarios: [u({ ultimoPeso: '2026-12-30', monthly: false })] });
    expect(desligado[0].kind).toBe('peso');
    const nada = avisosPeso({ hoje: '2026-12-31', usuarios: [u({ ultimoPeso: '2026-12-30', monthly: false, daily: false })] });
    expect(nada).toEqual([]);
  });

  it('preferências ausentes (null/undefined) contam como ligadas', () => {
    const r = avisosPeso({ hoje: '2026-12-14', usuarios: [u({ daily: null }), u({ user_id: 'u2', daily: undefined })] });
    expect(r.map(a => a.user_id)).toEqual(['u1', 'u2']);
  });
});
