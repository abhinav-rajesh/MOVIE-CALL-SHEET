export interface ShootMeta {
  title: string
  date: string // YYYY-MM-DD
  location: string
  generalCall: string // 24h "HH:MM"
}

export interface Scene {
  id: string
  sceneNumber: string
  time: string // 24h "HH:MM"
  description: string
  setLocation?: string
  castIds: string[]
}

export interface CastMember {
  id: string
  actor: string
  character: string
  callTime: string // 24h "HH:MM"
}

export interface CallSheetState {
  shootMeta: ShootMeta
  scenes: Scene[]
  cast: CastMember[]
}
