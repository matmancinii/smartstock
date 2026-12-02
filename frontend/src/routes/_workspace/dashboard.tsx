import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeftRight, Boxes, PackageX, Plus, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Kpi, PageHeader, Panel, StatusBadge, selectCls } from "@/components/app/ui-bits";
import { MoveDialog } from "@/components/app/MoveDialog";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { brl, statusOf } from "@/lib/stock-logic";

export const Route = createFileRoute("/_workspace/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard – SmartStock" },
      { name: "description", content: "Visão geral do estoque: valor, alertas e movimentações recentes." },
      { property: "og:title", content: "Dashboard – SmartStock" },
      { property: "og:description", content: "Visão geral do estoque: valor, alertas e movimentações recentes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const pad = (n: number) => String(n).padStart(2, "0");

function Dashboard() {
  const { data } = useStore();
  const [days, setDays] = useState(7);
  const { products, moves } = data;
  const units = products.reduce((s, p) => s + p.qty, 0);
  const value = products.reduce((s, p) => s + p.qty * p.price, 0);
  const low = products.filter((p) => statusOf(p) === "baixo");
  const zero = products.filter((p) => statusOf(p) === "zerado");
  const urgent = [...zero, ...low].slice(0, 6);

  const chart = useMemo(() => {
    const out: { dia: string; Entradas: number; Saídas: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const ms = moves.filter((m) => new Date(m.date).toDateString() === key);
      out.push({ dia: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`, Entradas: ms.filter((m) => m.tipo === "in").reduce((s, m) => s + m.qty, 0), Saídas: ms.filter((m) => m.tipo === "out").reduce((s, m) => s + m.qty, 0) });
    }
    return out;
  }, [moves, days]);
  const recent = [...moves].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const [nome, setNome] = useState("");
  useEffect(() => { void getSession().then(s => setNome(s?.nome ?? "")); }, []);

  return (
    <>
      <PageHeader eyebrow="Seu estoque em tempo real" title="Dashboard" desc={`Olá${nome ? `, ${nome}` : ""}. Aqui está o resumo do seu estoque hoje.`}
        actions={<>
          <select aria-label="Período" className={selectCls} value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Últimos 7 dias</option><option value={14}>Últimos 14 dias</option><option value={30}>Últimos 30 dias</option>
          </select>
          <MoveDialog trigger={<Button className="h-10"><Plus />Nova movimentação</Button>} />
        </>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Valor em estoque" value={brl(value)} hint="Valor estimado do inventário" icon={Wallet} />
        <Kpi label="Total de produtos" value={pad(products.length)} hint="Itens cadastrados" icon={Boxes} />
        <Kpi label="Itens em estoque" value={units.toLocaleString("pt-BR")} hint="Unidades disponíveis" icon={ArrowLeftRight} tone="success" />
        <Kpi label="Estoque baixo" value={pad(low.length)} hint={<span className="text-warning">● Precisam de atenção</span>} icon={AlertTriangle} tone="warning" />
        <Kpi label="Itens zerados" value={pad(zero.length)} hint={<span className="text-destructive">● Sem saldo disponível</span>} icon={PackageX} tone="destructive" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
            <div><h2 className="text-lg font-bold">Fluxo de estoque</h2><p className="text-sm text-muted-foreground">Entradas e saídas do período</p></div>
            <div className="flex gap-4 text-sm"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-chart-1" />Entradas</span><span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-chart-2" />Saídas</span></div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} barGap={4}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="dia" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={36} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="Entradas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Saídas" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Reposição urgente</h2><Link to="/produtos" search={{ status: "alerta" }} className="text-sm text-primary hover:underline">Ver todos</Link></div>
          {urgent.length === 0 ? <p className="text-sm text-muted-foreground">Tudo em ordem! Nenhum produto precisa de reposição.</p> : (
            <ul className="space-y-3">
              {urgent.map((p) => (
                <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{p.nome}</p><p className="text-xs text-muted-foreground">{p.qty} de mín. {p.min} · repor {Math.max(p.min * 2 - p.qty, 1)} un.</p></div>
                  <StatusBadge status={statusOf(p)} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Movimentações recentes</h2><Link to="/movimentacoes" search={{ pid: "", tipo: "", de: "", ate: "" }} className="text-sm text-primary hover:underline">Histórico completo</Link></div>
        <ul className="divide-y">
          {recent.map((m) => {
            const p = products.find((x) => x.id === m.pid);
            return (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium">{p?.nome ?? "Produto removido"}</p><p className="text-xs text-muted-foreground">{new Date(m.date).toLocaleString("pt-BR")}</p></div>
                <span className={m.tipo === "in" ? "font-semibold text-primary" : "font-semibold text-warning"}>{m.tipo === "in" ? "+" : "−"}{m.qty} un.</span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}
