import type { CallSheetState } from '../types/callsheet'

export function sampleShoot(): CallSheetState {
  return {
    shootMeta: {
      title: 'The Last Ferry',
      date: '2026-12-18',
      location: 'Pier 4, Ferry Terminal Road, Kochi',
      generalCall: '05:30',
    },
    scenes: [
      { id: 's1', sceneNumber: '12A', time: '07:00', description: 'EXT. PIER 4 - DAWN — Vikram arrives with briefcase', setLocation: 'North Dock Gate', castIds: ['c1'] },
      { id: 's2', sceneNumber: '14B', time: '09:30', description: 'INT. CAFE - DAY — Mira hands over the envelope', setLocation: 'Harbour Cafe, back room', castIds: ['c1', 'c2'] },
      { id: 's3', sceneNumber: '15B', time: '11:45', description: 'EXT. SPICE MARKET - DAY — Chase through the stalls', castIds: ['c1', 'c3'] },
      { id: 's4', sceneNumber: '21', time: '19:30', description: 'INT. WAREHOUSE - NIGHT — Showdown at the loading bay', setLocation: 'Warehouse 9', castIds: ['c1', 'c2', 'c3'] },
    ],
    cast: [
      { id: 'c1', actor: 'Arjun Mehta', character: 'Vikram', callTime: '05:30' },
      { id: 'c2', actor: 'Priya Nair', character: 'Mira', callTime: '08:00' },
      { id: 'c3', actor: 'Rohan Das', character: 'Inspector Kale', callTime: '10:30' },
    ],
  }
}

export function blankSheet(): CallSheetState {
  return { shootMeta: { title: '', date: '', location: '', generalCall: '06:00' }, scenes: [], cast: [] }
}
