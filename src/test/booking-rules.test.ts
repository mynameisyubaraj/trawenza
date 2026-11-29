import {describe,expect,it} from 'vitest';
import {bookingSteps,upcomingDates,validDetails,validParty} from '@/lib/booking-rules';
import {initialTours} from '@/lib/travel-data';

const info={name:'Test Traveller',email:'traveller@example.com',phone:'9000000000',age:'25',requirements:''};
describe('booking eligibility',()=>{
 it('requires at least one adult',()=>{expect(validParty(0,2,16)).toBe(false);expect(validParty(1,2,16)).toBe(true);});
 it('limits parties to package capacity',()=>{expect(validParty(15,1,16)).toBe(true);expect(validParty(16,1,16)).toBe(false);});
 it('rejects fractional and negative travellers',()=>{expect(validParty(1.5,0,16)).toBe(false);expect(validParty(1,-1,16)).toBe(false);});
 it('requires valid lead traveller information',()=>{expect(validDetails(info)).toBe(true);expect(validDetails({...info,email:'invalid'})).toBe(false);expect(validDetails({...info,phone:'123'})).toBe(false);expect(validDetails({...info,age:'0'})).toBe(false);expect(validDetails({...info,age:'1.5'})).toBe(false);});
 it('rejects past or unlisted departures at confirmation',()=>{const tour=initialTours[0];if(!tour)throw new Error('Tour missing');expect(upcomingDates(tour,'2026-12-20')).toEqual(['2026-12-26','2027-01-09','2027-01-16','2027-02-06']);expect(bookingSteps(tour,'2026-12-19',2,0,info,'2026-12-20')).toEqual([false,true,true]);expect(bookingSteps(tour,'2026-12-27',2,0,info,'2026-12-20')).toEqual([false,true,true]);expect(bookingSteps(tour,'2026-12-26',2,0,info,'2026-12-20')).toEqual([true,true,true]);});
});