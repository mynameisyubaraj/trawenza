import darjeeling from '@/assets/darjeeling.jpg.asset.json';
import goa from '@/assets/goa.jpg.asset.json';
import kashmir from '@/assets/kashmir.jpg.asset.json';
import bali from '@/assets/bali.jpg.asset.json';
import kerala from '@/assets/kerala.jpg.asset.json';
import jaipur from '@/assets/jaipur.jpg.asset.json';
import manali from '@/assets/manali.jpg.asset.json';
import maldives from '@/assets/maldives.jpg.asset.json';
import sikkim from '@/assets/sikkim.jpg.asset.json';
import meghalaya from '@/assets/meghalaya.jpg.asset.json';
import varanasi from '@/assets/varanasi.jpg.asset.json';
import andaman from '@/assets/andaman.jpg.asset.json';
export type Destination = { id:string; name:string; region:string; country:string; description:string; image:string; price:number; season:string; category:string; lat:number; lng:number };
export const destinations: Destination[] = [
 {id:'darjeeling',name:'Darjeeling',region:'West Bengal',country:'India',description:'Misty mountain mornings, emerald tea gardens and the charm of the Himalayan railway.',image:darjeeling.url,price:8999,season:'March – May, October – November',category:'Mountain Trips',lat:27.041,lng:88.266},
 {id:'goa',name:'Goa',region:'Western India',country:'India',description:'Sun-kissed beaches, Portuguese lanes and slow days by the Arabian Sea.',image:goa.url,price:7499,season:'November – February',category:'Beach Holidays',lat:15.49,lng:73.82},
 {id:'kashmir',name:'Kashmir',region:'Jammu & Kashmir',country:'India',description:'Houseboats on Dal Lake and snow-capped peaks in the valley of dreams.',image:kashmir.url,price:18999,season:'March – October',category:'Mountain Trips',lat:34.08,lng:74.79},
 {id:'bali',name:'Bali',region:'Indonesia',country:'Indonesia',description:'Terraced rice fields, sacred temples and spectacular island sunsets.',image:bali.url,price:32999,season:'April – October',category:'Honeymoon',lat:-8.41,lng:115.18},
 {id:'kerala',name:'Kerala',region:'South India',country:'India',description:'Drift through tranquil backwaters and discover fragrant spice plantations.',image:kerala.url,price:12999,season:'September – March',category:'Family Vacation',lat:9.49,lng:76.33},
 {id:'jaipur',name:'Jaipur',region:'Rajasthan',country:'India',description:'Palaces, pink streets and timeless stories from the heart of royal Rajasthan.',image:jaipur.url,price:6999,season:'October – March',category:'Weekend Getaways',lat:26.91,lng:75.78},
 {id:'manali',name:'Manali',region:'Himachal Pradesh',country:'India',description:'Fresh mountain air, alpine trails and adventures in the Kullu Valley.',image:manali.url,price:10999,season:'March – June, December – February',category:'Adventure',lat:32.24,lng:77.19},
 {id:'sikkim',name:'Sikkim',region:'Northeast India',country:'India',description:'Peaceful monasteries, Himalayan vistas and winding roads above the clouds.',image:sikkim.url,price:14999,season:'March – May, October – December',category:'Mountain Trips',lat:27.33,lng:88.61},
 {id:'meghalaya',name:'Meghalaya',region:'Northeast India',country:'India',description:'Living root bridges, cascading waterfalls and villages nestled in the clouds.',image:meghalaya.url,price:11999,season:'October – April',category:'Adventure',lat:25.57,lng:91.88},
 {id:'andaman',name:'Andaman',region:'Andaman Islands',country:'India',description:'Pristine island beaches, colourful coral reefs and turquoise water.',image:andaman.url,price:22999,season:'October – May',category:'Beach Holidays',lat:11.62,lng:92.73},
 {id:'varanasi',name:'Varanasi',region:'Uttar Pradesh',country:'India',description:'Sunrise boat rides and the soul-stirring evening aarti along the Ganges.',image:varanasi.url,price:5999,season:'October – March',category:'Religious Tours',lat:25.31,lng:83.01},
 {id:'maldives',name:'Maldives',region:'Indian Ocean',country:'Maldives',description:'Overwater villas, crystalline lagoons and a little slice of island paradise.',image:maldives.url,price:54999,season:'November – April',category:'Honeymoon',lat:4.17,lng:73.51},
];
export const categories = ['Adventure','Family Vacation','Honeymoon','Solo Travel','Beach Holidays','Mountain Trips','Religious Tours','Weekend Getaways'];
export type Tour = {id:string; destinationId:string; title:string; category:string; days:number; nights:number; price:number; rating:number; reviews:number; badge:string; description:string; departure:string; capacity:number; dates:string[]};
const rows: [string,string,string,number,number,number,string,string][] = [
 ['darjeeling','Darjeeling Himalayan Escape','Mountain Trips',4,8999,4.8,'Bestseller','Kolkata'],
 ['goa','Goa Beachside Bliss','Beach Holidays',5,12499,4.9,'Popular choice','Mumbai'],
 ['kashmir','Kashmir: Paradise on Earth','Family Vacation',6,24999,4.9,'Limited seats','Delhi'],
 ['bali','Bali Island Discovery','Honeymoon',7,32999,4.8,'International','Bengaluru'],
 ['kerala','Kerala Backwater Retreat','Family Vacation',5,16999,4.7,'Slow travel','Kochi'],
 ['jaipur','Royal Rajasthan Weekend','Weekend Getaways',3,6999,4.6,'Great value','Delhi'],
 ['manali','Manali Mountain Adventure','Adventure',5,10999,4.8,'Adventure','Delhi'],
 ['sikkim','Sikkim Above the Clouds','Mountain Trips',6,14999,4.9,'Bestseller','Kolkata'],
 ['meghalaya','Meghalaya Wild & Wonderful','Adventure',5,11999,4.7,'Offbeat','Guwahati'],
 ['andaman','Andaman Island Hopping','Beach Holidays',6,22999,4.9,'Island escape','Chennai'],
 ['varanasi','Sacred Varanasi Journey','Religious Tours',3,5999,4.8,'Cultural','Delhi'],
 ['maldives','Maldives Overwater Escape','Honeymoon',5,54999,4.9,'Luxury','Mumbai'],
 ['goa','Goa Solo Explorer','Solo Travel',3,7499,4.6,'Solo friendly','Mumbai'],
 ['kerala','Munnar & Thekkady Trails','Adventure',4,12999,4.7,'Nature','Kochi'],
 ['kashmir','Gulmarg Winter Wonderland','Mountain Trips',4,18999,4.8,'Winter special','Delhi'],
];
export const initialTours:Tour[]=rows.map((r,i)=>({id:`tour-${i+1}`,destinationId:r[0],title:r[1],category:r[2],days:r[3],nights:r[3]-1,price:r[4],rating:r[5],reviews:87+i*13,badge:r[6],departure:r[7],capacity:16,description:`Discover ${destinations.find(d=>d.id===r[0])?.name ?? r[0]} with handpicked stays, thoughtful experiences and time to make the journey your own.`,dates:['2026-12-12','2026-12-19','2026-12-26','2027-01-09','2027-01-16','2027-02-06']}));
export const currency=(amount:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount);
export const destinationFor=(tour:Tour)=>destinations.find(d=>d.id===tour.destinationId) ?? destinations[0];
export const displayDate=(value:string)=>new Date(`${value}T12:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export type SearchFilters={destination:string; budget:number; category:string; duration:number; rating:number; sort:string; departure:string; date:string; query:string; travellers?:number};
export const filterTours=(tours:Tour[],f:SearchFilters)=>{
 const result=tours.filter(t=>(!f.destination||t.destinationId===f.destination)&&t.price<=f.budget&&(!f.category||t.category===f.category)&&(!f.duration||t.days<=f.duration)&&t.rating>=f.rating&&(!f.departure||t.departure===f.departure)&&(!f.date||t.dates.includes(f.date))&&(!f.travellers||t.capacity>=f.travellers)&&(!f.query||`${t.title} ${destinationFor(t)?.name}`.toLowerCase().includes(f.query.trim().toLowerCase())));
 return result.sort((a,b)=>f.sort==='low'?a.price-b.price:f.sort==='high'?b.price-a.price:f.sort==='rating'?b.rating-a.rating:b.reviews-a.reviews);
};
export const demoTotals=(price:number,adults:number,children:number)=>{
 const base=price*(adults+children); const tax=Math.round(base*.05); return {base,tax,discount:0,total:base+tax};
};
