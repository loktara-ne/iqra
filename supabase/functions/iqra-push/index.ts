// Iqra – fonction « iqra-push » : envoie les notifications (même application fermée).
// À déployer dans Supabase : Edge Functions > Deploy a new function > Via Editor, nom « iqra-push »,
// puis DÉSACTIVER « Verify JWT » (Enforce JWT verification) dans ses réglages.
// Aucun secret à saisir : la fonction utilise les variables fournies par Supabase.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const APP = "https://loktara-ne.github.io/iqra/";
const NAMES: string[] = ["Al Fâtiha", "Al Baqarah", "Al 'Imran", "An Nisâ'", "Al Mâ'idah", "Al An'am", "Al A'raf", "Al Anfâl", "At Tawbah", "Yûnus", "Hûd", "Yûsuf", "Ar Ra'd", "Ibrâhîm", "Al Hijr", "An Nahl", "Al Isrâ'", "Al Kahf", "Maryam", "Tâ Hâ", "Al Anbiyâ'", "Al Hajj", "Al Mu'minûn", "An Nûr", "Al Furqân", "Ash Shu'arâ'", "An Naml", "Al Qasas", "Al 'Ankabût", "Ar Rûm", "Luqmân", "As Sajdah", "Al Ahzâb", "Saba'", "Fâtir", "Yâ Sîn", "As Sâffât", "Sâd", "Az Zumar", "Ghâfir", "Fussilat", "Ash Shûrâ", "Az Zukhruf", "Ad Dukhân", "Al Jâthiyah", "Al Ahqâf", "Muhammad", "Al Fath", "Al Hujurât", "Qâf", "Adh Dhâriyât", "At Tûr", "An Najm", "Al Qamar", "Ar Rahmân", "Al Wâqi'ah", "Al Hadîd", "Al Mujâdalah", "Al Hashr", "Al Mumtahanah", "As Saff", "Al Jumu'ah", "Al Munâfiqûn", "At Taghâbun", "At Talâq", "At Tahrîm", "Al Mulk", "Al Qalam", "Al Hâqqah", "Al Ma'ârij", "Nûh", "Al Jinn", "Al Muzzammil", "Al Muddaththir", "Al Qiyâmah", "Al Insân", "Al Mursalât", "An Naba'", "An Nâzi'ât", "'Abasa", "At Takwîr", "Al Infitâr", "Al Mutaffifîn", "Al Inshiqâq", "Al Burûj", "At Târiq", "Al A'lâ", "Al Ghâshiyah", "Al Fajr", "Al Balad", "Ash Shams", "Al Layl", "Ad Duhâ", "Ash Sharh", "At Tîn", "Al 'Alaq", "Al Qadr", "Al Bayyinah", "Az Zalzalah", "Al 'Âdiyât", "Al Qâri'ah", "At Takâthur", "Al 'Asr", "Al Humazah", "Al Fîl", "Quraysh", "Al Mâ'ûn", "Al Kawthar", "Al Kâfirûn", "An Nasr", "Al Masad", "Al Ikhlâs", "Al Falaq", "An Nâs"];
const VOD: [number, number, string][] = [[2,152,"Souvenez-vous de Moi, Je Me souviendrai de vous. Soyez-Moi reconnaissants et ne soyez pas ingrats."],[2,153,"Ô vous qui croyez, cherchez secours dans la patience et la prière. Allah est avec les patients."],[2,156,"Ceux qui disent, quand un malheur les touche : « Nous sommes à Allah, et c'est vers Lui que nous retournerons. »"],[2,186,"Quand Mes serviteurs t'interrogent sur Moi, Je suis tout proche : Je réponds à l'appel de celui qui M'invoque quand il M'invoque. Qu'ils répondent donc à Mon appel et croient en Moi, afin d'être bien guidés."],[2,201,"Notre Seigneur, accorde-nous le bien ici-bas et le bien dans l'au-delà, et protège-nous du châtiment du Feu."],[3,8,"Notre Seigneur, ne laisse pas dévier nos cœurs après nous avoir guidés, et accorde-nous Ta miséricorde : c'est Toi le Grand Donateur."],[3,139,"Ne faiblissez pas et ne vous attristez pas : vous serez les plus élevés, si vous êtes croyants."],[7,23,"Ils dirent : « Notre Seigneur, nous nous sommes fait du tort à nous-mêmes. Si Tu ne nous pardonnes pas et ne nous fais pas miséricorde, nous serons parmi les perdants. »"],[13,28,"Ceux qui croient et dont les cœurs s'apaisent au rappel d'Allah. N'est-ce pas au rappel d'Allah que les cœurs s'apaisent ?"],[14,7,"Et lorsque votre Seigneur proclama : « Si vous êtes reconnaissants, Je vous donnerai davantage ; mais si vous êtes ingrats, Mon châtiment est sévère. »"],[16,128,"Allah est avec ceux qui Le craignent et ceux qui font le bien."],[17,24,"Abaisse pour eux, par miséricorde, l'aile de l'humilité, et dis : « Mon Seigneur, fais-leur miséricorde comme ils m'ont élevé quand j'étais petit. »"],[18,10,"Quand les jeunes gens se réfugièrent dans la caverne, ils dirent : « Notre Seigneur, accorde-nous de Ta part une miséricorde, et assure-nous la droiture dans notre affaire. »"],[20,25,"Moïse dit : « Mon Seigneur, ouvre-moi ma poitrine, »"],[25,74,"Et ceux qui disent : « Notre Seigneur, donne-nous, de nos épouses et de nos descendants, la joie des yeux, et fais de nous un modèle pour les pieux. »"],[29,69,"Ceux qui font des efforts pour Notre cause, Nous les guiderons sur Nos chemins. Allah est avec ceux qui font le bien."],[33,41,"Ô vous qui croyez, souvenez-vous beaucoup d'Allah,"],[39,53,"Dis : « Ô Mes serviteurs qui avez commis des excès contre vous-mêmes, ne désespérez pas de la miséricorde d'Allah. Allah pardonne tous les péchés. C'est Lui le Pardonneur, le Très-Miséricordieux. »"],[40,60,"Votre Seigneur a dit : « Invoquez-Moi, Je vous répondrai. Ceux qui, par orgueil, refusent de M'adorer entreront en Enfer, humiliés. »"],[49,13,"Ô hommes, Nous vous avons créés d'un homme et d'une femme, et Nous avons fait de vous des peuples et des tribus pour que vous vous connaissiez. Le plus noble d'entre vous auprès d'Allah est le plus pieux. Allah sait tout et est parfaitement informé."],[93,5,"Ton Seigneur te donnera, et tu seras satisfait."],[94,6,"Oui, avec la difficulté vient une facilité."],[2,45,"Cherchez secours dans la patience et la prière. C'est certes une lourde tâche, sauf pour les humbles,"]];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

type Keys = { public_key: string; private_key: string; hook_secret: string };
let KEYS: Keys | null = null;
async function keys(): Promise<Keys> {
  if (KEYS?.public_key) return KEYS;
  let { data, error } = await SB.from("push_keys").select("public_key,private_key,hook_secret").eq("id", 1).single();
  if (error || !data) throw new Error("push_keys introuvable : exécutez le script SQL 9");
  if (!data.public_key) {
    const k = webpush.generateVAPIDKeys();
    await SB.from("push_keys").update({ public_key: k.publicKey, private_key: k.privateKey }).eq("id", 1).is("public_key", null);
    ({ data } = await SB.from("push_keys").select("public_key,private_key,hook_secret").eq("id", 1).single());
  }
  KEYS = data as Keys;
  webpush.setVapidDetails(APP, KEYS.public_key, KEYS.private_key);
  return KEYS;
}

type Sub = { endpoint: string; p256dh: string; auth: string; user_id: string };
async function send(subs: Sub[], msg: Record<string, unknown>) {
  await keys();
  let ok = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 6 * 3600, urgency: "normal" });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await SB.from("push_subs").delete().eq("endpoint", s.endpoint);
    }
  }));
  return ok;
}
const subsOf = async (users: string[], col: "grp" | "answers" | "verse") => {
  if (!users.length) return [] as Sub[];
  const { data } = await SB.from("push_subs").select("endpoint,p256dh,auth,user_id").in("user_id", users).eq(col, true);
  return (data || []) as Sub[];
};
const nick = async (id: string) => {
  const { data } = await SB.from("profiles").select("nick").eq("id", id).maybeSingle();
  return (data?.nick || "").trim() || "Un membre";
};
const partLabel = (unit: string, n: number) => unit === "hizb" ? `le hizb ${n}` : `${NAMES[n - 1]} (sourate ${n})`;

async function onPartRead(b: { group_id: string; n: number; user_id: string }) {
  const { data: g } = await SB.from("groups").select("id,name,unit").eq("id", b.group_id).maybeSingle();
  if (!g) return 0;
  const N = g.unit === "hizb" ? 60 : 114;
  const { count } = await SB.from("group_parts").select("hizb", { count: "exact", head: true }).eq("group_id", g.id).eq("status", "lu");
  const { data: mem } = await SB.from("group_members").select("user_id").eq("group_id", g.id);
  const all = (mem || []).map((m) => m.user_id as string);
  const who = await nick(b.user_id);
  if ((count || 0) >= N) {
    return send(await subsOf(all, "grp"), { title: `Khatma « ${g.name} » accomplie !`, body: `Les ${N} ${g.unit === "hizb" ? "hizb" : "sourates"} sont lues. Taqabbal Allah minnâ wa minkum.`, url: APP + "#khatma", tag: "k-" + g.id });
  }
  return send(await subsOf(all.filter((u) => u !== b.user_id), "grp"), { title: `Khatma « ${g.name} »`, body: `${who} a terminé ${partLabel(g.unit, b.n)} ✓ · ${count}/${N}`, url: APP + "#khatma", tag: "k-" + g.id });
}
async function onAssigned(b: { group_id: string; n: number; user_id: string }) {
  const { data: g } = await SB.from("groups").select("id,name,unit").eq("id", b.group_id).maybeSingle();
  if (!g) return 0;
  return send(await subsOf([b.user_id], "grp"), { title: "Une sourate pour vous", body: `« ${g.name} » : ${partLabel(g.unit, b.n)} vous a été attribuée.`, url: APP + "#khatma", tag: "a-" + g.id });
}
async function onAnswer(b: { question_id: string }) {
  const { data: q } = await SB.from("questions").select("user_id,answer").eq("id", b.question_id).maybeSingle();
  if (!q?.answer) return 0;
  const body = String(q.answer).replace(/\s+/g, " ").slice(0, 140);
  return send(await subsOf([q.user_id], "answers"), { title: "Le maître vous a répondu", body, url: APP + "#prof", tag: "q-" + b.question_id });
}

// Toutes les heures : verset du jour (à l'heure choisie), révisions dues, fin de khatma dans 2 jours
const localNow = (tz: number) => new Date(Date.now() + tz * 60000);
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const doy = (d: Date) => Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
async function onTick() {
  const { data: subs } = await SB.from("push_subs").select("endpoint,p256dh,auth,user_id,verse,grp,hour,tz_min,last_daily");
  let sent = 0;
  const due = (subs || []).filter((s) => {
    const L = localNow(s.tz_min);
    return L.getUTCHours() === s.hour && s.last_daily !== ymd(L);
  });
  if (!due.length) return 0;
  const users = [...new Set(due.map((s) => s.user_id as string))];
  // révisions du jour (programme de mémorisation enregistré dans user_state)
  const { data: states } = await SB.from("user_state").select("user_id,data").in("user_id", users);
  const cardsOf = new Map<string, { d: string }[]>();
  for (const r of states || []) {
    const cards = (r.data as { srs?: { cards?: Record<string, { d: string }> } })?.srs?.cards || {};
    cardsOf.set(r.user_id, Object.values(cards));
  }
  // groupes qui se terminent dans 2 jours et sourates encore « prises »
  const in2 = ymd(new Date(Date.now() + 2 * 864e5 + 3600e3));
  const { data: ending } = await SB.from("groups").select("id,name,unit,end_date").eq("end_date", in2);
  const pending = new Map<string, string[]>();
  for (const g of ending || []) {
    const { data: parts } = await SB.from("group_parts").select("hizb,user_id").eq("group_id", g.id).eq("status", "pris");
    for (const p of parts || []) {
      const k = p.user_id as string;
      pending.set(k, [...(pending.get(k) || []), `« ${g.name} » : ${partLabel(g.unit, p.hizb)}`]);
    }
  }
  for (const s of due) {
    const L = localNow(s.tz_min);
    const msgs: Record<string, unknown>[] = [];
    if (s.verse) {
      const [su, a, f] = VOD[doy(L) % VOD.length];
      const rv = (cardsOf.get(s.user_id) || []).filter((c) => c && c.d <= ymd(L)).length;
      msgs.push({ title: `Verset du jour · ${NAMES[su - 1]} ${su}:${a}`, body: f + (rv ? `\n🧠 ${rv} verset${rv > 1 ? "s" : ""} à réviser aujourd'hui.` : ""), url: APP + "#accueil", tag: "vod" });
    }
    const pend = s.grp ? pending.get(s.user_id) : undefined;
    if (pend?.length) msgs.push({ title: "Plus que 2 jours pour votre khatma", body: `Il vous reste à lire ${pend.slice(0, 3).join(" ; ")}${pend.length > 3 ? "…" : ""}`, url: APP + "#khatma", tag: "end" });
    for (const m of msgs) sent += await send([s as Sub], m);
    await SB.from("push_subs").update({ last_daily: ymd(L) }).eq("endpoint", s.endpoint);
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const k = await keys();
    if (req.method === "GET") return json({ publicKey: k.public_key });
    const body = await req.json().catch(() => ({}));
    if (body.type === "test") {
      // essai demandé depuis l'application par la personne connectée
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await SB.auth.getUser(token);
      if (!u?.user) return json({ error: "non connecté" }, 401);
      const { data } = await SB.from("push_subs").select("endpoint,p256dh,auth,user_id").eq("user_id", u.user.id);
      const n = await send((data || []) as Sub[], { title: "Iqra", body: "Les notifications marchent ✓ Vous les recevrez même application fermée.", url: APP, tag: "test" });
      return json({ sent: n });
    }
    if (req.headers.get("x-iqra-hook") !== k.hook_secret) return json({ error: "refusé" }, 401);
    let n = 0;
    if (body.type === "part_read") n = await onPartRead(body);
    else if (body.type === "part_assigned") n = await onAssigned(body);
    else if (body.type === "answer") n = await onAnswer(body);
    else if (body.type === "tick") n = await onTick();
    return json({ sent: n });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
