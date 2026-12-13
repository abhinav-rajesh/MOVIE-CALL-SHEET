import { AnimatePresence, motion } from 'framer-motion'
import { Check, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import type { CastMember } from '../types/callsheet'
import { formatTime12h, formatVariance } from '../utils/timeUtils'
import { Btn, Card, Field, Pill, inputCls } from './ui'

type CastDraft = Omit<CastMember, 'id'>

function CastForm({ initial, defaultTime, onSubmit, onCancel }: {
  initial?: CastMember
  defaultTime: string
  onSubmit: (c: CastDraft) => void
  onCancel?: () => void
}) {
  const [actor, setActor] = useState(initial?.actor ?? '')
  const [character, setCharacter] = useState(initial?.character ?? '')
  const [callTime, setCallTime] = useState(initial?.callTime ?? defaultTime)
  const [error, setError] = useState('')
  const actorRef = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!actor.trim() || !callTime) {
      setError('Actor name and call time are required.')
      return
    }
    onSubmit({ actor: actor.trim(), character: character.trim(), callTime })
    if (!initial) {
      setActor(''); setCharacter(''); setCallTime(defaultTime); setError('')
      actorRef.current?.focus()
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_9rem]">
        <Field label="Actor"><input ref={actorRef} className={inputCls} value={actor} placeholder="Priya Nair" onChange={(e) => setActor(e.target.value)} /></Field>
        <Field label="Character"><input className={inputCls} value={character} placeholder="Mira" onChange={(e) => setCharacter(e.target.value)} /></Field>
        <Field label="Call time" className="col-span-2 sm:col-span-1"><input type="time" className={`${inputCls} num`} value={callTime} onChange={(e) => setCallTime(e.target.value)} /></Field>
      </div>
      {error && <p className="text-xs font-medium text-rose-600" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Btn type="submit" variant="primary">{initial ? <><Check size={15} />Save cast member</> : <><Plus size={15} />Add cast member</>}</Btn>
        {onCancel && <Btn type="button" onClick={onCancel}>Cancel</Btn>}
      </div>
    </form>
  )
}

interface Props {
  cast: CastMember[] // already sorted chronologically
  generalCall: string
  onAdd: (c: CastDraft) => void
  onUpdate: (id: string, c: CastDraft) => void
  onDelete: (id: string) => void
}

export default function CastManager({ cast, generalCall, onAdd, onUpdate, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  return (
    <Card title="Cast" icon={<Users size={16} />}>
      <CastForm defaultTime={generalCall} onSubmit={onAdd} />
      <ul className="mt-4 divide-y divide-hairline border-t border-hairline">
        <AnimatePresence initial={false}>
          {cast.map((c) => {
            const variance = formatVariance(c.callTime, generalCall)
            return (
              <motion.li key={c.id} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}
                transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="py-3 print:!transform-none print:!opacity-100">
                {editingId === c.id ? (
                  <CastForm initial={c} defaultTime={generalCall} onSubmit={(d) => { onUpdate(c.id, d); setEditingId(null) }} onCancel={() => setEditingId(null)} />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className={`w-[4.6rem] shrink-0 num text-[13px] ${variance ? 'font-bold text-yellow-800' : 'text-slate-700'}`}>{formatTime12h(c.callTime)}</div>
                    <div className="min-w-0 flex-1 text-sm">
                      <span className="font-semibold">{c.actor}</span>
                      {c.character && <span className="text-slate-500"> as {c.character}</span>}
                    </div>
                    {variance && <Pill tone="amber" mono>{variance}</Pill>}
                    <div className="flex shrink-0 gap-0.5">
                      <Btn className="!px-2" aria-label={`Edit ${c.actor}`} onClick={() => setEditingId(c.id)}><Pencil size={14} /></Btn>
                      <Btn variant="danger" className="!px-2" aria-label={`Delete ${c.actor}`} onClick={() => onDelete(c.id)}><Trash2 size={14} /></Btn>
                    </div>
                  </div>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {cast.length === 0 && <p className="pt-4 text-sm text-slate-500">No cast yet. New cast members default to the general call time.</p>}
    </Card>
  )
}
