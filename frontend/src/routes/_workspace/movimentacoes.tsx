import { createFileRoute } from '@tanstack/react-router';
import { Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { MoveDialog } from '@/components/app/MoveDialog';
import { PageHeader, Panel, selectCls } from '@/components/app/ui-bits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { pageMeta } from '@/lib/page-meta';
export const Route = createFileRoute('/_workspace/movimentacoes')({
 validateSearch: (s: Record<string, unknown>) => ({ pid: typeof s['pid'] === 'string' ? s['pid'] : '', tipo: typeof s['tipo'] === 'string' ? s['tipo'] : '', de: typeof s['de'] === 'string' ? s['de'] : '', ate: typeof s['ate'] === 'string' ? s['ate'] : '' }),
 head: () => pageMeta('Movimentações', 'Registre entradas e saídas e acompanhe o histórico do estoque.'), component: Movimentacoes,
});
function Movimentacoes() {
 const { data } = useStore(); const s = Route.useSearch(); const navigate = Route.useNavigate();
 const change = (key: keyof typeof s, value: string) => void navigate({ to: '.', search: prev => ({ ...prev, [key]: value }) });
 const rows = data.moves.filter(m => (!s.pid || m.pid === s.pid) && (!s.tipo || m.tipo === s.tipo) && (!s.de || m.date.slice(0,10) >= s.de) && (!s.ate || m.date.slice(0,10) <= s.ate)).sort((a,b) => b.date.localeCompare(a.date));
 return <><PageHeader eyebrow="Rastreabilidade" title="Movimentações" desc="Cada entrada e saída, em um só lugar." actions={<MoveDialog trigger={<Button><Plus/>Nova movimentação</Button>}/>}/>
 <Panel className="p-0"><div className="grid gap-3 border-b p-4 sm:grid-cols-2 xl:grid-cols-4">
 <select aria-label="Filtrar produto" className={selectCls} value={s.pid} onChange={e=>change('pid',e.target.value)}><option value="">Todos os produtos</option>{data.products.map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}</select>
 <select aria-label="Tipo de movimentação" className={selectCls} value={s.tipo} onChange={e=>change('tipo',e.target.value)}><option value="">Entradas e saídas</option><option value="in">Entradas</option><option value="out">Saídas</option></select>
 <label className="flex items-center gap-2 text-xs text-muted-foreground">De<Input type="date" aria-label="Data inicial" value={s.de} onChange={e=>change('de',e.target.value)}/></label>
 <label className="flex items-center gap-2 text-xs text-muted-foreground">Até<Input type="date" aria-label="Data final" value={s.ate} min={s.de} onChange={e=>change('ate',e.target.value)}/></label></div>
 <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr>{['Produto','Tipo','Quantidade','Observação','Data e hora'].map(t=><th key={t} className="px-5 py-4 font-medium">{t}</th>)}</tr></thead><tbody>{rows.map(m=><tr key={m.id} className="border-b last:border-0"><td className="px-5 py-4 font-medium">{data.products.find(p=>p.id===m.pid)?.nome ?? 'Produto removido'}</td><td className="px-5 py-4"><span className={`inline-flex items-center gap-2 ${m.tipo==='in' ? 'text-success':'text-warning'}`}>{m.tipo==='in'?<ArrowDownLeft className="size-4"/>:<ArrowUpRight className="size-4"/>}{m.tipo==='in'?'Entrada':'Saída'}</span></td><td className="px-5 py-4 tabular-nums">{m.qty} un.</td><td className="px-5 py-4 text-muted-foreground">{m.obs || '—'}</td><td className="px-5 py-4 text-muted-foreground">{new Date(m.date).toLocaleString('pt-BR')}</td></tr>)}</tbody></table>{rows.length===0&&<p className="p-12 text-center text-muted-foreground">Nenhuma movimentação neste período.</p>}</div><p className="border-t px-5 py-3 text-xs text-muted-foreground">{rows.length} registros · {rows.reduce((a,m)=>a+m.qty,0)} unidades movimentadas</p></Panel></>;
}
