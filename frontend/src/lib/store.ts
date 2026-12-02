import { useSyncExternalStore } from "react";
import { applyMove, validateMove, type Config, type Move, type Product, type StockState } from "./stock-logic";

const KEY = "smartstock:data:v1";
/** Base da API REST. Vazio = mesma origem (em dev o Vite faz proxy de /api para o back-end). */
const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? "").replace(/\/$/, "");
const day = 86400000;

export function demoState(): StockState {
  const now = Date.now();
  const products: Product[] = [
    { id: "p1", nome: "Notebook Dell Inspiron 15", cat: "Eletrônicos", qty: 12, min: 5, price: 3899.9 },
    { id: "p2", nome: "Mouse sem fio Logitech M280", cat: "Periféricos", qty: 4, min: 10, price: 89.9 },
    { id: "p3", nome: "Monitor LG 24\" Full HD", cat: "Eletrônicos", qty: 0, min: 3, price: 899 },
    { id: "p4", nome: "Cadeira ergonômica Flex", cat: "Mobiliário", qty: 7, min: 2, price: 1290 },
    { id: "p5", nome: "Papel A4 Chamex (resma)", cat: "Escritório", qty: 180, min: 40, price: 27.5 },
    { id: "p6", nome: "Teclado mecânico Redragon", cat: "Periféricos", qty: 3, min: 6, price: 249.9 },
    { id: "p7", nome: "Cabo HDMI 2m", cat: "Periféricos", qty: 38, min: 15, price: 34.9 },
    { id: "p8", nome: "Mesa de escritório 120cm", cat: "Mobiliário", qty: 0, min: 1, price: 749 },
  ];
  const raw: [string, "in" | "out", number, number][] = [
    ["p1", "in", 10, 6], ["p5", "out", 40, 6], ["p2", "out", 8, 5], ["p7", "in", 20, 5], ["p3", "out", 3, 4],
    ["p6", "out", 4, 3], ["p4", "in", 5, 3], ["p5", "in", 100, 2], ["p1", "out", 3, 2], ["p8", "out", 2, 1],
    ["p2", "in", 6, 1], ["p7", "out", 7, 0], ["p6", "out", 2, 0], ["p1", "out", 2, 0],
  ];
  const moves: Move[] = raw.map(([pid, tipo, qty, d], i) => ({ id: `m${i + 1}`, pid, tipo, qty, date: new Date(now - d * day - i * 3600000).toISOString() }));
  return { products, moves, cfg: { empresa: "Acme Tecnologia", cnpj: "12.345.678/0001-90", email: "estoque@acme.com.br", moeda: "BRL", alertaPadrao: 5 } };
}

type Snapshot = { data: StockState; online: boolean; ready: boolean };
const blankState: StockState = { products: [], moves: [], cfg: { empresa: "SmartStock", cnpj: "", email: "", moeda: "BRL", alertaPadrao: 5 } };
let snap: Snapshot = { data: blankState, online: false, ready: false };
const listeners = new Set<() => void>();
const set = (s: Partial<Snapshot>) => { snap = { ...snap, ...s }; listeners.forEach((l) => l()); };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(snap.data)); } catch { /* ignore */ } };
const uid = () => Math.random().toString(36).slice(2, 10);

function normalize(raw: unknown): StockState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r["products"])) return null;
  const products = (r["products"] as Record<string, unknown>[]).map((p) => ({
    id: String(p["id"]), nome: String(p["nome"] ?? ""), cat: String(p["cat"] ?? "Geral"),
    qty: Number(p["qty"] ?? 0), min: Number(p["min"] ?? 0), price: Number(p["price"] ?? 0),
    descricao: String(p["descricao"] ?? ""),
  }));
  const moves = (Array.isArray(r["moves"]) ? (r["moves"] as Record<string, unknown>[]) : []).map((m) => ({
    id: String(m["id"] ?? uid()), pid: String(m["pid"]), tipo: m["tipo"] === "out" ? ("out" as const) : ("in" as const),
    qty: Number(m["qty"] ?? 0), obs: m["obs"] ? String(m["obs"]) : "", date: String(m["date"] ?? m["ts"] ?? m["created_at"] ?? new Date().toISOString()),
  }));
  return { products, moves, cfg: cfgFromApi(r["cfg"]) };
}

/** O back-end guarda a config como { company, cnpj, email, defMin, alerts }; o front usa { empresa, cnpj, email, moeda, alertaPadrao }. */
let serverAlerts = true;
function cfgFromApi(raw: unknown): Config {
  const base = demoState().cfg;
  if (!raw || typeof raw !== "object") return base;
  const c = raw as Record<string, unknown>;
  if (typeof c["alerts"] === "boolean") serverAlerts = c["alerts"];
  return {
    empresa: String(c["empresa"] ?? c["company"] ?? base.empresa),
    cnpj: String(c["cnpj"] ?? base.cnpj),
    email: String(c["email"] ?? base.email),
    moeda: String(c["moeda"] ?? base.moeda),
    alertaPadrao: Number(c["alertaPadrao"] ?? c["defMin"] ?? base.alertaPadrao),
  };
}
const cfgToApi = (c: Config) => ({ company: c.empresa, cnpj: c.cnpj, email: c.email, defMin: c.alertaPadrao, alerts: serverAlerts });

async function api(method: string, path: string, body?: unknown): Promise<unknown> {
  const res = await fetch(API_BASE + path, { method, headers: { "Content-Type": "application/json" }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  if (!res.ok) throw new Error(`API ${res.status}`);
  if (res.status === 204) return null;
  if (!(res.headers.get("content-type") ?? "").includes("json")) throw new Error("API indisponível");
  return res.json();
}

async function refresh(): Promise<boolean> {
  try {
    const s = normalize(await api("GET", "/api/state"));
    if (!s) throw new Error("invalid");
    set({ data: s, online: true, ready: true });
    persist();
    return true;
  } catch {
    return false;
  }
}

let started = false;
export function initStore() {
  if (started || typeof window === "undefined") return;
  started = true;
  set({ data: demoState() });
  try {
    const saved = normalize(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    if (saved) set({ data: saved });
  } catch { /* ignore */ }
  void refresh().then((ok) => { if (!ok) { set({ online: false, ready: true }); persist(); } });
}

/** Tries the REST API first; on failure applies the change locally. */
async function mutate(remote: () => Promise<unknown>, local: (d: StockState) => StockState) {
  if (snap.online) {
    try { await remote(); if (!(await refresh())) { set({ data: local(snap.data), online: false }); persist(); } return; } catch (err) {
      if (err instanceof Error && /API (400|401|403|409|422)/.test(err.message)) throw new Error("Operação recusada pelo servidor. Confira os dados e o acesso.");
    }
    set({ online: false });
  }
  set({ data: local(snap.data) });
  persist();
}

export const actions = {
  addProduct: (p: Omit<Product, "id">) =>
    mutate(() => api("POST", "/api/produtos", p), (d) => ({ ...d, products: [...d.products, { ...p, id: uid() }] })),
  updateProduct: (id: string, p: Omit<Product, "id">) =>
    mutate(() => api("PUT", `/api/produtos/${encodeURIComponent(id)}`, p), (d) => ({ ...d, products: d.products.map((x) => (x.id === id ? { ...p, id } : x)) })),
  deleteProduct: (id: string) =>
    mutate(() => api("DELETE", `/api/produtos/${encodeURIComponent(id)}`), (d) => ({ ...d, products: d.products.filter((x) => x.id !== id) })),
  addMove: async (pid: string, tipo: "in" | "out", qty: number, obs = "") => {
    const err = validateMove(snap.data.products.find((p) => p.id === pid), tipo, qty);
    if (err) throw new Error(err);
    await mutate(() => api("POST", "/api/movimentacoes", { pid, tipo, qty, ...(obs.trim() ? { obs: obs.trim() } : {}) }), (d) => ({
      ...d, products: applyMove(d.products, pid, tipo, qty),
      moves: [...d.moves, { id: uid(), pid, tipo, qty, obs: obs.trim(), date: new Date().toISOString() }],
    }));
  },
  saveConfig: (cfg: Config) => mutate(() => api("PUT", "/api/config", cfgToApi(cfg)), (d) => ({ ...d, cfg })),
  reset: () => mutate(() => api("POST", "/api/reset"), () => demoState()),
  retry: refresh,
};

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
const serverSnap = { data: blankState, online: false, ready: false };
export function useStore(): Snapshot {
  return useSyncExternalStore(subscribe, () => snap, () => serverSnap);
}
