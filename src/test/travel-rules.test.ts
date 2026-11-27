import {describe,expect,it} from 'vitest';
import {demoTotals,filterTours,initialTours} from '@/lib/travel-data';
const base={destination:'',budget:100000,category:'',duration:0,rating:0,sort:'popular',departure:'',date:'',query:''};
describe('travel rules',()=>{
 it('adds 5% tax per traveller',()=>{expect(demoTotals(8999,2,1)).toEqual({base:26997,tax:1350,discount:0,total:28347});});
 it('filters by budget',()=>{expect(filterTours(initialTours,{...base,budget:7000}).every(t=>t.price<=7000)).toBe(true);});
 it('sorts low to high',()=>{const r=filterTours(initialTours,{...base,sort:'low'});expect(r[0]?.price).toBe(5999);});
});
