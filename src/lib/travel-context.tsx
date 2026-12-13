import {createContext,useContext,useState,useEffect,useRef,type ReactNode} from 'react';
import {useQuery} from '@tanstack/react-query';
import {tourPackagesQuery} from './tour-packages-query';
import {tourSettingsQuery} from './tour-settings-query';
import {applyTourSettings,type TourSetting} from './admin-rules';
import {useAuth} from './auth-context';
import {initialTours,type Tour} from './travel-data';
export type DemoBooking={id:string; tourId:string; date:string; adults:number; children:number; name:string; email:string; phone:string; requirements:string; total:number; status:'Preview confirmed'|'Cancelled'; payment:'Demo — no charge'; createdAt:string};
type TravelState={adminTours:(Tour&{hidden:boolean})[];tours:Tour[];setTours:React.Dispatch<React.SetStateAction<Tour[]>>;wishlist:string[];toggleWishlist:(id:string)=>void;bookings:DemoBooking[];addBooking:(b:DemoBooking)=>void;cancelBooking:(id:string)=>void};
const TravelContext=createContext<TravelState|null>(null);
export function TravelProvider({children,initialSettings,initialPackages}:{children:ReactNode;initialSettings:TourSetting[];initialPackages:Tour[]}){
 const {user}=useAuth();const previousUser=useRef<string|null>(null);
 const [tours,setTours]=useState(initialTours); const [wishlist,setWishlist]=useState<string[]>([]); const [bookings,setBookings]=useState<DemoBooking[]>([]);
 useEffect(()=>{if(previousUser.current&&previousUser.current!==user?.id){setWishlist([]);setBookings([]);}previousUser.current=user?.id??null;},[user?.id]);
 const settings=useQuery({...tourSettingsQuery(),initialData:initialSettings});const packages=useQuery({...tourPackagesQuery(),initialData:initialPackages});const adminTours=applyTourSettings([...tours,...(packages.data??[])],settings.data??[]);
 return <TravelContext.Provider value={{tours:adminTours.filter(t=>!t.hidden),adminTours,setTours,wishlist,toggleWishlist:(id)=>setWishlist(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]),bookings,addBooking:b=>setBookings(bs=>[b,...bs]),cancelBooking:id=>setBookings(bs=>bs.map(b=>b.id===id?{...b,status:'Cancelled'}:b))}}>{children}</TravelContext.Provider>;
}
export function useTravel(){const c=useContext(TravelContext); if(!c)throw new Error('TravelProvider missing'); return c;}
