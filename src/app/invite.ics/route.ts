import { EVENT, SITE_URL } from "@/lib/event";

export const dynamic = "force-static";

const toICS = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

// سطر ICS لازم يتطوى عند 75 بايت تقريباً؛ النص قصير فكفاية نهرّب الفواصل
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\;").replace(/\n/g, "\\n");

export function GET() {
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//AR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:ahmed-sara-20270312@invitation",
    `DTSTAMP:${toICS("2026-12-01T00:00:00Z")}`,
    `DTSTART:${toICS(EVENT.startISO)}`,
    `DTEND:${toICS(EVENT.endISO)}`,
    `SUMMARY:${esc(`فرح ${EVENT.groom} & ${EVENT.bride}`)}`,
    `LOCATION:${esc(`${EVENT.venue.name}، ${EVENT.venue.address}`)}`,
    `DESCRIPTION:${esc(`${EVENT.skyPhrase}\n${SITE_URL}`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:بكرة الفرح",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ahmed-sara-wedding.ics"',
    },
  });
}
