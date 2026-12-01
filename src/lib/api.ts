// VITE_API_URL must point to the external Express API, including its /api prefix.
const API=(import.meta.env['VITE_API_URL'] as string|undefined)?.trim().replace(/\/+$/, '');
export const accountsConfigured=Boolean(API);
export async function apiRequest<T>(path:string,init:RequestInit={}):Promise<T>{
 if(!API)throw new Error('Live accounts and messages are not connected yet. Please call or email Trawenza for help.');
 const token=typeof window==='undefined'?null:localStorage.getItem('travelease_token');
 let res:Response;
 try{res=await fetch(`${API}${path}`,{...init,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...init.headers}});}catch{throw new Error('The Trawenza server is not reachable yet. Live accounts need your hosted API.');}
 const body:unknown=await res.json().catch(()=>{throw new Error('The Trawenza server returned an invalid response. Please try again later.');});
 if(!res.ok)throw new Error(body&&typeof body==='object'&&'message' in body&&typeof body.message==='string'?body.message:'Request failed.');
 return body as T;
}
