import {useState,type FormEvent} from 'react';
import {Link} from '@tanstack/react-router';
import {Eye,EyeOff,AlertCircle} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {TravelShell} from '@/components/travel-shell';
import {destinations} from '@/lib/travel-data';
import {apiRequest,accountsConfigured} from '@/lib/api';
import {accountError,accountPayload,type AccountForm as Fields} from '@/lib/account-validation';

export function AccountForm({register=false}:{register?:boolean}){
 const [form,setForm]=useState<Fields>({name:'',email:'',phone:'',password:'',confirm:''});
 const [busy,setBusy]=useState(false);const [show,setShow]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 async function submit(e:FormEvent){
  e.preventDefault();setError('');setSuccess('');const invalid=accountError(form,register);if(invalid){setError(invalid);return;}
  if(!accountsConfigured){setError('Accounts are unavailable until the Trawenza account server is hosted and connected. No account has been created and you are not signed in.');return;}
  setBusy(true);
  try{const res=await apiRequest<{token?:string}>(register?'/auth/register':'/auth/login',{method:'POST',body:JSON.stringify(accountPayload(form,register))});
   if(!res||typeof res.token!=='string'||!res.token)throw new Error('The account server did not return a valid session. Please try again.');
   localStorage.setItem('travelease_token',res.token);setSuccess(register?'Account created successfully.':'You are signed in.');setForm({...form,password:'',confirm:''});
  }catch(err){setError(err instanceof Error?err.message:'Could not reach the account server.');}finally{setBusy(false);}
 }
 const field=(key:keyof Fields,label:string,type='text',autoComplete='')=><div className="form-field"><label htmlFor={key}>{label}</label><div className="relative"><input id={key} required type={type==='password'&&show?'text':type} autoComplete={autoComplete} className={`field-input ${type==='password'?'pr-12':''}`} value={form[key]} onChange={e=>{setForm({...form,[key]:e.target.value});setError('');}} aria-invalid={Boolean(error)} {...(key==='phone'?{inputMode:'tel' as const}:{})}/>{type==='password'&&<Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1" aria-label={show?'Hide passwords':'Show passwords'} title={show?'Hide passwords':'Show passwords'} onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</Button>}</div></div>;
 return <TravelShell><div className="auth-layout"><div className="auth-image"><img src={destinations[2]?.image} alt="Kashmir valley"/><div className="auth-image-content"><h2>Explore more. Worry less.</h2><p>Your journeys start with Trawenza.</p></div></div><form className="auth-form" onSubmit={submit}><h1>{register?'Create your account':'Welcome back'}</h1><p>{register?'Join Trawenza and start planning.':'Sign in to Trawenza.'}</p>{!accountsConfigured&&<div className="demo-note" role="status"><strong className="flex gap-2 items-center"><AlertCircle className="size-4 shrink-0"/>Accounts are not available yet</strong>The account server has not been connected. You can still browse tours.<Link to="/packages" className="block text-secondary mt-2">Browse tour packages →</Link></div>}{register&&field('name','Full name','text','name')}{field('email','Email','email','email')}{register&&field('phone','Phone','tel','tel')}{field('password','Password','password',register?'new-password':'current-password')}{register&&<><p className="text-xs text-muted-foreground mb-4">At least 8 characters.</p>{field('confirm','Confirm password','password','new-password')}</>}{error&&<p role="alert" className="text-sm text-destructive mb-4">{error}</p>}{success&&<p role="status" className="text-sm text-success mb-4">{success}</p>}<Button type="submit" variant="warm" className="w-full h-11" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</Button><p className="text-xs text-center mt-5 text-muted-foreground">{register?<>Already have an account? <Link to="/login" className="text-secondary">Sign in</Link></>:<>New to Trawenza? <Link to="/register" className="text-secondary">Create an account</Link></>}</p></form></div></TravelShell>;
}