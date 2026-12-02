import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actions, useStore } from "@/lib/store";
import { validateMove } from "@/lib/stock-logic";
import { cn } from "@/lib/utils";
import { selectCls } from "./ui-bits";

export function MoveForm({ onDone, defaultPid }: { onDone?: () => void; defaultPid?: string }) {
  const { data } = useStore();
  const [pid, setPid] = useState(defaultPid ?? data.products[0]?.id ?? "");
  const [tipo, setTipo] = useState<"in" | "out">("in");
  const [qty, setQty] = useState("1");
  const [obs, setObs] = useState("");
  const [busy, setBusy] = useState(false);
  const product = data.products.find((p) => p.id === pid);
  const error = validateMove(product, tipo, Number(qty));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (error) { toast.error(error); return; }
    setBusy(true);
    try {
      await actions.addMove(pid, tipo, Number(qty), obs);
      toast.success(`${tipo === "in" ? "Entrada" : "Saída"} de ${qty} un. registrada`);
      setQty("1");
      setObs("");
      onDone?.();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Não foi possível registrar."); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        {(["in", "out"] as const).map((t) => (
          <Button variant={tipo === t ? "default" : "ghost"} key={t} type="button" onClick={() => setTipo(t)} className={cn("rounded-lg py-2 text-sm font-semibold transition-colors", tipo === t ? (t === "in" ? "bg-primary text-primary-foreground" : "bg-warning text-background") : "text-muted-foreground")}>
            {t === "in" ? "Entrada" : "Saída"}
          </Button>
        ))}
      </div>
      <div className="space-y-2">
        <Label htmlFor="mv-prod">Produto</Label>
        <select id="mv-prod" className={cn(selectCls, "w-full")} value={pid} onChange={(e) => setPid(e.target.value)}>
          {data.products.map((p) => <option key={p.id} value={p.id}>{p.nome} — saldo {p.qty}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="mv-qty">Quantidade</Label>
        <Input id="mv-qty" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} />
        {product && <p className={cn("text-xs", error && Number(qty) > 0 ? "text-destructive" : "text-muted-foreground")}>
          {error && Number(qty) > 0 ? error : `Saldo após: ${tipo === "in" ? product.qty + Number(qty || 0) : product.qty - Number(qty || 0)} un.`}
        </p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="mv-obs">Observação (opcional)</Label>
        <Input id="mv-obs" maxLength={255} placeholder="Ex.: compra com fornecedor, venda balcão…" value={obs} onChange={(e) => setObs(e.target.value)} />
      </div>
      <Button type="submit" className="w-full" disabled={busy || !!error}>{busy ? "Registrando…" : "Registrar movimentação"}</Button>
    </form>
  );
}

export function MoveDialog({ trigger }: { trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nova movimentação</DialogTitle></DialogHeader>
        <MoveForm onDone={() => setOpen(false)} />
        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}
