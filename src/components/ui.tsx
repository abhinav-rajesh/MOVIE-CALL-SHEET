import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

export const inputCls =
  'w-full rounded-lg border border-hairline bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 outline-none transition focus:border-obsidian focus:ring-4 focus:ring-gold/50'

type Variant = 'primary' | 'ghost' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-obsidian text-gold shadow-[0_2px_0_0_#FED30C] hover:bg-neutral-800',
  ghost: 'border border-hairline bg-white text-slate-700 hover:bg-well',
  danger: 'border border-transparent text-rose-600 hover:bg-rose-50',
}

export function Btn({ variant = 'ghost', className = '', ...rest }: HTMLMotionProps<'button'> & { variant?: Variant }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 520, damping: 30 }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:opacity-40 print:hidden ${variants[variant]} ${className}`}
      {...rest}
    />
  )
}

export function Card({ title, icon, action, children }: { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
      className="rounded-2xl border border-hairline bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] print:!transform-none print:!opacity-100">
      <header className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-gold text-obsidian">{icon}</span>
          {title}
        </h2>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </motion.section>
  )
}

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  )
}

const tones = {
  int: 'bg-sky-50 text-sky-700 ring-sky-200',
  ext: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  dawn: 'bg-orange-50 text-orange-700 ring-orange-200',
  day: 'bg-yellow-50 text-yellow-800 ring-yellow-200',
  dusk: 'bg-purple-50 text-purple-700 ring-purple-200',
  night: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  amber: 'bg-gold/30 text-yellow-900 ring-yellow-500/60',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
} as const
export type Tone = keyof typeof tones

export function Pill({ tone = 'slate', mono = false, children }: { tone?: Tone; mono?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tones[tone]} ${mono ? 'num' : ''}`}>
      {children}
    </span>
  )
}
