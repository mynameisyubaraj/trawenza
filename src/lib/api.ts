// Express/MongoDB API base. Set VITE_API_URL to your public HTTPS address (backend listens on port 5000).
const API=(import.meta.env['VITE_API_URL'] as string|undefined)??'http://localhost:5000/api';
export async function apiRequest<T>(path:string,init:RequestInit={}):Promise<T>{
 const token=typeof window==='undefined'?null:localStorage.getItem('travelease_token');
 let res:Response;
 try{res=await fetch(`${API}${path}`,{...init,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...init.headers}});}catch{throw new Error('The TravelEase server is not reachable yet. Live accounts need your hosted API.');}
 const body=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error((body as {message?:string}).message??'Request failed.');
 return body as T;
}
