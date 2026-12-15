// Lógica dos avisos de peso (lembrete diário e resumo de fim de mês). JavaScript puro, sem
// dependências: fonte única usada pela Edge Function agendada "lembretes-peso" e pelo app React
// (que reexporta este arquivo em src/lembretesPeso.ts) para os testes.
//
// As datas são sempre texto "AAAA-MM-DD" (para a função, o dia de Brasília).
// Os textos dos avisos nunca levam o peso em si, só convites e títulos.

export const MIN_REGISTROS_RESUMO = 6;  // igual a MIN_REGISTROS de src/peso/weightInsights.ts (o teste confere)
export const JANELA_ATIVO_DIAS = 45;    // só lembra quem registrou o peso nos últimos 45 dias

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const partes = (s) => String(s).split('-').map(Number);
const diasNoMes = (ano, mes) => new Date(Date.UTC(ano, mes, 0)).getUTCDate(); // mes: 1..12
const dias = (iso) => { const [a, m, d] = partes(iso); return Date.UTC(a, m - 1, d) / 86400000; };

export function ehUltimoDiaDoMes(hojeISO) {
  const [a, m, d] = partes(hojeISO);
  return d === diasNoMes(a, m);
}

export const mesDe = (hojeISO) => String(hojeISO).slice(0, 7);
export function nomeDoMes(hojeISO) {
  const [a, m] = partes(hojeISO);
  return MESES[m - 1] + ' de ' + a;
}

/**
 * Decide quais avisos criar hoje.
 * usuarios: [{ user_id, daily, monthly, ultimoPeso, pesouHoje, registrosNoMes }]
 *   daily/monthly: preferências (false = desligado); ultimoPeso: AAAA-MM-DD do último registro ou null.
 * Regras:
 *  - só usuários que registraram peso nos últimos JANELA_ATIVO_DIAS dias;
 *  - no último dia do mês, quem tem registros suficientes recebe o resumo do mês (e NÃO o lembrete diário);
 *  - nos demais dias, o lembrete diário só vai para quem ainda não pesou hoje.
 */
export function avisosPeso({ hoje, usuarios }) {
  const out = [];
  const ultimoDia = ehUltimoDiaDoMes(hoje);
  for (const u of usuarios || []) {
    if (!u || !u.user_id || !u.ultimoPeso) continue;
    const atras = dias(hoje) - dias(u.ultimoPeso);
    if (atras < 0 || atras > JANELA_ATIVO_DIAS) continue;

    if (ultimoDia && u.monthly !== false && (u.registrosNoMes || 0) >= MIN_REGISTROS_RESUMO) {
      out.push({
        user_id: u.user_id,
        kind: 'resumo_peso',
        title: 'Seu resumo de peso de ' + MESES[partes(hoje)[1] - 1] + ' está pronto',
        body: u.pesouHoje
          ? 'Veja como o peso, a dieta e os treinos se relacionaram neste mês.'
          : 'Registre o peso de hoje para fechar o mês e veja o resumo no Início.',
        data: { mes: mesDe(hoje) },
        dedupe_key: 'peso-mes:' + mesDe(hoje),
      });
      continue;
    }
    if (u.daily !== false && !u.pesouHoje) {
      out.push({
        user_id: u.user_id,
        kind: 'peso',
        title: 'Hora de registrar o peso',
        body: 'Leva alguns segundos e deixa o resumo do mês mais preciso.',
        data: { dia: hoje },
        dedupe_key: 'peso-dia:' + hoje,
      });
    }
  }
  return out;
}
