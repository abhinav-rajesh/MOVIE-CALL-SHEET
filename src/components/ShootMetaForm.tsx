import { CalendarDays } from 'lucide-react'
import type { ShootMeta } from '../types/callsheet'
import { Card, Field, inputCls } from './ui'

export default function ShootMetaForm({ meta, onChange }: { meta: ShootMeta; onChange: (m: ShootMeta) => void }) {
  const set = <K extends keyof ShootMeta>(k: K, v: ShootMeta[K]) => onChange({ ...meta, [k]: v })
  return (
    <Card title="Shoot day" icon={<CalendarDays size={16} />}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Production title" className="sm:col-span-2">
          <input className={inputCls} value={meta.title} placeholder="The Last Ferry" onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field label="Shoot date">
          <input type="date" className={`${inputCls} num`} value={meta.date} onChange={(e) => set('date', e.target.value)} />
        </Field>
        <Field label="General call time">
          <input type="time" className={`${inputCls} num`} value={meta.generalCall} onChange={(e) => set('generalCall', e.target.value)} />
        </Field>
        <Field label="Location" className="sm:col-span-2">
          <input className={inputCls} value={meta.location} placeholder="Address or place name" onChange={(e) => set('location', e.target.value)} />
        </Field>
      </div>
    </Card>
  )
}
