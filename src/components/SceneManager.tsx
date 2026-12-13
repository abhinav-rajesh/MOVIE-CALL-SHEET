import { AnimatePresence, motion } from 'framer-motion'
import { Check, ClipboardPaste, Clapperboard, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import type { CastMember, Scene } from '../types/callsheet'
import { parseSlugTags } from '../utils/sceneParser'
import { formatTime12h } from '../utils/timeUtils'
import PasteScenesModal from './PasteScenesModal'
import { Btn, Card, Field, Pill, inputCls } from './ui'

type SceneDraft = Omit<Scene, 'id'>

function SceneForm({ cast, initial, defaultTime, onSubmit, onCancel }: {
  cast: CastMember[]
  initial?: Scene
  defaultTime: string
  onSubmit: (s: SceneDraft) => void
  onCancel?: () => void
}) {
  const [sceneNumber, setSceneNumber] = useState(initial?.sceneNumber ?? '')
  const [time, setTime] = useState(initial?.time ?? defaultTime)
  const [description, setDescription] = useState(initial?.description ?? '')
  const [setLocation, setSetLocation] = useState(initial?.setLocation ?? '')
  const [castIds, setCastIds] = useState<string[]>(initial?.castIds ?? [])
  const [error, setError] = useState('')
  const numRef = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!sceneNumber.trim() || !time || !description.trim()) {
      setError('Scene number, time and description are required.')
      return
    }
    onSubmit({ sceneNumber: sceneNumber.trim(), time, description: description.trim(), setLocation: setLocation.trim() || undefined, castIds })
    if (!initial) {
      setSceneNumber(''); setDescription(''); setSetLocation(''); setCastIds([]); setError('')
      numRef.current?.focus()
    }
  }
  const toggle = (id: string) => setCastIds((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-[5.5rem_1fr] gap-3 sm:grid-cols-[6rem_9rem_1fr]">
        <Field label="Scene #"><input ref={numRef} className={`${inputCls} num`} value={sceneNumber} placeholder="12A" onChange={(e) => setSceneNumber(e.target.value)} /></Field>
        <Field label="Time"><input type="time" className={`${inputCls} num`} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <Field label="Description" className="col-span-2 sm:col-span-1">
          <input className={inputCls} value={description} placeholder="INT. CAFE - DAY — Mira hands over the envelope" onChange={(e) => setDescription(e.target.value)} />
        </Field>
      </div>
      <Field label="Set / location note (optional)">
        <input className={inputCls} value={setLocation} placeholder="North Dock Gate" onChange={(e) => setSetLocation(e.target.value)} />
      </Field>
      {cast.length > 0 && (
        <div>
          <span className="mb-1 block text-xs font-medium text-slate-500">Cast in scene</span>
          <div className="flex flex-wrap gap-1.5">
            {cast.map((c) => {
              const on = castIds.includes(c.id)
              return (
                <motion.button key={c.id} type="button" whileTap={{ scale: 0.96 }} onClick={() => toggle(c.id)} aria-pressed={on}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? 'border-obsidian bg-gold text-obsidian' : 'border-hairline bg-white text-slate-600 hover:bg-well'}`}>
                  {c.character || c.actor}
                </motion.button>
              )
            })}
          </div>
        </div>
      )}
      {error && <p className="text-xs font-medium text-rose-600" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Btn type="submit" variant="primary">{initial ? <><Check size={15} />Save scene</> : <><Plus size={15} />Add scene</>}</Btn>
        {onCancel && <Btn type="button" onClick={onCancel}>Cancel</Btn>}
      </div>
    </form>
  )
}

interface Props {
  scenes: Scene[] // already sorted chronologically
  cast: CastMember[]
  generalCall: string
  onAdd: (s: SceneDraft) => void
  onUpdate: (id: string, s: SceneDraft) => void
  onDelete: (id: string) => void
  onImport: (scenes: Scene[]) => void
}

export default function SceneManager({ scenes, cast, generalCall, onAdd, onUpdate, onDelete, onImport }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const castById = new Map(cast.map((c) => [c.id, c]))

  return (
    <Card title="Scenes" icon={<Clapperboard size={16} />}
      action={<Btn onClick={() => setPasteOpen(true)}><ClipboardPaste size={15} />Paste scene list</Btn>}>
      <SceneForm cast={cast} defaultTime={generalCall} onSubmit={onAdd} />
      <ul className="mt-4 divide-y divide-hairline border-t border-hairline">
        <AnimatePresence initial={false}>
          {scenes.map((s) => (
            <motion.li key={s.id} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="py-3 print:!transform-none print:!opacity-100">
              {editingId === s.id ? (
                <SceneForm cast={cast} initial={s} defaultTime={generalCall}
                  onSubmit={(d) => { onUpdate(s.id, d); setEditingId(null) }} onCancel={() => setEditingId(null)} />
              ) : (
                <div className="flex items-start gap-3">
                  <div className="w-[4.6rem] shrink-0">
                    <div className="num text-[13px] text-slate-700">{formatTime12h(s.time)}</div>
                    <div className="num text-base font-bold">{s.sceneNumber}</div>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p>{s.description}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {(() => { const t = parseSlugTags(s.description); return <>{t.ie && <Pill tone={t.ie === 'EXT' ? 'ext' : 'int'}>{t.ie}</Pill>}{t.tod && <Pill tone={t.tod.toLowerCase() as 'dawn'}>{t.tod}</Pill>}</> })()}
                      {s.setLocation && <span className="text-xs text-slate-500">{s.setLocation}</span>}
                      {s.castIds.map((id) => castById.get(id)).filter((c): c is CastMember => !!c).map((c) => <Pill key={c.id}>{c.character || c.actor}</Pill>)}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    <Btn className="!px-2" aria-label={`Edit scene ${s.sceneNumber}`} onClick={() => setEditingId(s.id)}><Pencil size={14} /></Btn>
                    <Btn variant="danger" className="!px-2" aria-label={`Delete scene ${s.sceneNumber}`} onClick={() => onDelete(s.id)}><Trash2 size={14} /></Btn>
                  </div>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {scenes.length === 0 && <p className="pt-4 text-sm text-slate-500">No scenes yet. Add one above or paste a list from an email.</p>}
      <PasteScenesModal open={pasteOpen} onClose={() => setPasteOpen(false)} onImport={onImport} />
    </Card>
  )
}
