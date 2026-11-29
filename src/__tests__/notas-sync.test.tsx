// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const cloud = vi.hoisted(() => ({
  fetchNotesCloud: vi.fn(),
  upsertNoteCloud: vi.fn(),
  deleteNoteCloud: vi.fn(),
}));
vi.mock('../notas/notesCloud', async () => {
  const real = await vi.importActual<typeof import('../notas/notesCloud')>('../notas/notesCloud');
  return { ...real, ...cloud };
});
const dialog = vi.hoisted(() => ({ confirmDialog: vi.fn(async () => true) }));
vi.mock('../dialog', () => ({ confirmDialog: dialog.confirmDialog, alertDialog: vi.fn(), DialogHost: () => null }));

import { NotasApp } from '../notas/NotasApp';

const U = 'u1';
let host: HTMLDivElement;
let root: Root;

const q = <T extends Element = HTMLElement>(sel: string) => host.querySelector(sel) as T;
function type(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
const click = (el: Element) => { act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); };
const tick = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const text = () => host.textContent || '';

async function mount() {
  root = createRoot(host);
  await act(async () => { root.render(<NotasApp userId={U} />); });
  await tick(0);
}
async function newBlankNote(title: string) {
  click(q('.nt-fab')); await tick(0);
  click(q('.nt-blank')); await tick(0);
  await act(async () => { type(q<HTMLInputElement>('.nt-title'), title); });
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  cloud.fetchNotesCloud.mockReset().mockResolvedValue({ notes: [], missingTable: false, error: false });
  cloud.upsertNoteCloud.mockReset().mockResolvedValue(undefined);
  cloud.deleteNoteCloud.mockReset().mockResolvedValue(undefined);
  dialog.confirmDialog.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe('notas: salva no banco', () => {
  it('uma nota nova vai para o banco com o dono certo e a fila de pendências esvazia', async () => {
    await mount();
    await newBlankNote('Lista de ideias');
    await tick(700);
    expect(cloud.upsertNoteCloud).toHaveBeenCalledTimes(1);
    const [uid, note] = cloud.upsertNoteCloud.mock.calls[0];
    expect(uid).toBe(U);
    expect(note.title).toBe('Lista de ideias');
    expect(localStorage.getItem(`lp_notes_pending_${U}`)).toBeNull();
    expect(text()).toContain('Salvo');
  });

  it('várias digitações seguidas viram um envio só, com o texto final', async () => {
    await mount();
    await newBlankNote('A');
    await act(async () => { type(q<HTMLInputElement>('.nt-title'), 'AB'); });
    await act(async () => { type(q<HTMLInputElement>('.nt-title'), 'ABC'); });
    await tick(700);
    expect(cloud.upsertNoteCloud).toHaveBeenCalledTimes(1);
    expect(cloud.upsertNoteCloud.mock.calls[0][1].title).toBe('ABC');
  });

  it('sem internet: mostra o aviso, guarda a pendência e envia sozinho quando volta', async () => {
    cloud.upsertNoteCloud.mockRejectedValueOnce(new Error('Failed to fetch'));
    await mount();
    await newBlankNote('Offline');
    await tick(700);
    expect(text()).toContain('Sem conexão');
    expect(JSON.parse(localStorage.getItem(`lp_notes_pending_${U}`)!).dirty).toHaveLength(1);
    await tick(5000);
    expect(cloud.upsertNoteCloud).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem(`lp_notes_pending_${U}`)).toBeNull();
    expect(text()).toContain('Salvo');
  });

  it('fechar o app com pendência: ao reabrir, a nota local vence a nuvem vazia e é enviada', async () => {
    cloud.upsertNoteCloud.mockRejectedValue(new Error('Failed to fetch'));
    await mount();
    await newBlankNote('Não pode se perder');
    await tick(700);
    act(() => root.unmount());
    host.innerHTML = '';
    cloud.upsertNoteCloud.mockReset().mockResolvedValue(undefined);
    await mount();
    expect(cloud.upsertNoteCloud).toHaveBeenCalled();
    expect(cloud.upsertNoteCloud.mock.calls[0][1].title).toBe('Não pode se perder');
    expect(text()).toContain('Não pode se perder');
    expect(localStorage.getItem(`lp_notes_pending_${U}`)).toBeNull();
  });

  it('excluir apaga no banco e a nota some da lista', async () => {
    await mount();
    await newBlankNote('Apagar');
    await tick(700);
    const id = cloud.upsertNoteCloud.mock.calls[0][1].id;
    click(Array.from(host.querySelectorAll('button')).find(b => b.textContent?.includes('Excluir'))!);
    await tick(0);
    await tick(700);
    expect(dialog.confirmDialog).toHaveBeenCalled();
    expect(cloud.deleteNoteCloud).toHaveBeenCalledWith(U, id);
    expect(text()).not.toContain('Apagar');
  });

  it('abrir e sair sem escrever nada não cria nota vazia no banco', async () => {
    await mount();
    click(q('.nt-fab')); await tick(0);
    click(q('.nt-blank')); await tick(0);
    click(q('button[aria-label="Voltar"]')); await tick(700);
    expect(cloud.upsertNoteCloud).not.toHaveBeenCalled();
  });

  it('checklist: marcar um item é salvo no banco', async () => {
    await mount();
    click(q('.nt-fab')); await tick(0);
    click(Array.from(host.querySelectorAll('.nt-tpl')).find(b => b.textContent?.includes('Compras'))!); await tick(0);
    await act(async () => { type(host.querySelector('.nt-row input') as HTMLInputElement, 'Arroz'); });
    click(q('.nt-check[role="checkbox"]'));
    await tick(700);
    const last = cloud.upsertNoteCloud.mock.calls.at(-1)![1];
    expect(last.items.find((i: { text: string }) => i.text === 'Arroz').done).toBe(true);
  });

  it('diário: humor e texto do dia são salvos como entrada do dia', async () => {
    await mount();
    click(Array.from(host.querySelectorAll('button')).find(b => b.textContent?.includes('Diário do dia'))!); await tick(0);
    click(Array.from(host.querySelectorAll('.nt-mood')).find(b => b.textContent === 'Bem')!);
    await act(async () => { type(q<HTMLTextAreaElement>('#nt-diario-txt'), 'Dia bom'); });
    await tick(700);
    const last = cloud.upsertNoteCloud.mock.calls.at(-1)![1];
    expect(last.kind).toBe('diary');
    expect(last.mood).toBe(4);
    expect(last.body).toBe('Dia bom');
    expect(last.entryDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('notas: banco sem a tabela', () => {
  it('avisa o que fazer e não tenta enviar', async () => {
    cloud.fetchNotesCloud.mockResolvedValue({ notes: [], missingTable: true, error: true });
    await mount();
    expect(text()).toContain('supabase-schema.sql');
    await newBlankNote('Local');
    await tick(700);
    expect(cloud.upsertNoteCloud).not.toHaveBeenCalled();
  });
});

describe('notas: carrega do banco', () => {
  it('mostra o que está no banco, mesmo em aparelho novo', async () => {
    const now = new Date().toISOString();
    cloud.fetchNotesCloud.mockResolvedValue({
      notes: [{ id: 'n1', title: 'Veio da nuvem', area: 'saude', pinned: false, archived: false, kind: 'note', body: '', items: [], mood: null, entryDate: null, createdAt: now, updatedAt: now }],
      missingTable: false, error: false,
    });
    await mount();
    expect(text()).toContain('Veio da nuvem');
  });
});
