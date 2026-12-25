import type { ReactNode } from 'react';
import { FinanceIcon, NumericInput, ProfileChips, fmtMoney } from './FinanceIcons';
import type { ActiveProfileInfo } from './financeTypes';

export interface MovementItem {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  value: number;
  /** Perfil dono do gasto: o avatar mostra a inicial do nome e usa a cor do perfil. */
  owner?: { name: string; idx: number } | null;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function dayLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return 'Sem data';
  const sameYear = Number(m[1]) === new Date().getFullYear();
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]}${sameYear ? '' : ' de ' + m[1]}`;
}

/** Lista de movimentações no estilo de app de banco: agrupada por dia, com avatar, título, subtítulo e valor. */
export function MovementList({ items, masked, emptyText, expandedId, onToggle, renderEditor, income }: {
  items: MovementItem[]; masked: boolean; emptyText: string;
  /** Entradas (ex.: pagamentos): valor em verde com "+". */
  income?: boolean;
  /** Linha aberta para edição (toque na linha). Sem onToggle, a lista é só de leitura. */
  expandedId?: string | null; onToggle?: (id: string) => void; renderEditor?: (id: string) => ReactNode;
}) {
  if (items.length === 0) return <div className="mv-empty">{emptyText}</div>;
  const groups: { date: string; rows: MovementItem[] }[] = [];
  for (const it of items) {
    const last = groups[groups.length - 1];
    if (last && last.date === it.date) last.rows.push(it);
    else groups.push({ date: it.date, rows: [it] });
  }
  return (
    <div className="mv-list">
      {groups.map(g => (
        <section key={g.date || 'sem-data'} className="mv-group" aria-label={dayLabel(g.date)}>
          <h4 className="mv-day">{dayLabel(g.date)}</h4>
          {g.rows.map(r => {
            const title = r.title.trim() || 'Sem descrição';
            const ownerName = r.owner?.name?.trim() || '';
            const semDono = !r.owner;
            const letter = semDono ? '?' : ownerName.charAt(0).toUpperCase();
            const color = semDono ? 'var(--warning)' : `var(--p${r.owner!.idx % 10})`;
            const content = (
              <>
                <span className={`mv-avatar${semDono ? ' mv-avatar--none' : ''}`} role="img" aria-label={ownerName ? `Gasto de ${ownerName}` : 'Sem perfil'} title={ownerName || undefined} style={{ color }}>
                  {letter}
                </span>
                <span className="mv-text">
                  <span className="mv-title">{title}</span>
                  <span className="mv-sub">{r.subtitle}</span>
                </span>
                <span className={`mv-amount${income ? ' mv-amount--in' : ''}`}>{masked ? 'R$ ••••' : `${income ? '+' : '-'} ${fmtMoney(Math.abs(r.value), false)}`}</span>
              </>
            );
            if (!onToggle) return <div key={r.id} className="mv-row">{content}</div>;
            const open = expandedId === r.id;
            return (
              <div key={r.id} className={`mv-item${open ? ' open' : ''}`}>
                <button type="button" className="mv-row mv-row--btn" aria-expanded={open} onClick={() => onToggle(r.id)}>
                  {content}
                  <span className={`mv-chev${open ? ' open' : ''}`} aria-hidden="true"><FinanceIcon name="chevron" size={18} /></span>
                </button>
                {open && renderEditor ? <div className="mv-editor">{renderEditor(r.id)}</div> : null}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

/** Campos de edição que abrem dentro da própria linha. As alterações já são gravadas ao digitar. */
export function RowEditor({ profileLabel = 'Perfil', description, value, date, category, categories, parcelas, profiles, profileIdx, onChange, onDelete, onClose }: {
  profileLabel?: string; description: string; value: number; date: string; category: string | null; categories: string[];
  parcelas?: string; profiles: ActiveProfileInfo[]; profileIdx: number | null;
  onChange: (field: 'name' | 'value' | 'date' | 'category' | 'parcelas' | 'profileIdx', v: string | number | null) => void;
  onDelete: () => void; onClose: () => void;
}) {
  return (
    <div className="mv-form">
      <label className="mv-field"><span>Descrição</span>
        <input type="text" value={description} placeholder="Descrição da despesa..." onChange={e => onChange('name', e.target.value)} />
      </label>
      <div className="mv-two">
        <div className="mv-field"><span>Valor</span>
          <NumericInput value={value} onValueChange={v => onChange('value', Number(v) || 0)} placeholder="0,00" emptyWhenZero ariaLabel="Valor" style={{ width: '100%' }} />
        </div>
        <label className="mv-field"><span>Data</span>
          <input type="date" value={date} onChange={e => onChange('date', e.target.value)} />
        </label>
      </div>
      <div className="mv-two">
        {categories.length > 0 && (
          <label className="mv-field"><span>Categoria</span>
            <select value={category || ''} onChange={e => onChange('category', e.target.value || null)}>
              <option value="">Sem categoria</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        )}
        {parcelas !== undefined && (
          <label className="mv-field"><span>Parcela</span>
            <input type="text" value={parcelas} placeholder="1/1" onChange={e => onChange('parcelas', e.target.value)} />
          </label>
        )}
      </div>
      <div className="mv-field"><span>{profileLabel}</span>
        <ProfileChips profiles={profiles} selectedIdx={profileIdx} onChange={p => onChange('profileIdx', p)} />
      </div>
      <div className="mv-actions">
        <button type="button" className="mv-del" onClick={onDelete}>Excluir</button>
        <button type="button" className="mv-done" onClick={onClose}>Concluir</button>
      </div>
    </div>
  );
}

/** Aviso em listas fechadas: quantas compras ainda não têm perfil. Toque abre a lista. */
export function SemPerfilAviso({ n, onOpen }: { n: number; onOpen?: () => void }) {
  if (n <= 0) return null;
  const texto = `${n} ${n === 1 ? 'compra sem perfil' : 'compras sem perfil'}`;
  return (
    <button type="button" className="sp-aviso" onClick={onOpen} aria-label={`${texto}. Abrir para atribuir`}>
      <span className="sp-aviso__q" aria-hidden="true">?</span>
      <span className="sp-aviso__t">{texto}</span>
      <span className="sp-aviso__a">Ver</span>
    </button>
  );
}
