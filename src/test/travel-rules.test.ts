import {describe,expect,it} from 'vitest';
import {demoTotals,filterTours,initialTours} from '@/lib/travel-data';
const base={destination:'',budget:100000,category:'',duration:0,rating:0,sort:'popular',departure:'',date:'',query:''};
describe('travel rules',()=>{
 it('adds 5% tax per traveller',()=>{expect(demoTotals(8999,2,1)).toEqual({base:26997,tax:1350,discount:0,total:28347});});
 it('filters by budget',()=>{expect(filterTours(initialTours,{...base,budget:7000}).map(t=>t.id).sort()).toEqual(['tour-11','tour-6']);});
 it('sorts low to high',()=>{const r=filterTours(initialTours,{...base,sort:'low'});expect(r[0]?.price).toBe(5999);});
 it('filters by destination',()=>{expect(filterTours(initialTours,{...base,destination:'goa'}).map(t=>t.id).sort()).toEqual(['tour-13','tour-2']);});
 it('combines departure and category',()=>{expect(filterTours(initialTours,{...base,departure:'Delhi',category:'Adventure'}).map(t=>t.id)).toEqual(['tour-7']);});
 it('filters by available date',()=>{expect(filterTours(initialTours,{...base,date:'2026-12-13'})).toHaveLength(0);expect(filterTours(initialTours,{...base,date:'2026-12-12'})).toHaveLength(15);});
 it('respects party size',()=>{const first=initialTours[0];if(!first)throw new Error('Tour missing');const small={...first,capacity:2};expect(filterTours([small],{...base,travellers:3})).toEqual([]);expect(filterTours([small],{...base,travellers:2})).toEqual([small]);});
 it('handles trimmed queries',()=>{expect(filterTours(initialTours,{...base,query:'  solo  '}).map(t=>t.id)).toEqual(['tour-13']);});
 it('uses edited tour prices in totals',()=>{expect(demoTotals(15000,2,0)).toEqual({base:30000,tax:1500,discount:0,total:31500});});
});
