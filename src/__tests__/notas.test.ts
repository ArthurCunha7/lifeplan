import { describe, it, expect } from 'vitest';
import {
  newNote, newItem, noteFromTemplate, filterNotes, sortNotes, groupItems, progress,
  diaryFor, diaryDates, monthGrid, mergeWithPending, preview, TEMPLATES,
} from '../notas/notesLogic';

describe('notas: modelos', () => {
  it('Compras do mês traz as 3 seções, cada uma com um item em branco', () => {
    const n = noteFromTemplate('compras');
    expect(n.title).toBe('Compras do mês');
    expect(groupItems(n.items).map(g => g.section)).toEqual(['Mercado', 'Casa', 'Farmácia']);
  });
  it('Diário vem como diário de hoje; todos os modelos geram nota válida', () => {
    const d = noteFromTemplate('diario');
    expect(d.kind).toBe('diary');
    expect(d.entryDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    TEMPLATES.forEach(t => expect(noteFromTemplate(t.id).id).toBeTruthy());
  });
});

describe('notas: lista', () => {
  const a = newNote({ title: 'Mercado', updatedAt: '2026-11-01T10:00:00Z' });
  const b = newNote({ title: 'Consulta', body: 'Reduzir açúcar', area: 'saude', updatedAt: '2026-11-03T10:00:00Z' });
  const c = newNote({ title: 'Fixada', pinned: true, updatedAt: '2026-10-01T10:00:00Z' });
  const arq = newNote({ title: 'Velha', archived: true });
  const dia = newNote({ kind: 'diary', entryDate: '2026-11-28', body: 'ok' });
  const all = [a, b, c, arq, dia];

  it('fixadas primeiro, depois a mais recente; arquivadas e diário ficam fora', () => {
    expect(filterNotes(all, {}).map(n => n.title)).toEqual(['Fixada', 'Consulta', 'Mercado']);
    expect(filterNotes(all, { archived: true }).map(n => n.title)).toEqual(['Velha']);
  });
  it('filtra por área e busca sem diferenciar acento nem maiúscula', () => {
    expect(filterNotes(all, { area: 'saude' }).map(n => n.title)).toEqual(['Consulta']);
    expect(filterNotes(all, { query: 'ACUCAR' }).map(n => n.title)).toEqual(['Consulta']);
  });
  it('busca também dentro dos itens do checklist', () => {
    const x = newNote({ title: 'Lista', items: [newItem('Leite integral', 'Mercado')] });
    expect(filterNotes([x], { query: 'leite' })).toHaveLength(1);
  });
  it('sortNotes não altera o array original', () => {
    const copy = [a, b];
    sortNotes(copy);
    expect(copy[0]).toBe(a);
  });
  it('preview corta texto longo', () => {
    expect(preview(newNote({ body: 'x'.repeat(300) }), 50).length).toBe(50);
  });
});

describe('notas: checklist', () => {
  it('progresso ignora linhas em branco', () => {
    const items = [newItem('a'), { ...newItem('b'), done: true }, newItem('')];
    expect(progress(items)).toEqual({ done: 1, total: 2 });
  });
});

describe('notas: diário', () => {
  it('acha a entrada do dia e marca só dias com conteúdo', () => {
    const e1 = newNote({ kind: 'diary', entryDate: '2026-11-27', body: 'bom dia' });
    const e2 = newNote({ kind: 'diary', entryDate: '2026-11-26' });
    expect(diaryFor([e1, e2], '2026-11-27')).toBe(e1);
    expect([...diaryDates([e1, e2])]).toEqual(['2026-11-27']);
  });
  it('grade de novembro de 2026 começa no domingo (1º é domingo) e tem 30 dias', () => {
    const g = monthGrid(2026, 10);
    expect(g[0]).toBe('2026-11-01');
    expect(g.filter(Boolean)).toHaveLength(30);
  });
});

describe('notas: pendências x nuvem', () => {
  const cloud = [newNote({ id: 'a', title: 'nuvem A' }), newNote({ id: 'b', title: 'nuvem B' })];
  it('o que mudou aqui e não foi enviado vence a nuvem; apagadas somem', () => {
    const local = [newNote({ id: 'a', title: 'local A' }), newNote({ id: 'c', title: 'nova C' })];
    const m = mergeWithPending(cloud, local, { dirty: ['a', 'c'], deleted: ['b'] });
    expect(m.map(n => n.title).sort()).toEqual(['local A', 'nova C']);
  });
  it('sem pendências, a nuvem é a verdade', () => {
    const m = mergeWithPending(cloud, [newNote({ id: 'a', title: 'velha' })], { dirty: [], deleted: [] });
    expect(m.find(n => n.id === 'a')?.title).toBe('nuvem A');
  });
});
