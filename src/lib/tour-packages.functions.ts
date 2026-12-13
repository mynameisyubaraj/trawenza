import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {catalogClient} from './public-catalog.server';
import {packageToTour} from './tour-package-rules';
import {initialTours} from './travel-data';
export const listTourPackages=createServerFn({method:'GET'}).handler(async()=>{
 const {data,error}=await catalogClient().from('tour_packages').select('id,title,destination_id,category,days,nights,price,description,departure,capacity,dates').order('created_at',{ascending:false}).limit(1000);
 if(error)throw new Error('Could not load tour packages. Please try again.');return data.map(packageToTour);
});
export const getTourPackage=createServerFn({method:'GET'}).inputValidator((input:unknown)=>z.object({id:z.string().min(1).max(100)}).parse(input)).handler(async({data})=>{
 const seed=initialTours.find(t=>t.id===data.id);if(seed)return seed;
 const result=await catalogClient().from('tour_packages').select('id,title,destination_id,category,days,nights,price,description,departure,capacity,dates').eq('id',data.id).maybeSingle();
 if(result.error)throw new Error('Could not load this tour. Please try again.');return result.data?packageToTour(result.data):null;
});
