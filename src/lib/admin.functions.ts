import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {requireAdminAccess,tourSettingSchema} from './admin-rules';
export const getAdminAccess=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(error)throw new Error('Could not verify administrator access.');return {isAdmin:data===true};
});
export const saveTourSetting=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>tourSettingSchema.parse(input)).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(role.error)throw new Error('Could not verify administrator access.');requireAdminAccess(role.data===true);
 const result=await context.supabase.from('tour_settings').upsert({tour_id:data.tourId,price:data.price,hidden:data.hidden,updated_at:new Date().toISOString()},{onConflict:'tour_id'}).select('tour_id,price,hidden').single();
 if(result.error)throw new Error('Package settings could not be saved. Please try again.');return result.data;
});
