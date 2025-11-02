import { NextResponse } from 'next/server';

function crlf(input: string): string { return input.replace(/\n/g, '\r\n'); }

export async function GET() {
  const now = new Date();
  const dtstamp = formatICSDateUTC(now);
  const dtstartFloating = '20250101T130000'; // 1:00 PM, floating time (no TZ)
  const uid = `asmr-daily-${Date.now()}@agentic-66d3b22d`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ASMR Daily Short//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:ASMR Daily Short',
    'X-WR-TIMEZONE:LOCAL',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstartFloating}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:ASMR Daily Short',
    'DESCRIPTION:Open https://agentic-66d3b22d.vercel.app to watch today\'s short.',
    'URL:https://agentic-66d3b22d.vercel.app',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT0M',
    'DESCRIPTION:ASMR Daily Short',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\n');

  return new NextResponse(crlf(lines), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="asmr-daily.ics"'
    }
  });
}

function pad(n: number): string { return n.toString().padStart(2, '0'); }
function formatICSDateUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const h = pad(date.getUTCHours());
  const mi = pad(date.getUTCMinutes());
  const s = pad(date.getUTCSeconds());
  return `${y}${m}${d}T${h}${mi}${s}Z`;
}
