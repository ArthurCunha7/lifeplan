// Função "lembretes-peso": roda 1 vez por dia (agendada, sugestão 20h de Brasília = 23:00 UTC) e cria:
//  - o lembrete "Hora de registrar o peso" para quem ainda não pesou hoje;
//  - no último dia do mês, o aviso "Seu resumo de peso de <mês> está pronto" (no lugar do lembrete).
// Só vale para quem ativou o push (tem aparelho cadastrado) e registrou o peso nos últimos 45 dias,
// para não incomodar quem não usa o recurso. O aviso criado aqui dispara o "enviar-push" pelo
// mesmo Database Webhook (INSERT em notifications). A chave anti-duplicidade evita avisar duas vezes.
//
// Preferências em profiles: weight_reminder_daily e weight_summary_monthly (padrão: ligadas).
// Requer a migration de supabase-schema.sql (seção 1). Sem as colunas, responde erro 500 com o motivo.
//
// Agendamento (SQL Editor, depois de "supabase functions deploy lembretes-peso"):
//   select cron.schedule('lembretes-peso', '0 23 * * *', $$
//     select net.http_post(
//       url := 'https://<PROJETO>.supabase.co/functions/v1/lembretes-peso',
//       headers := jsonb_build_object('x-webhook-secret', '<WEBHOOK_SECRET>', 'Content-Type', 'application/json'));
//   $$);
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { avisosPeso, JANELA_ATIVO_DIAS, mesDe } from "../_shared/lembretesPeso.js";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SECRET = Deno.env.get("WEBHOOK_SECRET") ?? "";
const supa = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// "hoje" no horário de Brasília (UTC-3, sem horário de verão)
const brasilia = (offsetDias = 0) => new Date(Date.now() - 3 * 3600 * 1000 - offsetDias * 86400000).toISOString().slice(0, 10);

// Lote pequeno de propósito: o PostgREST devolve no máximo 1000 linhas por consulta e cada pessoa
// pode ter até 46 registros na janela (20 x 46 = 920).
const LOTE = 20;

Deno.serve(async (req) => {
  if (!SECRET || req.headers.get("x-webhook-secret") !== SECRET) return json({ error: "forbidden" }, 403);
  const hoje = brasilia();
  const desde = brasilia(JANELA_ATIVO_DIAS);
  const inicioMes = mesDe(hoje) + "-01";

  const { data: subs, error: e1 } = await supa.from("push_subscriptions").select("user_id");
  if (e1) return json({ error: e1.message }, 500);
  const users = [...new Set((subs ?? []).map((s: any) => s.user_id))];

  let criados = 0, analisados = 0;
  for (let i = 0; i < users.length; i += LOTE) {
    const lote = users.slice(i, i + LOTE);
    const [prefs, pesos] = await Promise.all([
      supa.from("profiles").select("id, weight_reminder_daily, weight_summary_monthly").in("id", lote),
      supa.from("body_metrics").select("user_id, recorded_at").in("user_id", lote)
        .not("weight_kg", "is", null).gte("recorded_at", desde).lte("recorded_at", hoje),
    ]);
    if (prefs.error) return json({ error: prefs.error.message, dica: "rode a migration de supabase-schema.sql (seção 1)" }, 500);
    if (pesos.error) { console.error(pesos.error.message); continue; }

    const porUser = new Map<string, string[]>();
    (pesos.data ?? []).forEach((r: any) => {
      const d = String(r.recorded_at).slice(0, 10);
      porUser.set(r.user_id, [...(porUser.get(r.user_id) ?? []), d]);
    });
    const prefDe = new Map<string, any>((prefs.data ?? []).map((p: any) => [p.id, p]));

    const usuarios = lote.map((id) => {
      const datas = porUser.get(id) ?? [];
      const p = prefDe.get(id);
      return {
        user_id: id,
        daily: p?.weight_reminder_daily ?? true,
        monthly: p?.weight_summary_monthly ?? true,
        ultimoPeso: datas.length ? datas.reduce((a, b) => (a > b ? a : b)) : null,
        pesouHoje: datas.includes(hoje),
        registrosNoMes: new Set(datas.filter((d) => d >= inicioMes)).size,
      };
    });
    analisados += usuarios.length;

    const novos = avisosPeso({ hoje, usuarios });
    if (novos.length) {
      const { data: inseridos, error: e2 } = await supa.from("notifications")
        .upsert(novos, { onConflict: "user_id,dedupe_key", ignoreDuplicates: true }).select("id");
      if (e2) console.error(e2.message); else criados += inseridos?.length ?? 0;
    }
  }
  return json({ ok: true, hoje, usuarios: analisados, avisos_criados: criados });
});
