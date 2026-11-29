import type { Tour } from './travel-data';

export type TravellerDetails = { name: string; email: string; phone: string; age: string; requirements: string };
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const upcomingDates = (tour: Tour, today = todayISO()) => tour.dates.filter(date => date >= today);
export function validParty(adults: number, children: number, capacity: number) {
  return Number.isInteger(adults) && Number.isInteger(children) && adults >= 1 && children >= 0 && adults + children <= capacity;
}
export function validDetails(info: TravellerDetails) {
  return info.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(info.email.trim()) && /^\d{10}$/.test(info.phone.trim()) && Number.isInteger(Number(info.age)) && Number(info.age) > 0;
}
export function bookingSteps(tour: Tour, date: string, adults: number, children: number, info: TravellerDetails, today = todayISO()) {
  return [upcomingDates(tour, today).includes(date), validParty(adults, children, tour.capacity), validDetails(info)];
}