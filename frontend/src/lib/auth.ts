import { supabase } from '@/integrations/supabase/client';
export type Session = { nome: string; email: string };
export async function getSession(): Promise<Session | null> {
 const {data,error}=await supabase.auth.getUser();
 if(error||!data.user)return null;
 const email=data.user.email??'';
 return {nome:email.split('@')[0]??'Usuário',email};
}
export async function signIn(email:string,password:string){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw new Error('E-mail ou senha incorretos.');}
export async function signOut(){const {error}=await supabase.auth.signOut();if(error)throw error;}
