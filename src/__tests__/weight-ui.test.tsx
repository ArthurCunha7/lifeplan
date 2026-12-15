// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mocks = vi.hoisted(() => ({ fetch: vi.fn(), save: vi.fn(), load: vi.fn(), atualizar: vi.fn(), confirm: vi.fn() }));
vi.mock('../peso/weightData', () => ({ fetchBodyWeights: mocks.fetch, saveWeight: mocks.save, loadMonthInsight: mocks.load, atualizarPesoDoPerfil: mocks.atualizar }));
vi.mock('../dialog', () => ({ confirmDialog: (...a: unknown[]) => mocks.confirm(...a), alertDialog: async () => {}, DialogHost: () => null }));

import { WeightSection } from '../peso/WeightSection';
import { WeightMonthCard } from '../peso/WeightMonthCard';
import { analisarPesoMensal, type PesoRegistro } from '../peso/weightInsights';

const U = 'u1';
let host: HTMLDivElement;
let root: Root;

const q = <T extends Element = HTMLElement>(sel: string) => host.querySelector(sel) as T;
const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
function type(el: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
const iso = (a: number, m: number, d: number) => `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const dezembro = (kg: (d: number) => number): PesoRegistro[] =>
  Array.from({ length: 30 }, (_, i) => ({ recorded_at: iso(2026, 12, i + 1), weight_kg: kg(i + 1) }));
const kgA = (d: number) => (d <= 3 ? 80.0 : d >= 28 ? 79.2 : 79.5);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 14, 12, 0, 0));
  mocks.fetch.mockReset().mockResolvedValue([]);
  mocks.atualizar.mockReset().mockResolvedValue({});
  mocks.confirm.mockReset().mockResolvedValue(true);
  mocks.save.mockReset().mockResolvedValue(76.4);
  mocks.load.mockReset().mockImplementation(async (_u: string, ano: number, mes: number) => ({
    resultado: analisarPesoMensal({ ano, mes, hoje: new Date(2026, 11, 31), registros: dezembro(kgA), objetivoAtual: 'emagrecer' }),
    perfil: {},
  }));
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  try { localStorage.clear(); } catch { /* ok */ }
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe('WeightSection (card de peso da Início)', () => {
  it('sem registro do dia mostra o campo e salva o peso com vírgula', async () => {
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush();
    const input = q<HTMLInputElement>('#peso-hoje');
    expect(input).toBeTruthy();
    expect(host.textContent).toContain('Registre o seu primeiro peso');

    act(() => type(input, '76,4'));
    mocks.fetch.mockResolvedValue([{ recorded_at: '2026-12-14', weight_kg: 76.4 }]);
    await act(async () => { q<HTMLButtonElement>('button[type="submit"]').click(); });
    await flush();

    expect(mocks.save).toHaveBeenCalledWith(U, 76.4, '2026-12-14');
    expect(mocks.fetch).toHaveBeenCalledTimes(2); // carga inicial + recarga depois de salvar
    expect(host.textContent).toContain('Peso salvo.');
    expect(host.textContent).toContain('Hoje você pesou 76,4 kg.');
    expect(host.textContent).toContain('Corrigir o peso de hoje');
  });

  it('rejeita valor inválido sem chamar o banco', async () => {
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush();
    act(() => type(q<HTMLInputElement>('#peso-hoje'), 'abc'));
    await act(async () => { q<HTMLButtonElement>('button[type="submit"]').click(); });
    expect(mocks.save).not.toHaveBeenCalled();
    expect(q('[role="alert"]').textContent).toContain('entre 20 e 400 kg');
    expect(q('#peso-hoje').getAttribute('aria-invalid')).toBe('true');
  });

  it('mostra erro amigável quando o banco falha e mantém o que a pessoa digitou', async () => {
    mocks.save.mockRejectedValue(new Error('boom'));
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush();
    act(() => type(q<HTMLInputElement>('#peso-hoje'), '76,4'));
    await act(async () => { q<HTMLButtonElement>('button[type="submit"]').click(); });
    await flush();
    expect(q('[role="alert"]').textContent).toContain('Não consegui salvar');
    expect(q<HTMLInputElement>('#peso-hoje').value).toBe('76,4');
  });

  it('com peso de hoje já registrado mostra tendência e permite ocultar os números', async () => {
    mocks.fetch.mockResolvedValue([{ recorded_at: '2026-12-12', weight_kg: 77.0 }, { recorded_at: '2026-12-14', weight_kg: 76.4 }]);
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush();
    expect(host.textContent).toContain('Hoje você pesou 76,4 kg.');
    expect(host.textContent).toContain('Média dos últimos 7 dias: 76,7 kg.');
    expect(q('#peso-hoje')).toBeNull();

    act(() => q<HTMLButtonElement>('button[aria-label="Ocultar peso"]').click());
    expect(host.textContent).not.toContain('76,4');
    expect(host.textContent).toContain('•••');
    expect(localStorage.getItem('lifeplan_hide_weight')).toBe('1');
  });

  it('o resumo mensal só aparece nos últimos 3 dias do mês e na primeira semana do seguinte', async () => {
    mocks.fetch.mockResolvedValue(dezembro(kgA));
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush();
    expect(host.textContent).not.toContain('Resumo do mês'); // 14/12

    act(() => root.unmount());
    root = createRoot(host);
    vi.setSystemTime(new Date(2026, 11, 31, 20, 0, 0));
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush(); await flush();
    expect(host.textContent).toContain('Resumo do mês');
    expect(host.textContent).toContain('Dezembro de 2026');
    expect(mocks.load).toHaveBeenCalledWith(U, 2026, 12, expect.any(Array));

    act(() => root.unmount());
    root = createRoot(host);
    vi.setSystemTime(new Date(2027, 0, 5, 9, 0, 0));
    act(() => root.render(<WeightSection userId={U} onOpenBody={() => {}} />));
    await flush(); await flush();
    expect(host.textContent).toContain('Dezembro de 2026'); // mês que acabou de fechar
  });

  it('o botão de seta abre a aba Corpo', async () => {
    const abrir = vi.fn();
    act(() => root.render(<WeightSection userId={U} onOpenBody={abrir} />));
    await flush();
    act(() => q<HTMLButtonElement>('button[aria-label^="Abrir evolução"]').click());
    expect(abrir).toHaveBeenCalledTimes(1);
  });
});

describe('WeightMonthCard (resumo mensal)', () => {
  it('mostra variação, gráfico acessível, ritmo e a comparação com objetivo e dieta', async () => {
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    const t = host.textContent || '';
    expect(t).toContain('−0,8 kg');
    expect(t).toContain('80,0 kg → 79,2 kg');
    expect(t).toContain('por semana');
    expect(t).toContain('30 de 31 dias');
    expect(t).toContain('Objetivo, dieta e peso real');
    expect(t).toContain('Ainda não há 7 dias de dieta registrada'); // sem dieta no fixture
    const svg = q('svg[role="img"]');
    expect(svg.getAttribute('aria-label')).toContain('de 80,0 kg para 79,2 kg');
  });

  it('oculta números e gráfico quando hidden', async () => {
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} hidden />));
    await flush();
    expect(host.textContent).not.toContain('79,2');
    expect(host.textContent).toContain('Valores ocultos');
    expect(q('svg[role="img"]')).toBeNull();
  });

  it('explica quando faltam registros e quando não há nenhum', async () => {
    mocks.load.mockResolvedValue({ resultado: { status: 'faltam-dados', registros: 4, minimo: 6 }, perfil: {} });
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    expect(host.textContent).toContain('Faltam 2 registros');

    mocks.load.mockResolvedValue({ resultado: { status: 'sem-dados' }, perfil: {} });
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={11} refreshKey="x" />));
    await flush();
    expect(host.textContent).toContain('Nenhum peso registrado neste mês');
  });

  it('mostra mensagem de erro quando o carregamento falha', async () => {
    mocks.load.mockRejectedValue(new Error('rede'));
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    expect(host.textContent).toContain('Não consegui carregar o resumo');
  });

  it('navega entre meses e desabilita "próximo" quando não há mais meses', async () => {
    const mudar = vi.fn();
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} onChangeMonth={mudar} canNext={false} />));
    await flush();
    act(() => q<HTMLButtonElement>('button[aria-label="Mês anterior"]').click());
    expect(mudar).toHaveBeenCalledWith(-1);
    const prox = q<HTMLButtonElement>('button[aria-label="Próximo mês"]');
    expect(prox.disabled).toBe(true);
  });
});


describe('Botão "Atualizar peso e refazer a dieta" (Perfil desatualizado)', () => {
  const desatualizado = () => mocks.load.mockImplementation(async (_u: string, ano: number, mes: number) => ({
    resultado: analisarPesoMensal({ ano, mes, hoje: new Date(2026, 11, 31), registros: dezembro(kgA), objetivoAtual: 'emagrecer', pesoPerfilKg: 85 }),
    perfil: {},
  }));
  const botao = () => Array.from(host.querySelectorAll('button')).find(b => /refazer a dieta/.test(b.textContent || '')) as HTMLButtonElement | undefined;

  it('só atualiza depois de confirmar, com o peso atual do resumo', async () => {
    desatualizado();
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    expect(botao()).toBeTruthy();
    expect(mocks.atualizar).not.toHaveBeenCalled();

    await act(async () => { botao()!.click(); });
    await flush();
    expect(mocks.confirm).toHaveBeenCalledTimes(1);
    expect(String(mocks.confirm.mock.calls[0][0])).toContain('refazer a dieta');
    expect(mocks.atualizar).toHaveBeenCalledTimes(1);
    expect(mocks.atualizar.mock.calls[0][0]).toBe(U);
    expect(mocks.atualizar.mock.calls[0][1]).toBeCloseTo(79.2, 1);
    expect(q('[role="status"]').textContent).toContain('dieta refeita');
    expect(mocks.load).toHaveBeenCalledTimes(2); // recarregou o card
  });

  it('cancelar na confirmação não altera nada', async () => {
    desatualizado();
    mocks.confirm.mockResolvedValue(false);
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    await act(async () => { botao()!.click(); });
    await flush();
    expect(mocks.confirm).toHaveBeenCalledTimes(1);
    expect(mocks.atualizar).not.toHaveBeenCalled();
    expect(host.querySelector('[role="status"]')).toBeNull();
  });

  it('Perfil incompleto mostra alerta específico', async () => {
    desatualizado();
    mocks.atualizar.mockRejectedValue(new Error('PERFIL_INCOMPLETO'));
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    await act(async () => { botao()!.click(); });
    await flush();
    expect(q('[role="alert"]').textContent).toContain('Complete altura, idade');
  });

  it('outro erro mostra alerta genérico e o botão volta a funcionar', async () => {
    desatualizado();
    mocks.atualizar.mockRejectedValue(new Error('rede'));
    act(() => root.render(<WeightMonthCard userId={U} ano={2026} mes={12} />));
    await flush();
    await act(async () => { botao()!.click(); });
    await flush();
    expect(q('[role="alert"]').textContent).toContain('Não consegui atualizar');
    expect(botao()!.disabled).toBe(false);
  });
});
