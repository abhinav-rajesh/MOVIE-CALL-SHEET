import { describe, expect, it } from 'vitest'
import { formatTime12h, formatVariance, sortByTime, to24h } from '../timeUtils'

describe('sortByTime', () => {
  it('orders out-of-order entries chronologically without mutating input', () => {
    const input = [{ time: '11:00' }, { time: '07:15' }, { time: '14:15' }, { time: '09:30' }]
    const sorted = sortByTime(input, (i) => i.time)
    expect(sorted.map((i) => i.time)).toEqual(['07:15', '09:30', '11:00', '14:15'])
    expect(input[0].time).toBe('11:00')
  })

  it('handles midnight edge cases (00:00 first, 23:59 last) and stable ties', () => {
    const input = [{ t: '23:59', n: 1 }, { t: '00:00', n: 2 }, { t: '12:00', n: 3 }, { t: '12:00', n: 4 }]
    expect(sortByTime(input, (i) => i.t).map((i) => i.n)).toEqual([2, 3, 4, 1])
  })
})

describe('time formatting', () => {
  it('formats 24h strings as 12h AM/PM', () => {
    expect(formatTime12h('14:30')).toBe('02:30 PM')
    expect(formatTime12h('00:05')).toBe('12:05 AM')
    expect(formatTime12h('12:00')).toBe('12:00 PM')
    expect(formatTime12h('nope')).toBe('--:--')
  })

  it('converts 12h input to 24h', () => {
    expect(to24h(12, 0, 'AM')).toBe('00:00')
    expect(to24h(12, 30, 'PM')).toBe('12:30')
    expect(to24h(8, 30, 'pm')).toBe('20:30')
    expect(to24h(7, 0)).toBe('07:00')
    expect(to24h(25, 0)).toBeNull()
    expect(to24h(13, 0, 'PM')).toBeNull()
  })

  it('describes call-time variance against general call', () => {
    expect(formatVariance('07:00', '05:30')).toBe('+1h 30m')
    expect(formatVariance('05:00', '05:30')).toBe('−30m')
    expect(formatVariance('05:30', '05:30')).toBeNull()
  })
})
