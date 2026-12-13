import { z } from 'zod';
import { initialTours,type Tour } from './travel-data';
export const tourSettingSchema = z.object({
 tourId: z.string().refine(id=>initialTours.some(t=>t.id===id)||z.uuid().safeParse(id).success,'Tour package not found.'),
 price: z.number().int().min(1000,'Price must be at least ₹1,000.').max(10000000),
 hidden: z.boolean(),
});
export type TourSetting={tour_id:string;price:number|null;hidden:boolean};
export function applyTourSettings(tours:Tour[],settings:TourSetting[]){return tours.map(t=>{const setting=settings.find(s=>s.tour_id===t.id);return {...t,price:setting?.price??t.price,hidden:setting?.hidden??false};});}
export function requireAdminAccess(isAdmin:boolean){if(!isAdmin)throw new Error('Administrator access required.');}
