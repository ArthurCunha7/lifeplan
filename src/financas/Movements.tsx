import { fmtMoney } from './FinanceIcons';

export interface MovementItem {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  value: number;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function dayLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return 'Sem data';
  const sameYear = Number(m[1]) === new Date().getFullYear();
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]}${sameYear ? '' : ' de ' + m[1]}`;
}

function hue(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

/** Lista de movimentações no estilo de app de banco: agrupada por dia, com avatar, título, subtítulo e valor. */
export function MovementList({ items, masked, emptyText }: { items: MovementItem[]; masked: boolean; emptyText: string }) {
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
            return (
              <div key={r.id} className="mv-row">
                <span className="mv-avatar" aria-hidden="true" style={{ color: `hsl(${hue(title)} 85% 78%)` }}>
                  {title.charAt(0).toUpperCase()}
                </span>
                <span className="mv-text">
                  <span className="mv-title">{title}</span>
                  <span className="mv-sub">{r.subtitle}</span>
                </span>
                <span className="mv-amount">{masked ? 'R$ ••••' : `- ${fmtMoney(Math.abs(r.value), false)}`}</span>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
