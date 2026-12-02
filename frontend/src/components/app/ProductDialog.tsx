import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actions } from "@/lib/store";
import type { Product } from "@/lib/stock-logic";

const schema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(120, "Máximo de 120 caracteres"),
  cat: z.string().trim().min(2, "Informe a categoria").max(60),
  descricao: z.string().trim().max(500, "Máximo de 500 caracteres"),
  qty: z.coerce.number().int("Use números inteiros").min(0, "Não pode ser negativo"),
  min: z.coerce.number().int("Use números inteiros").min(0, "Não pode ser negativo"),
  price: z.coerce.number().min(0, "Não pode ser negativo").max(10_000_000),
});

type Form = Record<"nome" | "cat" | "descricao" | "qty" | "min" | "price", string>;
const empty: Form = { nome: "", cat: "", descricao: "", qty: "0", min: "5", price: "0" };

export function ProductDialog({ open, onOpenChange, product, categories }: { open: boolean; onOpenChange: (o: boolean) => void; product: Product | null; categories: string[] }) {
  const [f, setF] = useState<Form>(empty);
  const [errs, setErrs] = useState<Partial<Form>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) { setErrs({}); setF(product ? { nome: product.nome, cat: product.cat, descricao: product.descricao ?? "", qty: String(product.qty), min: String(product.min), price: String(product.price) } : empty); }
  }, [open, product]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) {
      const out: Partial<Form> = {};
      for (const i of r.error.issues) { const k = i.path[0] as keyof Form; out[k] ??= i.message; }
      return setErrs(out);
    }
    setBusy(true);
    try {
      if (product) await actions.updateProduct(product.id, r.data); else await actions.addProduct(r.data);
      toast.success(product ? "Produto atualizado" : "Produto cadastrado");
      onOpenChange(false);
    } finally { setBusy(false); }
  };

  const field = (k: keyof Form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-2">
      <Label htmlFor={`pf-${k}`}>{label}</Label>
      <Input id={`pf-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...props} />
      {errs[k] && <p className="text-xs text-destructive">{errs[k]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{product ? "Editar produto" : "Novo produto"}</DialogTitle><DialogDescription>Preencha os dados do item de estoque.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {field("nome", "Nome do produto")}
          {field("cat", "Categoria", { list: "cats" })}
          {field("descricao", "Descrição (opcional)", { maxLength: 500 })}
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <div className="grid grid-cols-3 gap-3">
            {field("qty", "Quantidade", { type: "number", min: 0 })}
            {field("min", "Mínimo", { type: "number", min: 0 })}
            {field("price", "Preço (R$)", { type: "number", min: 0, step: "0.01" })}
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit" disabled={busy}>{product ? "Salvar alterações" : "Cadastrar produto"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
