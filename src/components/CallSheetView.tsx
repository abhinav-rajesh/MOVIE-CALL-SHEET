import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, MapPin } from 'lucide-react'
import type { CastMember, Scene, ShootMeta } from '../types/callsheet'
import { parseSlugTags } from '../utils/sceneParser'
import { formatLongDate, formatTime12h, formatVariance, mapsUrl } from '../utils/timeUtils'
import logo from '../assets/logo.png'
import { Pill } from './ui'

interface Props {
  meta: ShootMeta
  scenes: Scene[] // sorted chronologically (useMemo in App)
  cast: CastMember[] // sorted chronologically (useMemo in App)
}

const rowAnim = {
  layout: 'position' as const,
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { type: 'spring' as const, stiffness: 420, damping: 36 },
}

function SectionTitle({ children }: { children: string }) {
  return <h3 className="mb-1 text-sm font-bold tracking-tight text-ink">{children}</h3>
}

export default function CallSheetView({ meta, scenes, cast }: Props) {
  const castById = new Map(cast.map((c) => [c.id, c]))
  const date = formatLongDate(meta.date)

  return (
    <motion.article id="sheet-card" aria-label="Crew call sheet"
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      className="print:!transform-none print:!opacity-100 mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-300/70 bg-paper text-ink shadow-[0_12px_32px_-12px_rgba(15,23,42,0.25)] print:max-w-none print:rounded-none print:border-0 print:shadow-none">
      <header className="bg-gold px-5 pb-5 pt-5 text-obsidian">
        <motion.img src={logo} alt="Pauly Jr. Pictures" initial={{ opacity: 0, scale: 0.8, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.15 }} className="mx-auto mb-4 h-24 w-auto print:!transform-none print:!opacity-100" />
        <p className="text-xs font-semibold text-obsidian/70">Call sheet</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{meta.title || 'Untitled production'}</h1>
        <div className="mt-3 space-y-1 text-sm font-medium text-obsidian/85">
          {date && <p className="flex items-center gap-2"><CalendarDays size={14} className="shrink-0" />{date}</p>}
          {meta.location && (
            <p className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              <a href={mapsUrl(meta.location)} target="_blank" rel="noreferrer" className="underline decoration-obsidian/40 underline-offset-2 hover:decoration-obsidian">{meta.location}</a>
            </p>
          )}
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.35 }}
          className="mt-4 flex items-center justify-between rounded-xl bg-obsidian px-4 py-3 text-gold print:!transform-none print:!opacity-100">
          <span className="text-sm font-extrabold tracking-wide">GENERAL CALL</span>
          <span className="num text-3xl font-bold leading-none">{formatTime12h(meta.generalCall)}</span>
        </motion.div>
      </header>

      <div className="px-5 py-5">
        <SectionTitle>Schedule</SectionTitle>
        <ul className="border-t-2 border-ink">
          <AnimatePresence initial={false}>
            {scenes.map((s) => {
              const t = parseSlugTags(s.description)
              const people = s.castIds.map((id) => castById.get(id)).filter((c): c is CastMember => !!c)
              return (
                <motion.li key={s.id} {...rowAnim} className="grid grid-cols-[4.9rem_1fr] gap-3 border-b border-dashed border-slate-300 py-3 print:!transform-none print:!opacity-100">
                  <div>
                    <div className="num text-[13px] font-medium">{formatTime12h(s.time)}</div>
                    <div className="num text-lg font-bold leading-tight">{s.sceneNumber}</div>
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className="leading-snug">{s.description}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {t.ie && <Pill tone={t.ie === 'EXT' ? 'ext' : 'int'}>{t.ie}</Pill>}
                      {t.tod && <Pill tone={t.tod.toLowerCase() as 'dawn'}>{t.tod}</Pill>}
                      {s.setLocation && <span className="text-xs text-slate-500">{s.setLocation}</span>}
                    </div>
                    {people.length > 0 && <p className="mt-1.5 text-xs text-slate-600">{people.map((c) => c.character || c.actor).join(', ')}</p>}
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
        {scenes.length === 0 && <p className="py-4 text-sm text-slate-500">No scenes scheduled.</p>}

        <div className="perforation my-6" aria-hidden />

        <SectionTitle>Cast call times</SectionTitle>
        <ul className="border-t-2 border-ink">
          <AnimatePresence initial={false}>
            {cast.map((c) => {
              const variance = formatVariance(c.callTime, meta.generalCall)
              return (
                <motion.li key={c.id} {...rowAnim}
                  className={`flex items-center gap-3 border-b border-dashed border-slate-300 py-3 print:!transform-none print:!opacity-100 ${variance ? 'bg-gold/20 pl-2 shadow-[inset_4px_0_0_#FED30C]' : ''}`}>
                  <span className={`num w-[4.9rem] shrink-0 text-[13px] ${variance ? 'font-bold text-yellow-900' : 'font-medium'}`}>{formatTime12h(c.callTime)}</span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="font-semibold">{c.actor}</span>
                    {c.character && <span className="text-slate-500"> as {c.character}</span>}
                  </span>
                  {variance && <Pill tone="amber" mono>{variance}</Pill>}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
        {cast.length === 0 && <p className="py-4 text-sm text-slate-500">No cast listed.</p>}
      </div>
    </motion.article>
  )
}
