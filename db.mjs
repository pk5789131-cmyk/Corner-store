import { getStore } from "@netlify/blobs";
export const config = { path: "/api/db" };
const PRIV = ["orders", "feedback", "applications"];
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
export default async (req) => {
  if (req.method !== "POST") return J({ error: "method" }, 405);
  let b;
  try { b = await req.json(); } catch { return J({ error: "bad" }, 400); }
  const { op, path = "", data } = b;
  const pw = process.env.ADMIN_PASSWORD;
  const admin = !!pw && (req.headers.get("x-admin") || "") === pw;
  if (op === "auth") {
    if (!admin) await new Promise((r) => setTimeout(r, 1200));
    return J({ ok: admin });
  }
  const seg = String(path).split("/");
  if (seg.length > 2 || !seg.every((x) => /^[A-Za-z0-9_-]+$/.test(x))) return J({ error: "path" }, 400);
  if (!admin) {
    if (PRIV.includes(seg[0])) {
      if (!(["get", "set"].includes(op) && seg.length === 2 && seg[1].length >= 16)) return J({ error: "denied" }, 403);
    } else if (!["get", "list"].includes(op)) return J({ error: "denied" }, 403);
  }
  const store = getStore({ name: "shop", consistency: "strong" });
  if (op === "get") return J({ data: await store.get(path, { type: "json" }) });
  if (op === "set") {
    if (JSON.stringify(data ?? null).length > 50000) return J({ error: "large" }, 413);
    if (!admin && !(Array.isArray(data?.items) && data.items.length <= 20)) return J({ error: "bad" }, 400);
    await store.setJSON(path, data);
    return J({ ok: true });
  }
  if (op === "delete") { await store.delete(path); return J({ ok: true }); }
  if (op === "list") {
    const { blobs } = await store.list({ prefix: path + "/" });
    const docs = await Promise.all(blobs.map(async (x) => ({ id: x.key.slice(path.length + 1), data: await store.get(x.key, { type: "json" }) })));
    return J({ docs });
  }
  return J({ error: "op" }, 400);
};
