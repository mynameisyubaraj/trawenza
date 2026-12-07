import {describe,it,expect} from 'vitest';
import {requireAdminAccess,tourSettingSchema,applyTourSettings} from '@/lib/admin-rules';
import {initialTours} from '@/lib/travel-data';
describe('admin package rules',()=>{
 it('rejects operations without an admin role',()=>{expect(()=>requireAdminAccess(false)).toThrow('Administrator access required.');});
 it('accepts operations with a verified admin role',()=>{expect(()=>requireAdminAccess(true)).not.toThrow();});
 it('requires package prices of at least 1000 rupees',()=>{expect(tourSettingSchema.safeParse({tourId:'tour-1',price:999,hidden:false}).success).toBe(false);expect(tourSettingSchema.safeParse({tourId:'tour-1',price:1000,hidden:false}).success).toBe(true);});
 it('rejects nonexistent packages and fractional prices',()=>{expect(tourSettingSchema.safeParse({tourId:'unknown',price:1000,hidden:false}).success).toBe(false);expect(tourSettingSchema.safeParse({tourId:'tour-1',price:1000.5,hidden:false}).success).toBe(false);});
 it('uses saved admin prices throughout the tour context',()=>{expect(applyTourSettings(initialTours,[{tour_id:'tour-1',price:15999,hidden:false}]).find(t=>t.id==='tour-1')?.price).toBe(15999);});
 it('marks hidden tours for exclusion from public catalog',()=>{expect(applyTourSettings(initialTours,[{tour_id:'tour-1',price:null,hidden:true}]).filter(t=>!t.hidden).some(t=>t.id==='tour-1')).toBe(false);});
});
