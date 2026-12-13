import LZString from 'lz-string'
import type { CallSheetState, CastMember, Scene } from '../types/callsheet'
import { isValidTime } from './timeUtils'

export const STORAGE_KEY = 'callsheet_v1_data'

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** Validate + sanitise unknown JSON into a CallSheetState (or null if unusable). */
export function sanitizeState(x: unknown): CallSheetState | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const m = o.shootMeta as Record<string, unknown> | undefined
  if (!m || typeof m !== 'object' || !Array.isArray(o.scenes) || !Array.isArray(o.cast)) return null

  const scenes: Scene[] = []
  for (const raw of o.scenes as Record<string, unknown>[]) {
    if (!raw || typeof raw !== 'object') continue
    const time = str(raw.time)
    if (!str(raw.id) || !str(raw.sceneNumber) || !isValidTime(time) || !str(raw.description)) continue
    scenes.push({
      id: str(raw.id), sceneNumber: str(raw.sceneNumber), time, description: str(raw.description),
      setLocation: str(raw.setLocation) || undefined,
      castIds: Array.isArray(raw.castIds) ? raw.castIds.filter((c): c is string => typeof c === 'string') : [],
    })
  }
  const cast: CastMember[] = []
  for (const raw of o.cast as Record<string, unknown>[]) {
    if (!raw || typeof raw !== 'object') continue
    const callTime = str(raw.callTime)
    if (!str(raw.id) || !str(raw.actor) || !isValidTime(callTime)) continue
    cast.push({ id: str(raw.id), actor: str(raw.actor), character: str(raw.character), callTime })
  }
  const generalCall = str(m.generalCall)
  return {
    shootMeta: { title: str(m.title), date: str(m.date), location: str(m.location), generalCall: isValidTime(generalCall) ? generalCall : '06:00' },
    scenes,
    cast,
  }
}

export function loadFromStorage(): CallSheetState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? sanitizeState(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function saveToStorage(state: CallSheetState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked — app still works in memory */
  }
}

export function encodeState(state: CallSheetState): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(state))
}

export function decodeState(code: string): CallSheetState | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(code)
    return json ? sanitizeState(JSON.parse(json)) : null
  } catch {
    return null
  }
}

export function readSharedFromUrl(search: string = window.location.search): CallSheetState | null {
  const code = new URLSearchParams(search).get('s')
  return code ? decodeState(code) : null
}

export function buildShareUrl(state: CallSheetState): string {
  return `${window.location.origin}${window.location.pathname}?s=${encodeState(state)}`
}
