import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Save, RotateCcw, Building2 } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { PageHeader, Panel } from '@/components/app/ui-bits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog,AlertDialogContent,AlertDialogHeader,AlertDialogTitle,AlertDialogDescription,AlertDialogFooter,AlertDialogAction,AlertDialogCancel } from '@/components/ui/alert-dialog';
import { actions,useStore } from '@/lib/store';
import { pageMeta } from '@/lib/page-meta';
const cfgSchema=z.object({empresa:z.string().trim().min(2).max(120),cnpj:z.string().max(30),email:z.string().email().max(254),moeda:z.literal('BRL'),alertaPadrao:z.number().int().min(0).max(1000000)});
export const Route=createFileRoute('/_workspace/configuracoes')({head:()=>pageMeta('Configurações','Configure os dados da empresa e preferências do SmartStock.'),component:Configuracoes});
function Configuracoes(){const {data,online}=useStore();const [cfg,setCfg]=useState(data.cfg);const [reset,setReset]=useState(false);const [busy,setBusy]=useState(false);
 return <><PageHeader eyebrow="Seu espaço de trabalho" title="Configurações" desc="Dados da empresa e preferências do estoque."/><form className="max-w-3xl" onSubmit={async e=>{e.preventDefault();const parsed=cfgSchema.safeParse(cfg);if(!parsed.success){toast.error('Confira o nome, e-mail e estoque mínimo.');return;}setBusy(true);try{await actions.saveConfig(parsed.data);toast.success('Configurações salvas');}finally{setBusy(false);}}}>
 <Panel><h2 className="mb-6 flex items-center gap-2 text-lg font-bold"><Building2 className="size-5 text-primary"/>Dados da empresa</h2><div className="grid gap-5 sm:grid-cols-2">{(['empresa','cnpj','email'] as const).map(k=><div key={k} className={k==='empresa'?'space-y-2 sm:col-span-2':'space-y-2'}><Label htmlFor={k}>{({empresa:'Nome da empresa',cnpj:'CNPJ',email:'E-mail de contato'})[k]}</Label><Input id={k} type={k==='email'?'email':'text'} value={cfg[k]} maxLength={k==='empresa'?120:254} onChange={e=>setCfg({...cfg,[k]:e.target.value})}/></div>)}<div className="space-y-2"><Label htmlFor="minimo">Estoque mínimo padrão</Label><Input id="minimo" type="number" min="0" value={cfg.alertaPadrao} onChange={e=>setCfg({...cfg,alertaPadrao:Number(e.target.value)})}/></div><div className="space-y-2"><Label htmlFor="moeda">Moeda</Label><Input id="moeda" value="Real brasileiro (BRL)" readOnly/></div></div><div className="mt-6 flex justify-end"><Button type="submit" disabled={busy}><Save/>{busy?'Salvando…':'Salvar alterações'}</Button></div></Panel></form>
 <section className="mt-8 max-w-3xl border-t pt-6"><h2 className="font-bold">Restaurar dados demonstrativos</h2><p className="mt-2 text-sm text-muted-foreground">Substitui produtos, movimentações e configurações atuais pelos dados iniciais{online?' no servidor':' deste navegador'}. Esta ação não pode ser desfeita.</p><Button variant="destructive" className="mt-4" onClick={()=>setReset(true)}><RotateCcw/>Restaurar dados</Button></section>
 <AlertDialog open={reset} onOpenChange={setReset}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Restaurar todos os dados?</AlertDialogTitle><AlertDialogDescription>Os dados atuais serão substituídos. Exporte os relatórios antes de continuar.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={async()=>{await actions.reset();toast.success('Dados restaurados');}}>Restaurar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}
