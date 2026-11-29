// src/notas/notesCloud.ts — Notas no banco de dados (tabela "notes", uma linha por nota) + cópia local de segurança
import { supabase } from '../supabaseClient';
import type { Note, NoteArea, NoteItem, PendingOps } from './notesLogic';

interface NoteRow {
  id: string;
  user_id: string;
  title: string;
  area: string | null;
  pinned: boolean;
  archived: boolean;
  kind: string;
  body: string;
  items: unknown;
  mood: number | null;
  entry_date: string | null;
  created_at: string;
  updated_at: string;
}

export function rowToNote(r: NoteRow): Note {
  const items = Array.isArray(r.items) ? (r.items as Partial<NoteItem>[]) : [];
  return {
    id: r.id,
    title: r.title || '',
    area: (r.area as NoteArea | null) || null,
    pinned: !!r.pinned,
    archived: !!r.archived,
    kind: r.kind === 'diary' ? 'diary' : 'note',
    body: r.body || '',
    items: items.map(i => ({ id: String(i.id || ''), text: String(i.text || ''), done: !!i.done, section: String(i.section || '') })),
    mood: r.mood ?? null,
    entryDate: r.entry_date || null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function noteToRow(userId: string, n: Note) {
  return {
    id: n.id,
    user_id: userId,
    title: n.title,
    area: n.area,
    pinned: n.pinned,
    archived: n.archived,
    kind: n.kind,
    body: n.body,
    items: n.items,
    mood: n.mood,
    entry_date: n.entryDate,
    created_at: n.createdAt,
    updated_at: n.updatedAt,
  };
}

/** A tabela ainda não existe no banco (o SQL de supabase-schema.sql não foi executado). */
function isMissingTable(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return err.code === '42P01' || err.code === 'PGRST205' || /relation .*notes.* does not exist|Could not find the table/i.test(err.message || '');
}

export async function fetchNotesCloud(userId: string): Promise<{ notes: Note[]; missingTable: boolean; error: boolean }> {
  const { data, error } = await supabase.from('notes').select('*').eq('user_id', userId).order('updated_at', { ascending: false });
  if (error) return { notes: [], missingTable: isMissingTable(error), error: true };
  return { notes: (data as NoteRow[]).map(rowToNote), missingTable: false, error: false };
}

export async function upsertNoteCloud(userId: string, n: Note): Promise<void> {
  const { error } = await supabase.from('notes').upsert(noteToRow(userId, n));
  if (error) throw error;
}

export async function deleteNoteCloud(userId: string, id: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}

// ── Cópia local (cache) e fila de pendências ────────────────────────────────
const cacheKey = (u: string) => `lp_notes_${u}`;
const pendKey = (u: string) => `lp_notes_pending_${u}`;

export function loadNotesCache(userId: string): Note[] {
  try { return JSON.parse(localStorage.getItem(cacheKey(userId)) || '[]') as Note[]; } catch { return []; }
}
export function saveNotesCache(userId: string, notes: Note[]): void {
  try { localStorage.setItem(cacheKey(userId), JSON.stringify(notes)); } catch { /* armazenamento indisponível */ }
}
export function loadPending(userId: string): PendingOps {
  try {
    const p = JSON.parse(localStorage.getItem(pendKey(userId)) || '{}') as Partial<PendingOps>;
    return { dirty: p.dirty || [], deleted: p.deleted || [] };
  } catch { return { dirty: [], deleted: [] }; }
}
export function savePending(userId: string, p: PendingOps): void {
  try {
    if (!p.dirty.length && !p.deleted.length) localStorage.removeItem(pendKey(userId));
    else localStorage.setItem(pendKey(userId), JSON.stringify(p));
  } catch { /* armazenamento indisponível */ }
}
