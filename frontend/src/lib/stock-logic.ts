export type Product = { id: string; nome: string; cat: string; qty: number; min: number; price: number; descricao?: string };
export type Move = { id: string; pid: string; tipo: "in" | "out"; qty: number; date: string; obs?: string };
export type Config = { empresa: string; cnpj: string; email: string; moeda: string; alertaPadrao: number };
export type StockState = { products: Product[]; moves: Move[]; cfg: Config };
export type Status = "normal" | "baixo" | "zerado";

export const STATUS_LABEL: Record<Status, string> = { normal: "Normal", baixo: "Estoque baixo", zerado: "Sem estoque" };

export function statusOf(p: Pick<Product, "qty" | "min">): Status {
  if (p.qty <= 0) return "zerado";
  if (p.qty <= p.min) return "baixo";
  return "normal";
}

/** Returns an error message when the movement is not allowed, otherwise null. */
export function validateMove(p: Product | undefined, tipo: "in" | "out", qty: number): string | null {
  if (!p) return "Selecione um produto.";
  if (!Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) return "Informe uma quantidade inteira maior que zero.";
  if (tipo === "out" && qty > p.qty) return `Saída maior que o saldo atual (${p.qty} un.).`;
  return null;
}

export function applyMove(products: Product[], pid: string, tipo: "in" | "out", qty: number): Product[] {
  return products.map((p) => (p.id === pid ? { ...p, qty: tipo === "in" ? p.qty + qty : p.qty - qty } : p));
}

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function toCSV(rows: (string | number)[][]): string {
  return rows
    .map((r) => r.map((c) => { const s = String(c); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(";"))
    .join("\n");
}
