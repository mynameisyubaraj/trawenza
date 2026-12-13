import {describe,it,expect} from 'vitest';
import {tourPackageSchema,packageToTour} from '@/lib/tour-package-rules';
import {applyTourSettings,tourSettingSchema} from '@/lib/admin-rules';
const future=new Date();future.setUTCFullYear(future.getUTCFullYear()+1);const date=future.toISOString().slice(0,10);
const valid={title:'Goa family escape',destinationId:'goa',category:'Family Vacation',days:5,nights:4,price:12000,description:'Visit Goa beaches and enjoy a relaxed family holiday.',departure:'Mumbai',capacity:12,dates:[date]};
describe('tour creation',()=>{
 it('accepts the complete owner-entered tour plan',()=>{expect(tourPackageSchema.parse(valid)).toEqual(valid);});
 it('requires a known destination and travel style',()=>{expect(tourPackageSchema.safeParse({...valid,destinationId:'unknown'}).success).toBe(false);expect(tourPackageSchema.safeParse({...valid,category:'unknown'}).success).toBe(false);});
 it('requires an integer INR price of at least 1000',()=>{expect(tourPackageSchema.safeParse({...valid,price:999}).success).toBe(false);expect(tourPackageSchema.safeParse({...valid,price:1000.5}).success).toBe(false);expect(tourPackageSchema.safeParse({...valid,price:1000}).success).toBe(true);});
 it('rejects nights beyond days and invalid capacity',()=>{expect(tourPackageSchema.safeParse({...valid,nights:6}).success).toBe(false);expect(tourPackageSchema.safeParse({...valid,capacity:0}).success).toBe(false);});
 it('requires valid upcoming travel dates',()=>{for(const dates of [[],['2020-01-01'],['2030-02-30'],['invalid']])expect(tourPackageSchema.safeParse({...valid,dates}).success).toBe(false);});
 it('deduplicates travel dates',()=>{expect(tourPackageSchema.parse({...valid,dates:[date,date]}).dates).toEqual([date]);});
 it('projects saved tours without invented reviews and applies price/visibility',()=>{const tour=packageToTour({id:'a3fc5c01-bcf2-4f78-800b-e01a12c037ef',title:valid.title,destination_id:'goa',category:valid.category,days:5,nights:4,price:12000,description:valid.description,departure:'Mumbai',capacity:12,dates:[date]});expect(tour.reviews).toBe(0);expect(tour.rating).toBe(0);expect(tourSettingSchema.safeParse({tourId:tour.id,price:15000,hidden:true}).success).toBe(true);expect(applyTourSettings([tour],[{tour_id:tour.id,price:15000,hidden:true}])[0]).toMatchObject({price:15000,hidden:true});});
});
