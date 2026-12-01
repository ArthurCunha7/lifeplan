import { describe, it, expect } from 'vitest';
import { sortByDateDesc, dateSortKey } from '../financas/financeState';

describe('sortByDateDesc', () => {
  it('mais recente no topo; no mesmo dia o último lançado fica acima; sem data no topo', () => {
    const l = [
      { id: 'a', date: '2026-11-10' },
      { id: 'b', date: '2026-11-20' },
      { id: 'c', date: '2026-11-10' },
      { id: 'd', date: '' },
      { id: 'e', date: '2026-11-20' },
    ];
    expect(sortByDateDesc(l).map(x => x.id)).toEqual(['d', 'e', 'b', 'c', 'a']);
    expect(l.map(x => x.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('sortByDateDesc com formatos de data diferentes', () => {
  it('entende ISO, DD/MM/AAAA e DD/MM na mesma lista', () => {
    const l = [
      { id: 'a', date: '2026-11-05' },
      { id: 'b', date: '20/11/2026' },
      { id: 'c', date: '2026-11-28' },
      { id: 'd', date: '02/10/2026' },
    ];
    expect(sortByDateDesc(l).map(x => x.id)).toEqual(['c', 'b', 'a', 'd']);
  });
  it('chave inválida vira vazio', () => {
    expect(dateSortKey('xx')).toBe('');
    expect(dateSortKey('31/13/2026')).toBe('');
    expect(dateSortKey('2026-11-05T10:00:00Z')).toBe('2026-11-05');
  });
});
