import type { DemoBooking } from './travel-context';
import type { Tour } from './travel-data';

const escapeText = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
export function bookingCalendar(booking: DemoBooking, tour: Tour) {
  const end = new Date(`${booking.date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + tour.days);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TravelEase//Booking Preview//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:${booking.id}@travelease`,
    `DTSTAMP:${booking.createdAt.replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART;VALUE=DATE:${booking.date.replace(/-/g, '')}`,
    `DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replace(/-/g, '')}`,
    `SUMMARY:${escapeText(`PREVIEW — ${tour.title}`)}`,
    `LOCATION:${escapeText(tour.departure)}`,
    'DESCRIPTION:DEMO PAYMENT — no money charged and no trip reserved.',
    `STATUS:${booking.status === 'Cancelled' ? 'CANCELLED' : 'TENTATIVE'}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
export function downloadBookingCalendar(booking: DemoBooking, tour: Tour) {
  const url = URL.createObjectURL(new Blob([bookingCalendar(booking, tour)], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${booking.id}-preview.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}