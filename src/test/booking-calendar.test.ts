import {describe,expect,it} from 'vitest';
import {bookingCalendar} from '@/lib/booking-calendar';
import {initialTours} from '@/lib/travel-data';
import type {DemoBooking} from '@/lib/travel-context';

const booking:DemoBooking={id:'TE-TEST',tourId:'tour-1',date:'2026-12-12',adults:2,children:0,name:'Test Traveller',email:'traveller@example.com',phone:'9000000000',requirements:'',total:18898,status:'Preview confirmed',payment:'Demo — no charge',createdAt:'2026-11-29T07:58:00.000Z'};
describe('booking calendar',()=>{
 it('exports a tentative all-day event covering the full trip',()=>{const tour=initialTours[0];if(!tour)throw new Error('Tour missing');const result=bookingCalendar(booking,tour);expect(result).toContain('DTSTART;VALUE=DATE:20261212\r\n');expect(result).toContain('DTEND;VALUE=DATE:20261216\r\n');expect(result).toContain('DTSTAMP:20261129T075800Z');expect(result).toContain('STATUS:TENTATIVE');});
 it('does not include traveller contact information',()=>{const tour=initialTours[0];if(!tour)throw new Error('Tour missing');const result=bookingCalendar(booking,tour);expect(result).not.toContain(booking.email);expect(result).not.toContain(booking.phone);});
 it('preserves cancellation and escapes calendar fields',()=>{const tour=initialTours[0];if(!tour)throw new Error('Tour missing');const result=bookingCalendar({...booking,status:'Cancelled'},{...tour,title:'Trip, stay; explore\nIndia'});expect(result).toContain('STATUS:CANCELLED');expect(result).toContain('Trip\\, stay\\; explore\\nIndia');});
});