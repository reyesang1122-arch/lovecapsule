import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface Scope {
  f_visit: number;
  f_play: number;
  f_collection: number;
  f_xinyu: number;
  visits: number;
  pulls: number;
  draws: number;
  collection_views: number;
  xinyu_clicks: number;
  share_clicks: number;
}

interface Acc {
  visit: Set<string>;
  play: Set<string>;
  coll: Set<string>;
  xinyu: Set<string>;
  visits: number;
  pulls: number;
  draws: number;
  collection_views: number;
  xinyu_clicks: number;
  share_clicks: number;
}

const newAcc = (): Acc => ({
  visit: new Set(),
  play: new Set(),
  coll: new Set(),
  xinyu: new Set(),
  visits: 0,
  pulls: 0,
  draws: 0,
  collection_views: 0,
  xinyu_clicks: 0,
  share_clicks: 0,
});

function toScope(a: Acc): Scope {
  return {
    f_visit: a.visit.size,
    f_play: a.play.size,
    f_collection: a.coll.size,
    f_xinyu: a.xinyu.size,
    visits: a.visits,
    pulls: a.pulls,
    draws: a.draws,
    collection_views: a.collection_views,
    xinyu_clicks: a.xinyu_clicks,
    share_clicks: a.share_clicks,
  };
}

interface Row {
  session_id: string | null;
  event_name: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

function apply(a: Acc, r: Row) {
  const sid = r.session_id ?? "anon";
  switch (r.event_name) {
    case "landing_view":
      a.visits++;
      a.visit.add(sid);
      break;
    case "test_completed": {
      a.pulls++;
      const c = Number(r.metadata?.count ?? 1) || 1;
      a.draws += c;
      a.play.add(sid);
      break;
    }
    case "collection_view":
      a.collection_views++;
      a.coll.add(sid);
      break;
    case "xinyu_clicked":
      a.xinyu_clicks++;
      a.xinyu.add(sid);
      break;
    case "share_clicked":
      a.share_clicks++;
      break;
  }
}

// start-of-today in Malaysia (UTC+8) expressed as epoch ms
function malaysiaTodayStartMs(): number {
  const now = Date.now();
  const my = new Date(now + 8 * 3600 * 1000);
  return Date.UTC(my.getUTCFullYear(), my.getUTCMonth(), my.getUTCDate()) - 8 * 3600 * 1000;
}

export async function GET(req: NextRequest) {
  const pw = req.nextUrl.searchParams.get("pw") ?? "";
  const expected = process.env.DASHBOARD_PASSWORD || "angkoken06";
  if (pw !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 500 });
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  const total = newAcc();
  const today = newAcc();
  const todayStart = malaysiaTodayStartMs();

  const pageSize = 1000;
  let from = 0;
  // paginate through all rows (service role bypasses RLS)
  for (let guard = 0; guard < 500; guard++) {
    const { data, error } = await supabase
      .from("event_logs")
      .select("session_id,event_name,metadata,created_at")
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const rows = (data ?? []) as Row[];
    for (const r of rows) {
      apply(total, r);
      if (new Date(r.created_at).getTime() >= todayStart) apply(today, r);
    }
    if (rows.length < pageSize) break;
    from += pageSize;
  }

  return NextResponse.json({ total: toScope(total), today: toScope(today) });
}
