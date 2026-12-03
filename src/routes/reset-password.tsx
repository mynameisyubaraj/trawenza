import {useEffect,useState,type FormEvent} from 'react';
import {createFileRoute,Link} from '@tanstack/react-router';
import {LoaderCircle} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {TravelShell} from '@/components/travel-shell';
import {Button} from '@/components/ui/button';
import {useAuth} from '@/lib/auth-context';
import {authMessage} from '@/lib/auth-store';
import {toast} from 'sonner';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password','Set a new password for your Trawenza account.'),component:ResetPassword});
function ResetPassword(){
 const {recovery,user}=useAuth();const [hasRecoveryHash,setHasRecoveryHash]=useState(false);const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState(false);
 useEffect(()=>{setHasRecoveryHash(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery');},[]);
 async function submit(e:FormEvent){e.preventDefault();setError('');if(!user||(!recovery&&!hasRecoveryHash)){setError('Open the password reset link from your email.');return;}if(password.length<8){setError('Password must be at least 8 characters.');return;}if(new TextEncoder().encode(password).length>72){setError('Password must be at most 72 bytes.');return;}if(password!==confirm){setError('Passwords do not match.');return;}setBusy(true);try{const {error}=await supabase.auth.updateUser({password});if(error)throw new Error(authMessage(error));setDone(true);setPassword('');setConfirm('');toast.success('Password updated.');}catch(e){setError(e instanceof Error?e.message:'Could not update your password.');}finally{setBusy(false);}}
 return <TravelShell><section className="page-width py-16"><form onSubmit={submit} className="max-w-md mx-auto"><h1 className="text-3xl font-bold mb-6">Reset your password</h1>{done?<><p role="status" className="text-success mb-5">Your password has been updated.</p><Button asChild><Link to="/dashboard/$section" params={{section:'overview'}}>Open my account</Link></Button></>:<>{(!user||(!recovery&&!hasRecoveryHash))&&<p className="demo-note mb-5">Open the password reset link from your email. <Link to="/login" className="text-secondary">Request a new link</Link></p>}<div className="form-field"><label htmlFor="new-password">New password</label><input id="new-password" className="field-input" required type="password" autoComplete="new-password" minLength={8} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)}/></div><div className="form-field"><label htmlFor="confirm-new-password">Confirm new password</label><input id="confirm-new-password" className="field-input" required type="password" autoComplete="new-password" maxLength={72} value={confirm} onChange={e=>setConfirm(e.target.value)}/></div>{error&&<p role="alert" className="text-destructive mb-4">{error}</p>}<Button type="submit" variant="warm" className="w-full" disabled={busy||!user||(!recovery&&!hasRecoveryHash)}>{busy?<><LoaderCircle className="animate-spin motion-reduce:animate-none"/>Updating…</>:'Update password'}</Button></>}</form></section></TravelShell>;
}
