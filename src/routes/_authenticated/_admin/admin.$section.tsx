import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {useQueryClient} from '@tanstack/react-query';
import {LayoutDashboard,Package,Ticket,BarChart3,Save,X,Eye,EyeOff,LoaderCircle} from 'lucide-react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {TravelShell} from '@/components/travel-shell';
import {TourPackageForm} from '@/components/tour-package-form';
import {Button} from '@/components/ui/button';
import {useTravel} from '@/lib/travel-context';
import {useAuth} from '@/lib/auth-context';
import {currency,destinationFor,categories} from '@/lib/travel-data';
import {tourSettingSchema} from '@/lib/admin-rules';
import {saveTourSetting} from '@/lib/admin.functions';
import {pageHead} from '@/lib/metadata';
import {toast} from 'sonner';
export const Route=createFileRoute('/_authenticated/_admin/admin/$section')({head:({params})=>pageHead(`Admin ${params.section}`,'Trawenza administrator portal for package prices, availability and reports.'),component:AdminPage});
const nav=[['overview','Dashboard',LayoutDashboard],['packages','Manage packages',Package],['bookings','Bookings',Ticket],['reports','Reports',BarChart3]] as const;
function AdminPage(){
 const {section}=Route.useParams();const {adminTours}=useTravel();const {user}=useAuth();const queryClient=useQueryClient();const save=useServerFn(saveTourSetting);
 const [adding,setAdding]=useState(false);
 const [edit,setEdit]=useState<string|null>(null);const [price,setPrice]=useState('');const [busy,setBusy]=useState<string|null>(null);
 const byCat=categories.map(c=>({name:c.split(' ')[0],tours:adminTours.filter(t=>t.category===c&&!t.hidden).length}));
 async function update(tourId:string,nextPrice:number,hidden:boolean){const input=tourSettingSchema.safeParse({tourId,price:nextPrice,hidden});if(!input.success){toast.error(input.error.issues[0]?.message??'Please check the package settings.');return;}setBusy(tourId);try{await save({data:input.data});await queryClient.invalidateQueries({queryKey:['tour-settings']});setEdit(null);toast.success('Package settings saved.');}catch(e){toast.error(e instanceof Error?e.message:'Could not save the package.');}finally{setBusy(null);}}
 return <TravelShell><div className="page-width workspace"><nav className="workspace-nav" aria-label="Administration">{nav.map(([id,label,Icon])=><Link key={id} to="/admin/$section" params={{section:id}} className={section===id?'active':''}><Icon/>{label}</Link>)}</nav><div className="min-w-0"><p className="section-kicker">TRAWENZA ADMINISTRATION</p><h1 className="workspace-heading">{nav.find(n=>n[0]===section)?.[1]??'Administration'}</h1><p className="workspace-subtitle">{user?.name} · Administrator</p>
 {section==='overview'&&<div className="stat-grid"><div className="stat"><span>Tour packages</span><strong>{adminTours.length}</strong></div><div className="stat"><span>Published</span><strong>{adminTours.filter(t=>!t.hidden).length}</strong></div><div className="stat"><span>Hidden</span><strong>{adminTours.filter(t=>t.hidden).length}</strong></div><div className="stat"><span>Payments</span><strong className="text-lg">Not enabled</strong></div></div>}
 {(section==='overview'||section==='reports')&&<div className="chart-wrap"><h2>Published tours by travel style</h2><ResponsiveContainer width="100%" height="85%"><BarChart data={byCat}><XAxis dataKey="name" fontSize={10}/><YAxis allowDecimals={false} fontSize={10}/><Tooltip/><Bar dataKey="tours" fill="var(--secondary)" radius={4}/></BarChart></ResponsiveContainer></div>}
 {section==='packages'&&<><div className="flex justify-end mb-6"><Button variant="warm" disabled={adding||Boolean(busy)} onClick={()=>setAdding(true)}>Add Tour Package</Button></div>{adding&&<TourPackageForm onClose={()=>setAdding(false)}/>}<div className="table-scroll"><table><thead><tr><th>Package</th><th>Destination</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>{adminTours.map(t=><tr key={t.id}><td>{t.title}</td><td>{destinationFor(t)?.name}</td><td>{edit===t.id?<input type="number" min={1000} max={10000000} step={1} aria-label={`Price for ${t.title}`} className="field-input w-32!" value={price} onChange={e=>setPrice(e.target.value)}/>:currency(t.price)}</td><td>{t.hidden?'Hidden':'Published'}</td><td><div className="flex gap-2">{edit===t.id?<><Button size="icon" variant="outline" disabled={Boolean(busy)} aria-label={`Save price for ${t.title}`} title="Save price" onClick={()=>update(t.id,price.trim()?Number(price):NaN,t.hidden)}>{busy===t.id?<LoaderCircle className="animate-spin motion-reduce:animate-none"/>:<Save/>}</Button><Button size="icon" variant="ghost" aria-label="Cancel editing" title="Cancel editing" onClick={()=>setEdit(null)}><X/></Button></>:<Button size="sm" variant="outline" disabled={Boolean(busy)} onClick={()=>{setEdit(t.id);setPrice(String(t.price));}}>Edit price</Button>}<Button size="icon" variant="ghost" disabled={Boolean(busy)} aria-label={`${t.hidden?'Publish':'Hide'} ${t.title}`} title={t.hidden?'Publish package':'Hide package'} onClick={()=>update(t.id,t.price,!t.hidden)}>{t.hidden?<Eye/>:<EyeOff/>}</Button></div></td></tr>)}</tbody></table></div></>}
 {section==='bookings'&&<div className="empty-state"><Ticket/><h2>Live reservations are not enabled</h2><p>Customer booking previews are not real reservations and are not shared with administrators.</p></div>}
 </div></div></TravelShell>;
}
