import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {TravelShell} from '@/components/travel-shell';
import {Button} from '@/components/ui/button';
import {destinations} from '@/lib/travel-data';
import {pageHead} from '@/lib/metadata';
import {apiRequest} from '@/lib/api';
import {toast} from 'sonner';
const isRegister=true;
export const Route=createFileRoute('/register')({head:()=>pageHead(isRegister?'Create account':'Sign in',isRegister?'Create your TravelEase account.':'Sign in to TravelEase.'),component:Page});
function Page(){const [form,setForm]=useState({name:'',email:'',phone:'',password:'',confirm:''});const [busy,setBusy]=useState(false);
async function submit(e:React.FormEvent){e.preventDefault();if(isRegister&&form.password!==form.confirm){toast.error('Passwords do not match.');return;}if(form.password.length<8){toast.error('Password must be at least 8 characters.');return;}setBusy(true);try{const res=await apiRequest<{token:string}>(isRegister?'/auth/register':'/auth/login',{method:'POST',body:JSON.stringify(form)});if(typeof res.token!=='string'||!res.token)throw new Error('Sign-in failed: no valid session was returned.');localStorage.setItem('travelease_token',res.token);toast.success(isRegister?'Account created.':'Signed in.');}catch(err){toast.error(err instanceof Error?err.message:'Could not reach the TravelEase server.');}finally{setBusy(false);}}
const f=(k:keyof typeof form,l:string,t='text')=><div className="form-field"><label htmlFor={k}>{l}</label><input id={k} required type={t} className="field-input" value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>;
return <TravelShell><div className="auth-layout"><div className="auth-image"><img src={destinations[2]?.image} alt="Kashmir valley"/><div className="auth-image-content"><h2>Explore more. Worry less.</h2><p>Your trips, saved tours and travel plans in one place.</p></div></div><form className="auth-form" onSubmit={submit}><h1>{isRegister?'Create your account':'Welcome back'}</h1><p>{isRegister?'Join TravelEase and start planning.':'Sign in to manage your journeys.'}</p>{isRegister&&f('name','Full name')}{f('email','Email','email')}{isRegister&&f('phone','Phone','tel')}{f('password','Password','password')}{isRegister&&f('confirm','Confirm password','password')}<Button variant="warm" className="w-full h-11" disabled={busy}>{busy?'Please wait…':isRegister?'Create account':'Sign in'}</Button><p className="text-xs text-center mt-5 text-muted-foreground">{isRegister?<>Already have an account? <Link to="/login" className="text-secondary">Sign in</Link></>:<>New to TravelEase? <Link to="/register" className="text-secondary">Create an account</Link></>}</p></form></div></TravelShell>;}
