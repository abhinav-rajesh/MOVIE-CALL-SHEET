import type { Scene } from '../types/callsheet'
import { makeId } from './id'
import { to24h } from './timeUtils'

export interface ParsedScene {
  raw: string
  sceneNumber: string
  time: string
  description: string
  valid: boolean
  error?: string
}

const TIME_RE = /\b(\d{1,2}):(\d{2})\s*(AM|PM)?/i
const SCENE_RE = /^(?:sc(?:ene)?\.?\s*)?(\d+[A-Z]{0,2}\d*)(?=[\s\-–—|:,.)]|$)/i
const EDGE_SEP = /^[\s\-–—|:,]+|[\s\-–—|:,]+$/g

function parseLine(raw: string): ParsedScene {
  const fail = (error: string, extra: Partial<ParsedScene> = {}): ParsedScene => ({
    raw, sceneNumber: '', time: '', description: '', valid: false, error, ...extra,
  })

  const t = TIME_RE.exec(raw)
  if (!t) return fail('No time found')
  const time = to24h(Number(t[1]), Number(t[2]), t[3])
  if (!time) return fail('Invalid time')

  const rest = (raw.slice(0, t.index) + ' ' + raw.slice(t.index + t[0].length)).replace(EDGE_SEP, '')
  const s = SCENE_RE.exec(rest)
  if (!s) return fail('No scene number found', { time })
  const sceneNumber = s[1].toUpperCase()
  const description = rest.slice(s[0].length).replace(EDGE_SEP, '').replace(/\s+/g, ' ')
  if (!description) return fail('No description found', { time, sceneNumber })

  return { raw, sceneNumber, time, description, valid: true }
}

/** Deterministic pipeline: split lines → time → scene number → clean description. */
export function parseSceneLines(text: string): ParsedScene[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(parseLine)
}

export function toScenes(parsed: ParsedScene[]): Scene[] {
  return parsed
    .filter((p) => p.valid)
    .map((p) => ({ id: makeId(), sceneNumber: p.sceneNumber, time: p.time, description: p.description, castIds: [] }))
}

export interface SlugTags {
  ie: 'INT' | 'EXT' | 'INT/EXT' | null
  tod: 'DAWN' | 'DAY' | 'DUSK' | 'NIGHT' | null
}

/** Pull INT/EXT and time-of-day tags out of a slugline for the status pills. */
export function parseSlugTags(description: string): SlugTags {
  const ieMatch = /\b(INT\/EXT|EXT\/INT|INT|EXT)\b/i.exec(description)
  const todMatch = /\b(DAWN|DAY|DUSK|NIGHT)\b/i.exec(description)
  const ieRaw = ieMatch?.[1].toUpperCase()
  const ie = !ieRaw ? null : ieRaw === 'INT' || ieRaw === 'EXT' ? ieRaw : 'INT/EXT'
  return { ie, tod: (todMatch?.[1].toUpperCase() as SlugTags['tod']) ?? null }
}
