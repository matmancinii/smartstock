import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, type Status } from "@/lib/stock-logic";

export function PageHeader({ eyebrow, title, desc, actions }: { eyebrow: string; title: string; desc: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" />{eyebrow}</p>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{desc}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-2xl border bg-card p-6", className)}>{children}</div>;
}

export function Kpi({ label, value, hint, icon: Icon, tone = "primary" }: { label: string; value: string; hint: ReactNode; icon: LucideIcon; tone?: "primary" | "warning" | "destructive" | "success" }) {
  const tones = { primary: "bg-primary/15 text-primary", warning: "bg-warning/15 text-warning", destructive: "bg-destructive/15 text-destructive", success: "bg-success/15 text-success" };
  return (
    <Panel>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[tone])}><Icon className="size-5" /></div>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      <div className="mt-2 text-xs text-muted-foreground">{hint}</div>
    </Panel>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  const cls = { normal: "bg-success/15 text-success", baixo: "bg-warning/15 text-warning", zerado: "bg-destructive/15 text-destructive" }[status];
  return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", cls)}><span className="size-1.5 rounded-full bg-current" />{STATUS_LABEL[status]}</span>;
}

export const selectCls = "h-10 rounded-lg border border-input bg-background px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";
