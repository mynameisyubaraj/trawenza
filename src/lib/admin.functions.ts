import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {requireAdminAccess,tourSettingSchema} from './admin-rules';
import {tourPackageSchema,packageToTour} from './tour-package-rules';
import {initialTours} from './travel-data';
export const getAdminAccess=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(error)throw new Error('Could not verify administrator access.');return {isAdmin:data===true};
});
export const saveTourSetting=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>tourSettingSchema.parse(input)).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(role.error)throw new Error('Could not verify administrator access.');requireAdminAccess(role.data===true);
 if(!initialTours.some(t=>t.id===data.tourId)){const existing=await context.supabase.from('tour_packages').select('id').eq('id',data.tourId).maybeSingle();if(existing.error||!existing.data)throw new Error('Tour package not found.');}
 const result=await context.supabase.from('tour_settings').upsert({tour_id:data.tourId,price:data.price,hidden:data.hidden,updated_at:new Date().toISOString()},{onConflict:'tour_id'}).select('tour_id,price,hidden').single();
 if(result.error)throw new Error('Package settings could not be saved. Please try again.');return result.data;
});

export const createTourPackage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>tourPackageSchema.parse(input)).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(role.error)throw new Error('Could not verify administrator access.');requireAdminAccess(role.data===true);
 const result=await context.supabase.from('tour_packages').insert({title:data.title,destination_id:data.destinationId,category:data.category,days:data.days,nights:data.nights,price:data.price,description:data.description,departure:data.departure,capacity:data.capacity,dates:data.dates}).select('id,title,destination_id,category,days,nights,price,description,departure,capacity,dates').single();
 if(result.error)throw new Error('Could not create the tour package. Please try again.');return packageToTour(result.data);
});
