const HHMM = /^(\d{1,2}):(\d{2})$/

/** Minutes since midnight for a "HH:MM" string; invalid input sorts last. */
export function toMinutes(t: string): number {
  const m = HHMM.exec(t)
  return m ? Number(m[1]) * 60 + Number(m[2]) : Number.POSITIVE_INFINITY
}

export function isValidTime(t: string): boolean {
  const m = /^(\d{2}):(\d{2})$/.exec(t)
  return !!m && Number(m[1]) < 24 && Number(m[2]) < 60
}

/** "14:30" -> "02:30 PM", "00:05" -> "12:05 AM" */
export function formatTime12h(t: string): string {
  if (!isValidTime(t)) return '--:--'
  const h = Number(t.slice(0, 2))
  const h12 = h % 12 || 12
  return `${String(h12).padStart(2, '0')}:${t.slice(3, 5)} ${h >= 12 ? 'PM' : 'AM'}`
}

/** Normalise hour/minute (+ optional AM/PM) to "HH:MM", or null if out of range. */
export function to24h(hour: number, minute: number, meridiem?: string | null): string | null {
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || minute < 0 || minute > 59) return null
  let h = hour
  if (meridiem) {
    if (hour < 1 || hour > 12) return null
    h = (hour % 12) + (meridiem.toUpperCase() === 'PM' ? 12 : 0)
  } else if (hour < 0 || hour > 23) {
    return null
  }
  return `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/** Returns a new array sorted chronologically (stable); the input is never mutated. */
export function sortByTime<T>(items: readonly T[], getTime: (item: T) => string): T[] {
  return [...items].sort((a, b) => toMinutes(getTime(a)) - toMinutes(getTime(b)))
}

/** Signed difference "time vs base", e.g. "+1h 30m", "−45m"; null when equal/invalid. */
export function formatVariance(time: string, base: string): string | null {
  if (!isValidTime(time) || !isValidTime(base)) return null
  const diff = toMinutes(time) - toMinutes(base)
  if (diff === 0) return null
  const abs = Math.abs(diff)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  const body = [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ')
  return `${diff > 0 ? '+' : '−'}${body}`
}

export function formatLongDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export function mapsUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
}
