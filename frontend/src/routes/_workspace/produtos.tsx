import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpDown, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel, StatusBadge, selectCls } from "@/components/app/ui-bits";
import { ProductDialog } from "@/components/app/ProductDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { actions, useStore } from "@/lib/store";
import { brl, statusOf, type Product } from "@/lib/stock-logic";

type SortKey = "nome" | "qty" | "price" | "valor";
export const Route = createFileRoute("/_workspace/produtos")({
  validateSearch: (s: Record<string, unknown>): { status?: string } => (typeof s["status"] === "string" ? { status: s["status"] } : {}),
  head: () => ({
    meta: [
      { title: "Produtos – SmartStock" },
      { name: "description", content: "Cadastre, edite e acompanhe o status de cada produto do estoque." },
      { property: "og:title", content: "Produtos – SmartStock" },
      { property: "og:description", content: "Cadastre, edite e acompanhe o status de cada produto do estoque." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Produtos,
});

function Produtos() {
  const { data } = useStore();
  const search = Route.useSearch();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState(search.status ?? "");
  const [sort, setSort] = useState<{ k: SortKey; asc: boolean }>({ k: "nome", asc: true });
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const cats = useMemo(() => [...new Set(data.products.map((p) => p.cat))].sort(), [data.products]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const val = (p: Product) => (sort.k === "valor" ? p.qty * p.price : p[sort.k]);
    return data.products
      .filter((p) => !term || p.nome.toLowerCase().includes(term) || p.cat.toLowerCase().includes(term))
      .filter((p) => !cat || p.cat === cat)
      .filter((p) => !status || (status === "alerta" ? statusOf(p) !== "normal" : statusOf(p) === status))
      .sort((a, b) => { const x = val(a), y = val(b); const c = typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y); return sort.asc ? c : -c; });
  }, [data.products, q, cat, status, sort]);

  const th = (k: SortKey, label: string, right = false) => (
    <th className={`px-4 py-3 font-medium ${right ? "text-right" : ""}`}>
      <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setSort({ k, asc: sort.k === k ? !sort.asc : true })}>{label}<ArrowUpDown className="size-3" /></button>
    </th>
  );

  return (
    <>
      <PageHeader eyebrow="Catálogo" title="Produtos" desc={`${data.products.length} produtos cadastrados`} actions={<Button className="h-10" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus />Novo produto</Button>} />
      <Panel className="p-0">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Buscar por nome ou categoria…" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 pl-9" /></div>
          <select aria-label="Categoria" className={selectCls} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Todas as categorias</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          <select aria-label="Status" className={selectCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos os status</option><option value="normal">Normal</option><option value="baixo">Estoque baixo</option><option value="zerado">Sem estoque</option><option value="alerta">Com alerta</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-muted-foreground"><tr className="border-b">{th("nome", "Produto")}<th className="px-4 py-3 font-medium">Categoria</th>{th("qty", "Qtd.", true)}{th("price", "Preço", true)}{th("valor", "Valor total", true)}<th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3" /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{p.nome}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.cat}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.qty} <span className="text-xs text-muted-foreground">/ mín {p.min}</span></td>
                  <td className="px-4 py-3 text-right tabular-nums">{brl(p.price)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{brl(p.qty * p.price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={statusOf(p)} /></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" aria-label={`Editar ${p.nome}`} onClick={() => { setEditing(p); setFormOpen(true); }}><Pencil /></Button>
                    <Button variant="ghost" size="icon" aria-label={`Excluir ${p.nome}`} className="text-destructive" onClick={() => setToDelete(p)}><Trash2 /></Button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">Nenhum produto encontrado com esses filtros.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
      <ProductDialog open={formOpen} onOpenChange={setFormOpen} product={editing} categories={cats} />
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Excluir produto?</AlertDialogTitle><AlertDialogDescription>“{toDelete?.nome}” será removido permanentemente.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={async () => { if (toDelete) { await actions.deleteProduct(toDelete.id); toast.success("Produto excluído"); } }}>Excluir</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
