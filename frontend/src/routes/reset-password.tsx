import { createFileRoute,Link } from '@tanstack/react-router';
import { useEffect,useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/app/Logo';
import { pageMeta } from '@/lib/page-meta';
export const Route=createFileRoute('/reset-password')({head:()=>pageMeta('Redefinir senha','Defina uma nova senha para acessar sua conta SmartStock.'),component:ResetPassword});
function ResetPassword(){const [recovery,setRecovery]=useState(false);const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);
 useEffect(()=>{if(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery')setRecovery(true);const {data}=supabase.auth.onAuthStateChange(e=>{if(e==='PASSWORD_RECOVERY')setRecovery(true);});return ()=>data.subscription.unsubscribe();},[]);
 return <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-6"><Logo/><section className="w-full max-w-sm"><h1 className="mb-6 text-2xl font-bold">Redefinir senha</h1>{!recovery?<p className="text-muted-foreground">Abra o link de recuperação recebido por e-mail.</p>:done?<p className="text-success">Senha atualizada com sucesso.</p>:<form className="space-y-4" onSubmit={async e=>{e.preventDefault();if(password.length<8||password!==confirm){setMessage('Use ao menos 8 caracteres e confirme a mesma senha.');return;}const {error}=await supabase.auth.updateUser({password});if(error)setMessage('Não foi possível atualizar a senha. Solicite um novo link.');else setDone(true);}}><Label htmlFor="new-password">Nova senha</Label><Input id="new-password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/><Label htmlFor="confirm-password">Confirmar senha</Label><Input id="confirm-password" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)}/>{message&&<p role="alert" className="text-sm text-destructive">{message}</p>}<Button className="w-full">Salvar nova senha</Button></form>}<Button asChild variant="link" className="mt-5"><Link to="/">Voltar para entrar</Link></Button></section></div>;
}
