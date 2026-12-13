import { describe, expect, it } from 'vitest'
import { decodeState, encodeState } from '../shareCodec'
import { sampleShoot } from '../sampleData'
import { parseSceneLines, parseSlugTags, toScenes } from '../sceneParser'

describe('parseSceneLines', () => {
  it('parses the blueprint example in three different formats', () => {
    const rows = parseSceneLines(
      [
        '07:00 - Sc 12A - EXT. FERRY TERMINAL - DAWN (Hero arrives)',
        '8:30 AM | 14 | Confrontation on the dock',
        '10:15 - Scene 15B - Chase through spice market',
      ].join('\n'),
    )
    expect(rows.every((r) => r.valid)).toBe(true)
    expect(rows[0]).toMatchObject({ time: '07:00', sceneNumber: '12A', description: 'EXT. FERRY TERMINAL - DAWN (Hero arrives)' })
    expect(rows[1]).toMatchObject({ time: '08:30', sceneNumber: '14', description: 'Confrontation on the dock' })
    expect(rows[2]).toMatchObject({ time: '10:15', sceneNumber: '15B', description: 'Chase through spice market' })
  })

  it('normalises PM and midnight, skips blanks, and flags bad lines', () => {
    const rows = parseSceneLines('\n2:45 PM - 9 - INT. LAB - NIGHT\n\n12:10 AM | 3 | Opening shot\nno time here\n09:00 - Sc 4')
    expect(rows).toHaveLength(4)
    expect(rows[0].time).toBe('14:45')
    expect(rows[1].time).toBe('00:10')
    expect(rows[2]).toMatchObject({ valid: false, error: 'No time found' })
    expect(rows[3]).toMatchObject({ valid: false, error: 'No description found' })
  })

  it('creates scenes only from valid rows', () => {
    const scenes = toScenes(parseSceneLines('07:00 - 1 - A\nbad line'))
    expect(scenes).toHaveLength(1)
    expect(scenes[0].id).toBeTruthy()
  })
})

describe('parseSlugTags', () => {
  it('extracts INT/EXT and time of day', () => {
    expect(parseSlugTags('EXT. PIER 4 - DAWN — arrives')).toEqual({ ie: 'EXT', tod: 'DAWN' })
    expect(parseSlugTags('Chase through market')).toEqual({ ie: null, tod: null })
  })
})

describe('share codec', () => {
  it('round-trips state through the URL encoding', () => {
    const s = sampleShoot()
    expect(decodeState(encodeState(s))).toEqual(s)
    expect(decodeState('garbage')).toBeNull()
  })
})
