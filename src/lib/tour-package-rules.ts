import {z} from 'zod';
import {categories,destinations,type Tour} from './travel-data';
const validDate=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
export const tourPackageSchema=z.object({
 title:z.string().trim().min(3,'Enter a title of at least 3 characters.').max(120),
 destinationId:z.string().refine(id=>destinations.some(d=>d.id===id),'Choose a destination.'),
 category:z.string().refine(c=>categories.includes(c),'Choose a travel style.'),
 days:z.number().int().min(1).max(60), nights:z.number().int().min(0).max(60),
 price:z.number().int().min(1000,'Price must be at least ₹1,000.').max(10000000),
 description:z.string().trim().min(20,'Describe the tour in at least 20 characters.').max(5000),
 departure:z.string().trim().min(2,'Enter a departure city.').max(100),
 capacity:z.number().int().min(1).max(100),
 dates:z.array(z.string().refine(validDate,'Use valid dates in YYYY-MM-DD format.').refine(d=>d>=new Date().toISOString().slice(0,10),'Travel dates must be today or later.')).min(1,'Add at least one travel date.').max(100).transform(d=>[...new Set(d)].sort()),
}).refine(t=>t.nights<=t.days,{path:['nights'],message:'Nights cannot exceed the number of days.'});
export type TourPackageInput=z.infer<typeof tourPackageSchema>;
export type TourPackageRow={id:string;title:string;destination_id:string;category:string;days:number;nights:number;price:number;description:string;departure:string;capacity:number;dates:string[]};
export function packageToTour(row:TourPackageRow):Tour{return {id:row.id,title:row.title,destinationId:row.destination_id,category:row.category,days:row.days,nights:row.nights,price:row.price,description:row.description,departure:row.departure,capacity:row.capacity,dates:row.dates,rating:0,reviews:0,badge:'New tour'};}
