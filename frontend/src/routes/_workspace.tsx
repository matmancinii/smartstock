import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeftRight, BarChart3, Bell, Bot, LayoutGrid, LogOut, Menu, Package, Settings, X } from "lucide-react";
import { Logo } from "@/components/app/Logo";
import { Button } from "@/components/ui/button";
import { getSession, signOut, type Session } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { actions, initStore, useStore } from "@/lib/store";
import { statusOf } from "@/lib/stock-logic";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_workspace")({ component: AppLayout });

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/assistente", label: "Assistente IA", icon: Bot },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
] as const;

function AppLayout() {
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data, online, ready } = useStore();
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      const s = await getSession();
      if (!alive) return;
      if (!s) { setSession(null); void navigate({ to: "/" }); }
      else { setSession(s); initStore(); }
    };
    void check();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { window.setTimeout(() => void check(), 0); });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [navigate]);
  useEffect(() => setOpen(false), [path]);

  if (!session) return null;
  const alerts = data.products.filter((p) => statusOf(p) !== "normal").length;
  const initials = data.cfg.empresa.slice(0, 2).toUpperCase();
  const current = NAV.find((n) => path.startsWith(n.to))?.label ?? "";

  return (
    <div className="flex min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-background/70 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r bg-sidebar p-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center justify-between px-2 py-2"><Logo /><Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu"><X /></Button></div>
        <div className="mt-6 flex items-center gap-3 rounded-xl border bg-card p-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-sm font-bold text-primary">{initials}</div>
          <div className="min-w-0"><p className="truncate font-semibold">{data.cfg.empresa}</p><p className="text-xs text-muted-foreground">Espaço de trabalho</p></div>
        </div>
        <p className="mb-2 mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Principal</p>
        <nav className="space-y-1">
          {NAV.map((n) => {
            const active = path.startsWith(n.to);
            return (
              <Link key={n.to} to={n.to} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "text-sidebar-foreground hover:bg-sidebar-accent")}>
                <n.icon className="size-[18px]" />{n.label}
                {n.to === "/produtos" && <span className={cn("ml-auto rounded-md px-1.5 text-xs", active ? "bg-primary-foreground/20" : "bg-muted")}>{data.products.length}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-xl border bg-card p-4">
          <p className="text-sm font-semibold">Seu estoque, mais inteligente.</p>
          <p className="mt-1 text-xs text-muted-foreground">Pergunte ao assistente o que precisa de reposição.</p>
          <Button asChild size="sm" className="mt-3 w-full"><Link to="/assistente"><Bot />Abrir assistente</Link></Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu /></Button>
          <p className="min-w-0 truncate text-sm"><span className="text-muted-foreground">Workspace /</span> <span className="font-medium">{current}</span></p>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" onClick={() => !online && void actions.retry()} title={online ? "Conectado à API" : "API offline — clique para tentar reconectar"} className="hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs sm:flex">
              <span className={cn("size-2 rounded-full", !ready ? "bg-muted-foreground" : online ? "bg-success" : "bg-warning")} />
              {!ready ? "Conectando…" : online ? "API conectada" : "Ambiente demonstrativo"}
            </Button>
            <Button asChild variant="outline" size="icon" className="relative" aria-label="Alertas de estoque">
              <Link to="/produtos" search={{ status: "alerta" }}><Bell />{alerts > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-warning" />}</Link>
            </Button>
            <div className="grid size-9 place-items-center rounded-full bg-accent text-xs font-bold" title={session.email}>{session.nome.slice(0, 2).toUpperCase()}</div>
            <Button variant="ghost" size="icon" aria-label="Sair" onClick={async () => { await signOut(); void navigate({ to: "/" }); }}><LogOut /></Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
