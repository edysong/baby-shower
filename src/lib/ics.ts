import { EVENT } from '../config/event'

export function downloadIcs() {
  const start = new Date(EVENT.dateISO)
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000)

  const pad = (n: number) => String(n).padStart(2, '0')
  const fmt = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Baby Shower Emmanuel//ES',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Baby shower de ${EVENT.babyName}`,
    `DESCRIPTION:${EVENT.parents} te invitan\\n${EVENT.message}`,
    `LOCATION:${EVENT.placeName}`,
    `URL:${EVENT.mapsUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `baby-shower-${EVENT.babyName.toLowerCase()}.ics`
  a.click()
  URL.revokeObjectURL(url)
}
