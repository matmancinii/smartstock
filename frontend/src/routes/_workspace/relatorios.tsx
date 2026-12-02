import { createFileRoute } from '@tanstack/react-router';
import { Copy, Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader, Panel } from '@/components/app/ui-bits';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { toCSV } from '@/lib/stock-logic';
import { reportRows, downloadReport } from '@/lib/reports';
import { pageMeta } from '@/lib/page-meta';
export const Route = createFileRoute('/_workspace/relatorios')({validateSearch:(s:Record<string,unknown>)=>({tipo:typeof s['tipo']==='string'?s['tipo']:'geral'}),head:()=>pageMeta('Relatórios','Relatórios de inventário, movimentações, estoque crítico e valor por categoria.'),component:Relatorios});
const types=[['geral','Inventário geral'],['movimentacoes','Movimentações'],['critico','Estoque crítico'],['categorias','Valor por categoria']];
function Relatorios(){const {data}=useStore();const {tipo}=Route.useSearch();const navigate=Route.useNavigate();const rows=reportRows(data,tipo);const headers=rows[0]??[];
 return <><PageHeader eyebrow="Inteligência gerencial" title="Relatórios" desc="Uma visão clara para decisões melhores." actions={<><Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(toCSV(rows));toast.success('CSV copiado');}catch{toast.error('Não foi possível copiar. Use a exportação.');}}}><Copy/>Copiar CSV</Button><Button onClick={()=>downloadReport(rows,tipo)}><Download/>Exportar CSV</Button></>}/>
 <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Tipo de relatório">{types.map(([key,label])=><Button key={key} role="tab" aria-selected={tipo===key} variant={tipo===key?'default':'outline'} onClick={()=>void navigate({to:'.',search:{tipo:key??'geral'}})}>{label}</Button>)}</div>
 <Panel className="p-0"><div className="flex items-center gap-3 border-b p-5"><FileSpreadsheet className="size-5 text-primary"/><div><h2 className="font-bold">{types.find(t=>t[0]===tipo)?.[1]??'Inventário geral'}</h2><p className="text-xs text-muted-foreground">{rows.length-1} registros · {data.cfg.empresa}</p></div></div><div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr>{headers.map(h=><th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{rows.slice(1).map((r,i)=><tr key={i} className="border-b last:border-0">{r.map((c,j)=><td key={j} className="px-5 py-4 tabular-nums">{c}</td>)}</tr>)}</tbody></table>{rows.length===1&&<p className="p-10 text-center text-muted-foreground">Nenhum registro para este relatório.</p>}</div></Panel></>;
}
