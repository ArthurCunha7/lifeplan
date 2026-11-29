// src/notas/notesLogic.ts — Tipos, modelos e regras puras do bloco de notas (sem rede nem React)

export type NoteArea = 'saude' | 'estudos' | 'financas' | 'treino' | 'nutricao';
export type NoteKind = 'note' | 'diary';

export const AREAS: ReadonlyArray<{ id: NoteArea; label: string }> = [
  { id: 'saude', label: 'Saúde' },
  { id: 'estudos', label: 'Estudos' },
  { id: 'financas', label: 'Finanças' },
  { id: 'treino', label: 'Treino' },
  { id: 'nutricao', label: 'Nutrição' },
];

export const MOODS = ['Mal', 'Baixo', 'Ok', 'Bem', 'Ótimo'] as const;

export interface NoteItem {
  id: string;
  text: string;
  done: boolean;
  /** Nome da seção do checklist (ex.: "Mercado"); vazio = sem seção. */
  section: string;
}

export interface Note {
  id: string;
  title: string;
  area: NoteArea | null;
  pinned: boolean;
  archived: boolean;
  kind: NoteKind;
  /** Texto livre. */
  body: string;
  items: NoteItem[];
  /** 1 a 5 (só no diário). */
  mood: number | null;
  /** AAAA-MM-DD (só no diário). */
  entryDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export function genId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  // Fallback com formato de UUID v4 (ambientes de teste antigos)
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const pad2 = (n: number) => String(n).padStart(2, '0');
export function todayISO(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function newNote(partial: Partial<Note> = {}): Note {
  const now = new Date().toISOString();
  return {
    id: genId(),
    title: '',
    area: null,
    pinned: false,
    archived: false,
    kind: 'note',
    body: '',
    items: [],
    mood: null,
    entryDate: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export function newItem(text = '', section = ''): NoteItem {
  return { id: genId(), text, done: false, section };
}

// ── Modelos prontos ──────────────────────────────────────────────────────────
export interface NoteTemplate {
  id: string;
  name: string;
  desc: string;
  icon: string; // nome de ícone do ui.tsx
  /** Seções de checklist que a nota já traz (cada uma com um item em branco). */
  sections?: string[];
  build: () => Partial<Note>;
}

export const TEMPLATES: ReadonlyArray<NoteTemplate> = [
  {
    id: 'compras',
    name: 'Compras do mês',
    desc: 'Lista com checklist por seção: mercado, casa, farmácia.',
    icon: 'cart',
    sections: ['Mercado', 'Casa', 'Farmácia'],
    build: () => ({ title: 'Compras do mês', area: 'financas' }),
  },
  {
    id: 'semana',
    name: 'Semana',
    desc: 'Um bloco para cada dia, com as 3 prioridades da semana.',
    icon: 'calendar',
    sections: ['Prioridades', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
    build: () => ({ title: 'Minha semana' }),
  },
  {
    id: 'consulta',
    name: 'Consulta médica',
    desc: 'Queixas, orientações, remédios e data do retorno.',
    icon: 'activity',
    build: () => ({ title: 'Consulta', area: 'saude', body: 'Queixas:\n\nOrientações:\n\nRemédios:\n\nRetorno:\n' }),
  },
  {
    id: 'estudo',
    name: 'Aula ou estudo',
    desc: 'Resumo, dúvidas e o que revisar antes da prova.',
    icon: 'book',
    build: () => ({ title: 'Aula', area: 'estudos', body: 'Resumo:\n\nDúvidas:\n\nRevisar antes da prova:\n' }),
  },
  {
    id: 'diario',
    name: 'Diário do dia',
    desc: 'Humor, refeições, treino e como foi o dia.',
    icon: 'clock',
    build: () => ({ kind: 'diary', title: 'Diário', entryDate: todayISO() }),
  },
  {
    id: 'contas',
    name: 'Contas a pagar',
    desc: 'Boletos com vencimento e valor, para marcar como pagos.',
    icon: 'wallet',
    sections: ['A pagar', 'Pagas'],
    build: () => ({ title: 'Contas a pagar', area: 'financas' }),
  },
];

/** Cria uma nota a partir de um modelo. Seções vazias viram um item em branco por seção. */
export function noteFromTemplate(id: string): Note {
  const t = TEMPLATES.find(x => x.id === id);
  if (!t) return newNote();
  return newNote({ ...t.build(), items: (t.sections || []).map(s => newItem('', s)) });
}

// ── Consultas e ordenação ────────────────────────────────────────────────────
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function noteMatches(n: Note, query: string): boolean {
  const q = norm(query.trim());
  if (!q) return true;
  const hay = norm([n.title, n.body, ...n.items.map(i => i.text), ...n.items.map(i => i.section)].join(' \n '));
  return hay.includes(q);
}

export function filterNotes(
  notes: Note[],
  opts: { area?: NoteArea | null; query?: string; archived?: boolean }
): Note[] {
  return sortNotes(
    notes.filter(n => {
      if (n.kind === 'diary') return false; // o diário tem tela própria
      if (!!n.archived !== !!opts.archived) return false;
      if (opts.area && n.area !== opts.area) return false;
      return noteMatches(n, opts.query || '');
    })
  );
}

export interface ItemGroup { section: string; items: NoteItem[] }

/** Agrupa os itens por seção, na ordem em que cada seção apareceu. */
export function groupItems(items: NoteItem[]): ItemGroup[] {
  const out: ItemGroup[] = [];
  items.forEach(it => {
    let g = out.find(x => x.section === it.section);
    if (!g) { g = { section: it.section, items: [] }; out.push(g); }
    g.items.push(it);
  });
  return out;
}

/** Só conta itens com texto (linhas em branco não valem). */
export function progress(items: NoteItem[]): { done: number; total: number } {
  const real = items.filter(i => i.text.trim());
  return { done: real.filter(i => i.done).length, total: real.length };
}

export function areaLabel(a: NoteArea | null): string {
  return AREAS.find(x => x.id === a)?.label || '';
}

/** Trecho de texto para o cartão da lista. */
export function preview(n: Note, max = 120): string {
  const t = n.body.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

// ── Diário ───────────────────────────────────────────────────────────────────
export function diaryFor(notes: Note[], date: string): Note | undefined {
  return notes.find(n => n.kind === 'diary' && n.entryDate === date);
}

export function diaryDates(notes: Note[]): Set<string> {
  return new Set(
    notes.filter(n => n.kind === 'diary' && n.entryDate && (n.body.trim() || n.mood)).map(n => n.entryDate as string)
  );
}

/** Dias do mês para a grade do calendário (semana começa no domingo). null = célula vazia. */
export function monthGrid(year: number, month0: number): Array<string | null> {
  const first = new Date(year, month0, 1).getDay();
  const days = new Date(year, month0 + 1, 0).getDate();
  const cells: Array<string | null> = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad2(month0 + 1)}-${pad2(d)}`);
  return cells;
}

// ── Mesclagem com alterações ainda não enviadas ──────────────────────────────
export interface PendingOps { dirty: string[]; deleted: string[] }

/** A nuvem é a verdade, exceto o que mudou aqui e ainda não chegou lá. */
export function mergeWithPending(cloud: Note[], local: Note[], pending: PendingOps): Note[] {
  const byId = new Map(cloud.map(n => [n.id, n] as const));
  pending.deleted.forEach(id => byId.delete(id));
  const localById = new Map(local.map(n => [n.id, n] as const));
  pending.dirty.forEach(id => {
    const l = localById.get(id);
    if (l && !pending.deleted.includes(id)) byId.set(id, l);
  });
  return [...byId.values()];
}
