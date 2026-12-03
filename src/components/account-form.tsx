import {useState,useEffect,type FormEvent} from 'react';
import {Link,useNavigate,useSearch} from '@tanstack/react-router';
import {Eye,EyeOff,AlertCircle,LoaderCircle} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {TravelShell} from '@/components/travel-shell';
import {destinations} from '@/lib/travel-data';
import {supabase} from '@/integrations/supabase/client';
import {authMessage} from '@/lib/auth-store';
import {useAuth} from '@/lib/auth-context';
import {accountError,accountPayload,type AccountForm as Fields} from '@/lib/account-validation';
import {toast} from 'sonner';

export function AccountForm({register=false}:{register?:boolean}){
 const {store,user,error:sessionError}=useAuth();const navigate=useNavigate();const search=useSearch({strict:false});
 const [form,setForm]=useState<Fields>({name:'',email:'',phone:'',password:'',confirm:''});
 const [busy,setBusy]=useState(false);const [show,setShow]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [forgot,setForgot]=useState(false);
 useEffect(()=>{if(user&&!register)void navigate({to:typeof search.redirect==='string'?search.redirect:'/dashboard/overview',replace:true});},[user,register,navigate,search.redirect]);
 async function submit(e:FormEvent){
  e.preventDefault();if(busy)return;setError('');setNotice('');if(forgot){setBusy(true);try{const email=accountPayload({...form,password:'reset-request'},false).email;const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/reset-password'});if(error)throw new Error(authMessage(error));setNotice('If an account exists for this email, you will receive a password reset link.');}catch(e){setError(e instanceof Error?e.message:'Could not request a password reset.');}finally{setBusy(false);}return;}const invalid=accountError(form,register);if(invalid){setError(invalid);return;}
  setBusy(true);
  try{
   const result=await store.authenticate(register,accountPayload(form,register));
   if(result==='confirm-email'){setNotice('Check your email to confirm your account before signing in.');setForm({...form,password:'',confirm:''});return;}
   toast.success(register?'Account created successfully.':'You are signed in.');setForm({...form,password:'',confirm:''});
   const target=typeof search.redirect==='string'&&/^\/(?!\/)/.test(search.redirect)&&!search.redirect.includes('\\')?search.redirect:'/dashboard/overview';
   await navigate({to:target,replace:true});
  }catch(err){const message=err instanceof Error?err.message:'Could not reach the account server.';setError(message);toast.error(message);}finally{setBusy(false);}
 }
 const field=(key:keyof Fields,label:string,type='text',autoComplete='')=><div className="form-field"><label htmlFor={key}>{label}</label><div className="relative"><input id={key} required disabled={busy} type={type==='password'&&show?'text':type} autoComplete={autoComplete} maxLength={key==='name'?100:key==='email'?254:key==='phone'?10:128} className={`field-input ${type==='password'?'pr-12':''}`} value={form[key]} onChange={e=>{setForm({...form,[key]:e.target.value});setError('');}} aria-describedby={error?'account-error':undefined} {...(key==='phone'?{inputMode:'tel' as const}:{})}/>{type==='password'&&<Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1" aria-label={show?'Hide passwords':'Show passwords'} title={show?'Hide passwords':'Show passwords'} onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</Button>}</div></div>;
 return <TravelShell><div className="auth-layout"><div className="auth-image"><img src={destinations[2]?.image} alt="Kashmir valley"/><div className="auth-image-content"><h2>Explore more. Worry less.</h2><p>Your journeys start with Trawenza.</p></div></div><form className="auth-form" onSubmit={submit} aria-busy={busy}><h1>{forgot?'Forgot your password?':register?'Create your account':'Welcome back'}</h1><p>{register?'Join Trawenza and start planning.':'Sign in to Trawenza.'}</p>{user&&<p role="status" className="text-sm text-success mb-4">Signed in as {user.name}. <Link to="/dashboard/$section" params={{section:'overview'}} className="text-secondary">Open my account</Link></p>}{sessionError&&<p role="alert" className="text-sm text-destructive mb-4">{sessionError}</p>}{register&&field('name','Full name','text','name')}{field('email','Email','email','email')}{register&&field('phone','Phone','tel','tel')}{!forgot&&field('password','Password','password',register?'new-password':'current-password')}{register&&<><p className="text-xs text-muted-foreground mb-4">At least 8 characters.</p>{field('confirm','Confirm password','password','new-password')}</>}{notice&&<p role="status" className="demo-note mb-4">{notice}</p>}{error&&<p id="account-error" role="alert" className="text-sm text-destructive mb-4">{error}</p>}<Button type="submit" variant="warm" className="w-full h-11" disabled={busy||Boolean(user)}>{busy?<><LoaderCircle className="animate-spin motion-reduce:animate-none"/>Please wait…</>:forgot?'Send reset link':register?'Create account':'Sign in'}</Button>{!register&&<Button type="button" variant="ghost" className="w-full mt-2" onClick={()=>{setForgot(!forgot);setError('');setNotice('');}}>{forgot?'Back to sign in':'Forgot password?'}</Button>}<p className="text-xs text-center mt-5 text-muted-foreground">{register?<>Already have an account? <Link to="/login" className="text-secondary">Sign in</Link></>:<>New to Trawenza? <Link to="/register" search={typeof search.redirect==='string'?{redirect:search.redirect}:{}} className="text-secondary">Create an account</Link></>}</p></form></div></TravelShell>;
}
