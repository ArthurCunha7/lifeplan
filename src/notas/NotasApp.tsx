// src/notas/NotasApp.tsx — Bloco de notas: lista, modelos, editor com checklist e diário do dia
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './notas.css';
import { Icon, TopBar } from '../ui';
import { confirmDialog } from '../dialog';
import {
  AREAS, MOODS, TEMPLATES, areaLabel, diaryDates, diaryFor, filterNotes, groupItems, mergeWithPending,
  monthGrid, newItem, newNote, noteFromTemplate, preview, progress, todayISO,
  type Note, type NoteArea, type NoteItem, type PendingOps,
} from './notesLogic';
import {
  deleteNoteCloud, fetchNotesCloud, loadNotesCache, loadPending, saveNotesCache, savePending, upsertNoteCloud,
} from './notesCloud';

type View = 'list' | 'modelos' | 'editor' | 'diario';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

function fmtWhen(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const t = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const y = new Date(); y.setDate(t.getDate() - 1);
  if (same(d, t)) return `hoje, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (same(d, y)) return 'ontem';
  return `${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()}`;
}

function fmtDay(iso: string): string {
  const [yy, mm, dd] = iso.split('-').map(Number);
  const d = new Date(yy, mm - 1, dd);
  const w = DIAS[d.getDay()];
  return `${w.charAt(0).toUpperCase()}${w.slice(1)}, ${dd} de ${MESES[mm - 1].toLowerCase()}`;
}

export function NotasApp({ userId = null, onHome, onOpenProfile }: { userId?: string | null; onHome?: () => void; onOpenProfile?: () => void }) {
  const [notes, setNotes] = useState<Note[]>(() => (userId ? loadNotesCache(userId) : []));
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const [view, setView] = useState<View>('list');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Note | null>(null);
  const [area, setArea] = useState<NoteArea | null>(null);
  const [query, setQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [status, setStatus] = useState('');
  const [missingTable, setMissingTable] = useState(false);
  const missingRef = useRef(false);

  const today = todayISO();
  const [diaryDate, setDiaryDate] = useState(today);
  const [calYM, setCalYM] = useState<[number, number]>(() => [new Date().getFullYear(), new Date().getMonth()]);
  const diaryDraftRef = useRef<Note | null>(null);

  // ── Sincronização: o banco é a fonte de verdade; o aparelho guarda só uma cópia ──
  const pend = useRef<PendingOps>(userId ? loadPending(userId) : { dirty: [], deleted: [] });
  const saving = useRef(false);
  const debounce = useRef<number | null>(null);
  const retry = useRef<number | null>(null);
  const editSeq = useRef(0); // sobe a cada alteração local; protege a leitura do banco de uma corrida

  useEffect(() => { if (userId) saveNotesCache(userId, notes); }, [notes, userId]);

  const flush = useCallback(async () => {
    if (!userId || saving.current || missingRef.current) return;
    saving.current = true;
    setStatus('Salvando...');
    try {
      while (pend.current.dirty.length || pend.current.deleted.length) {
        const delId = pend.current.deleted[0];
        if (delId) {
          await deleteNoteCloud(userId, delId);
          pend.current = { ...pend.current, deleted: pend.current.deleted.filter(x => x !== delId) };
        } else {
          const id = pend.current.dirty[0];
          const sent = notesRef.current.find(n => n.id === id);
          if (sent) await upsertNoteCloud(userId, sent);
          const now = notesRef.current.find(n => n.id === id);
          // Se a nota mudou enquanto enviava, ela continua pendente e vai de novo.
          if (!sent || !now || now.updatedAt === sent.updatedAt) {
            pend.current = { ...pend.current, dirty: pend.current.dirty.filter(x => x !== id) };
          }
        }
        savePending(userId, pend.current);
      }
      setStatus('Salvo');
    } catch (e) {
      const msg = String((e as { message?: string })?.message || '');
      const code = (e as { code?: string })?.code;
      if (code === '42P01' || code === 'PGRST205' || /Could not find the table|does not exist/i.test(msg)) {
        missingRef.current = true;
        setMissingTable(true);
        setStatus('');
      } else {
        // Uma nota que o banco recusa não pode travar as outras: vai para o fim da fila.
        if (pend.current.dirty.length > 1) pend.current = { ...pend.current, dirty: [...pend.current.dirty.slice(1), pend.current.dirty[0]] };
        setStatus('Sem conexão: tentando salvar de novo...');
        if (retry.current === null) {
          retry.current = window.setTimeout(() => { retry.current = null; void flush(); }, 5000);
        }
      }
    } finally {
      saving.current = false;
    }
  }, [userId]);

  const schedule = useCallback(() => {
    if (debounce.current !== null) window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => { debounce.current = null; void flush(); }, 600);
  }, [flush]);

  const touch = useCallback((n: Note) => {
    editSeq.current++;
    const next = { ...n, updatedAt: new Date().toISOString() };
    setNotes(prev => (prev.some(x => x.id === next.id) ? prev.map(x => (x.id === next.id ? next : x)) : [next, ...prev]));
    notesRef.current = notesRef.current.some(x => x.id === next.id)
      ? notesRef.current.map(x => (x.id === next.id ? next : x))
      : [next, ...notesRef.current];
    if (userId) {
      pend.current = { dirty: [...new Set([...pend.current.dirty, next.id])], deleted: pend.current.deleted.filter(x => x !== next.id) };
      savePending(userId, pend.current);
      schedule();
    }
    return next;
  }, [userId, schedule]);

  const remove = useCallback((id: string) => {
    editSeq.current++;
    setNotes(prev => prev.filter(x => x.id !== id));
    notesRef.current = notesRef.current.filter(x => x.id !== id);
    if (userId) {
      pend.current = { dirty: pend.current.dirty.filter(x => x !== id), deleted: [...new Set([...pend.current.deleted, id])] };
      savePending(userId, pend.current);
      schedule();
    }
  }, [userId, schedule]);

  // Lê o banco e junta com o que ainda não foi enviado. Se algo mudou aqui durante a leitura, descarta e tenta de novo.
  const pull = useCallback(async (first: boolean): Promise<void> => {
    if (!userId) return;
    const seq = editSeq.current;
    if (first) setStatus('Sincronizando...');
    const res = await fetchNotesCloud(userId);
    if (res.error) {
      if (res.missingTable) { missingRef.current = true; setMissingTable(true); setStatus(''); }
      else if (first) setStatus('Sem conexão: mostrando a cópia deste aparelho');
      return;
    }
    if (seq !== editSeq.current || saving.current) {
      window.setTimeout(() => { void pull(false); }, 1500);
      return;
    }
    const merged = mergeWithPending(res.notes, notesRef.current, pend.current);
    notesRef.current = merged;
    setNotes(merged);
    if (first) setStatus('Salvo');
    if (pend.current.dirty.length || pend.current.deleted.length) void flush();
  }, [userId, flush]);

  // Carrega do banco ao abrir; o que ainda não foi enviado continua valendo.
  useEffect(() => {
    if (!userId) return;
    pend.current = loadPending(userId);
    void pull(true);
  }, [userId, pull]);

  // Voltou para o app: envia pendências e traz o que mudou em outro aparelho.
  useEffect(() => {
    const again = () => {
      if (pend.current.dirty.length || pend.current.deleted.length) void flush();
      else if (document.visibilityState === 'visible') void pull(false);
    };
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => { window.removeEventListener('online', again); document.removeEventListener('visibilitychange', again); };
  }, [flush, pull]);

  // ── Navegação ──
  const current: Note | null = useMemo(
    () => (openId ? notes.find(n => n.id === openId) || (draft && draft.id === openId ? draft : null) : null),
    [openId, notes, draft]
  );

  const openNote = (n: Note) => { setDraft(null); setOpenId(n.id); setView('editor'); };

  const startFromTemplate = (id: string | null) => {
    if (id === 'diario') { setDiaryDate(today); setView('diario'); return; }
    const n = id ? noteFromTemplate(id) : newNote();
    setDraft(n);
    setOpenId(n.id);
    setView('editor');
  };

  const closeEditor = () => {
    const n = current;
    if (n && notesRef.current.some(x => x.id === n.id)) {
      const vazio = !n.title.trim() && !n.body.trim() && !n.items.some(i => i.text.trim());
      if (vazio) remove(n.id);
    }
    setDraft(null);
    setOpenId(null);
    setView('list');
  };

  const edit = (patch: Partial<Note>) => {
    if (!current) return;
    touch({ ...current, ...patch });
    if (draft) setDraft(null);
  };

  const deleteCurrent = async () => {
    if (!current) return;
    const ok = await confirmDialog('Esta nota será excluída. Não dá para desfazer.', { title: 'Excluir nota', confirmLabel: 'Excluir', danger: true });
    if (!ok) return;
    remove(current.id);
    setDraft(null); setOpenId(null); setView('list');
  };

  // ── Itens do checklist ──
  const items = current?.items || [];
  const setItems = (next: NoteItem[]) => edit({ items: next });
  const patchItem = (id: string, p: Partial<NoteItem>) => setItems(items.map(i => (i.id === id ? { ...i, ...p } : i)));
  const addItem = (section: string) => {
    let at = -1;
    items.forEach((i, idx) => { if (i.section === section) at = idx; });
    const next = [...items];
    next.splice(at + 1 || next.length, 0, newItem('', section));
    setItems(next);
  };
  const renameSection = (from: string, to: string) => setItems(items.map(i => (i.section === from ? { ...i, section: to } : i)));
  const addSection = () => {
    const names = new Set(items.map(i => i.section));
    let n = 'Nova seção', k = 2;
    while (names.has(n)) n = `Nova seção ${k++}`;
    setItems([...items, newItem('', n)]);
  };

  // ── Diário ──
  const diaryNote = (): Note => {
    const ex = diaryFor(notes, diaryDate);
    if (ex) return ex;
    if (!diaryDraftRef.current || diaryDraftRef.current.entryDate !== diaryDate) {
      diaryDraftRef.current = newNote({ kind: 'diary', title: 'Diário', entryDate: diaryDate });
    }
    return diaryDraftRef.current;
  };
  const editDiary = (patch: Partial<Note>) => { touch({ ...diaryNote(), ...patch }); };

  // ═════════ TELAS ═════════
  const statusText = userId ? status : 'Modo offline (só neste aparelho)';

  const banner = missingTable && (
    <div className="nt-banner" role="alert">
      As notas estão sendo guardadas só neste aparelho porque a tabela <code>notes</code> ainda não existe no banco de dados.
      Rode o trecho “7. Bloco de notas” do arquivo <code>supabase-schema.sql</code> no SQL Editor do Supabase e reabra o app.
    </div>
  );

  // Lista
  const shownView: View = view === 'editor' && !current ? 'list' : view;
  if (shownView === 'list') {
    const list = filterNotes(notes, { area, query, archived: showArchived });
    const pinned = list.filter(n => n.pinned);
    const rest = list.filter(n => !n.pinned);
    const card = (n: Note) => {
      const pr = progress(n.items);
      const shown = n.items.filter(i => i.text.trim()).slice(0, 3);
      return (
        <button key={n.id} type="button" className="nt-card" onClick={() => openNote(n)}>
          <span className="nt-card-top">
            <span className="nt-card-title">{n.title.trim() || 'Sem título'}</span>
            {n.area && <span className="nt-tag">{areaLabel(n.area)}</span>}
          </span>
          {shown.length > 0 && (
            <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {shown.map(i => (
                <span key={i.id} className="nt-mini">
                  <span className={`nt-box${i.done ? ' on' : ''}`}>{i.done && <Icon name="check" size={11} stroke={3.5} />}</span>
                  <span style={i.done ? { textDecoration: 'line-through', color: 'var(--muted)' } : undefined}>{i.text}</span>
                </span>
              ))}
            </span>
          )}
          {n.body.trim() && <span className="nt-prev">{preview(n)}</span>}
          <span className="nt-meta">{pr.total > 0 ? `${pr.done} de ${pr.total} feitos · ` : ''}{fmtWhen(n.updatedAt)}</span>
        </button>
      );
    };
    return (
      <div>
        <TopBar title="Notas" subtitle={showArchived ? 'Arquivadas' : null} onBack={onHome} onOpenProfile={onOpenProfile} status={statusText}
          actions={(
            <button type="button" className="nt-ibtn" style={{ border: 'none', background: 'transparent' }} aria-pressed={showArchived}
              aria-label={showArchived ? 'Ver notas ativas' : 'Ver notas arquivadas'} onClick={() => setShowArchived(v => !v)}>
              <Icon name="archive" size={20} />
            </button>
          )} />
        <div className="lp-notas">
          {banner}
          <label className="nt-field">
            <Icon name="search" size={18} />
            <input type="search" aria-label="Buscar nas notas" placeholder="Buscar nas notas" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
          <div className="nt-chips" role="group" aria-label="Filtrar por área">
            <button type="button" className="nt-chip" aria-pressed={area === null} onClick={() => setArea(null)}>Todas</button>
            {AREAS.map(a => (
              <button key={a.id} type="button" className="nt-chip" aria-pressed={area === a.id} onClick={() => setArea(area === a.id ? null : a.id)}>{a.label}</button>
            ))}
          </div>

          {!showArchived && (
            <button type="button" className="nt-card" onClick={() => { setDiaryDate(today); setView('diario'); }}>
              <span className="nt-card-top">
                <span className="nt-card-title">Diário do dia</span>
                <Icon name="chevron" size={18} />
              </span>
              <span className="nt-prev">{diaryFor(notes, today)?.body.trim() ? preview(diaryFor(notes, today) as Note) : 'Como foi o seu dia? Registre o humor e o que aconteceu.'}</span>
            </button>
          )}

          {pinned.length > 0 && <div className="nt-label"><Icon name="pin" size={14} />Fixadas</div>}
          {pinned.map(card)}
          {rest.length > 0 && pinned.length > 0 && <div className="nt-label">Recentes</div>}
          {rest.map(card)}
          {list.length === 0 && (
            <div className="nt-empty">
              {query || area ? 'Nenhuma nota encontrada com esse filtro.' : showArchived ? 'Nenhuma nota arquivada.' : 'Você ainda não tem notas. Toque em “Nova nota” para começar.'}
            </div>
          )}
          {!showArchived && (
            <button type="button" className="nt-fab" onClick={() => setView('modelos')}>
              <Icon name="plus" size={22} stroke={2.2} /> Nova nota
            </button>
          )}
        </div>
      </div>
    );
  }

  // Escolher modelo
  if (shownView === 'modelos') {
    return (
      <div>
        <TopBar title="Nova nota" onBack={() => setView('list')} onOpenProfile={onOpenProfile} />
        <div className="lp-notas">
          <div className="nt-prev">Comece de uma nota em branco ou de um modelo pronto.</div>
          <button type="button" className="nt-blank" onClick={() => startFromTemplate(null)}>
            <span className="nt-tpl-ic"><Icon name="plus" size={20} stroke={2} /></span>
            Nota em branco
          </button>
          <div className="nt-label">Modelos</div>
          <div className="nt-grid">
            {TEMPLATES.map(t => (
              <button key={t.id} type="button" className="nt-tpl" onClick={() => startFromTemplate(t.id)}>
                <span className="nt-tpl-ic"><Icon name={t.icon} size={19} /></span>
                <b>{t.name}</b>
                <span className="d">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Diário do dia
  if (shownView === 'diario') {
    const dn = diaryNote();
    const marks = diaryDates(notes);
    const cells = monthGrid(calYM[0], calYM[1]);
    const goMonth = (d: number) => setCalYM(([y, m]) => { const x = new Date(y, m + d, 1); return [x.getFullYear(), x.getMonth()]; });
    return (
      <div>
        <TopBar title="Diário" onBack={() => setView('list')} onOpenProfile={onOpenProfile} status={statusText} />
        <div className="lp-notas">
          {banner}
          <div className="nt-cal">
            <div className="nt-cal-head">
              <button type="button" className="nt-ibtn" style={{ border: 0, background: 'transparent' }} aria-label="Mês anterior" onClick={() => goMonth(-1)}>
                <Icon name="chevron" size={18} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <span>{MESES[calYM[1]]} de {calYM[0]}</span>
              <button type="button" className="nt-ibtn" style={{ border: 0, background: 'transparent' }} aria-label="Próximo mês" onClick={() => goMonth(1)}>
                <Icon name="chevron" size={18} />
              </button>
            </div>
            <div className="nt-dow" aria-hidden="true">{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="nt-days">
              {cells.map((c, i) => c === null
                ? <span key={`e${i}`} />
                : (
                  <button key={c} type="button" className={`nt-day${c === today ? ' today' : ''}`} aria-pressed={c === diaryDate}
                    aria-label={`${fmtDay(c)}${marks.has(c) ? ', com anotação' : ''}`}
                    onClick={() => { setDiaryDate(c); diaryDraftRef.current = null; }}>
                    {Number(c.slice(8))}
                    {marks.has(c) && <i />}
                  </button>
                ))}
            </div>
          </div>

          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 22 }}>{fmtDay(diaryDate)}</h2>

          <div className="nt-label">Como você está?</div>
          <div className="nt-moods" role="group" aria-label="Humor do dia">
            {MOODS.map((m, i) => (
              <button key={m} type="button" className="nt-mood" aria-pressed={dn.mood === i + 1} onClick={() => editDiary({ mood: dn.mood === i + 1 ? null : i + 1 })}>{m}</button>
            ))}
          </div>

          <label className="nt-label" htmlFor="nt-diario-txt">Anotações do dia</label>
          <textarea id="nt-diario-txt" className="nt-text" placeholder="Refeições, treino, estudos, como foi o dia..." value={dn.body} onChange={e => editDiary({ body: e.target.value })} />
        </div>
      </div>
    );
  }

  // Editor
  if (!current) return null;
  const groups = groupItems(items);
  const hasChecklist = items.length > 0;
  const pr = progress(items);
  return (
    <div>
      <TopBar title="Nota" onBack={closeEditor} onOpenProfile={onOpenProfile} status={statusText}
        actions={(
          <button type="button" className="nt-ibtn" style={{ border: 'none' }} aria-pressed={current.pinned} aria-label={current.pinned ? 'Desafixar nota' : 'Fixar nota'} onClick={() => edit({ pinned: !current.pinned })}>
            <Icon name="pin" size={20} />
          </button>
        )} />
      <div className="lp-notas">
        {banner}
        <input className="nt-title" aria-label="Título" placeholder="Título" value={current.title} onChange={e => edit({ title: e.target.value })} />

        <div className="nt-chips" role="group" aria-label="Área da nota">
          {AREAS.map(a => (
            <button key={a.id} type="button" className="nt-chip" aria-pressed={current.area === a.id} onClick={() => edit({ area: current.area === a.id ? null : a.id })}>{a.label}</button>
          ))}
        </div>

        {hasChecklist && pr.total > 0 && <div className="nt-label">{pr.done} de {pr.total} feitos</div>}

        {groups.map(g => (
          <div key={g.section || '_'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(g.section || groups.length > 1) && (
              <div className="nt-sec">
                <input aria-label="Nome da seção" value={g.section} placeholder="Sem seção" onChange={e => renameSection(g.section, e.target.value)} />
                <span className="nt-meta">{g.items.filter(i => i.done && i.text.trim()).length} de {g.items.filter(i => i.text.trim()).length}</span>
              </div>
            )}
            <div className="nt-list">
              {g.items.map(it => (
                <div className="nt-row" key={it.id}>
                  <button type="button" className="nt-check" role="checkbox" aria-checked={it.done} aria-label={`Marcar ${it.text || 'item'}`} onClick={() => patchItem(it.id, { done: !it.done })}>
                    <i>{it.done && <Icon name="check" size={15} stroke={3.2} />}</i>
                  </button>
                  <input className={it.done ? 'done' : ''} aria-label="Item" placeholder="Item" value={it.text}
                    onChange={e => patchItem(it.id, { text: e.target.value })}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addItem(g.section); } }} />
                  <button type="button" className="nt-check" aria-label="Remover item" onClick={() => setItems(items.filter(x => x.id !== it.id))} style={{ color: 'var(--muted)' }}>
                    <Icon name="x" size={18} />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="nt-add" onClick={() => addItem(g.section)}>+ Item</button>
          </div>
        ))}

        <div className="nt-actions">
          {!hasChecklist
            ? <button type="button" className="nt-btn" onClick={() => addItem('')}><Icon name="check" size={18} />Adicionar checklist</button>
            : <button type="button" className="nt-btn" onClick={addSection}><Icon name="plus" size={18} />Nova seção</button>}
        </div>

        <label className="nt-label" htmlFor="nt-texto">Anotações</label>
        <textarea id="nt-texto" className="nt-text" placeholder="Escreva aqui..." value={current.body} onChange={e => edit({ body: e.target.value })} />

        <div className="nt-actions">
          <button type="button" className="nt-btn" onClick={() => { edit({ archived: !current.archived }); closeEditor(); }}>
            <Icon name="archive" size={18} />{current.archived ? 'Desarquivar' : 'Arquivar'}
          </button>
          <button type="button" className="nt-btn danger" onClick={() => void deleteCurrent()}>
            <Icon name="trash" size={18} />Excluir
          </button>
        </div>
      </div>
    </div>
  );
}
