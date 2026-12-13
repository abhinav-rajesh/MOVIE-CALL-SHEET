import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CallSheetView from './components/CallSheetView'
import CastManager from './components/CastManager'
import SceneManager from './components/SceneManager'
import ShootMetaForm from './components/ShootMetaForm'
import TopBar from './components/TopBar'
import { Btn } from './components/ui'
import type { CallSheetState } from './types/callsheet'
import { makeId } from './utils/id'
import { blankSheet, sampleShoot } from './utils/sampleData'
import { buildShareUrl, loadFromStorage, readSharedFromUrl, saveToStorage } from './utils/shareCodec'
import { sortByTime } from './utils/timeUtils'

type Tab = 'edit' | 'crew'

/** Hydration order: ?s= share link → localStorage → sample shoot. */
function hydrate(): { state: CallSheetState; shared: boolean } {
  const shared = readSharedFromUrl()
  if (shared) return { state: shared, shared: true }
  const saved = loadFromStorage()
  if (saved) return { state: saved, shared: false }
  return { state: sampleShoot(), shared: false }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  }
}

export default function App() {
  const [init] = useState(hydrate)
  const [state, setState] = useState<CallSheetState>(init.state)
  const [viewingShared, setViewingShared] = useState(init.shared)
  const [tab, setTab] = useState<Tab>(init.shared ? 'crew' : 'edit')
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number>()
  const [showTop, setShowTop] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setShowTop(v > 500))

  // Don't overwrite the viewer's own saved draft while they are only reading a shared sheet.
  useEffect(() => {
    if (!viewingShared) saveToStorage(state)
  }, [state, viewingShared])

  const sortedScenes = useMemo(() => sortByTime(state.scenes, (s) => s.time), [state.scenes])
  const sortedCast = useMemo(() => sortByTime(state.cast, (c) => c.callTime), [state.cast])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const update = (fn: (s: CallSheetState) => CallSheetState) => {
    setViewingShared(false)
    setState(fn)
  }

  const copyLink = async () => {
    const ok = await copyText(buildShareUrl(state))
    showToast(ok ? 'Share link copied' : 'Could not copy — copy the address bar instead')
  }

  return (
    <div className="min-h-screen bg-canvas print:bg-white">
      <TopBar
        onLoadSample={() => { update(() => sampleShoot()); showToast('Sample shoot loaded') }}
        onClear={() => { if (window.confirm('Clear the whole sheet? This cannot be undone.')) { update(() => blankSheet()); showToast('Sheet cleared') } }}
        onCopyLink={copyLink}
        onPrint={() => window.print()}
      />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_460px] lg:items-start lg:gap-8 print:block print:max-w-none print:p-0">
        <div role="tablist" aria-label="View" className="relative mb-4 grid grid-cols-2 rounded-xl bg-well p-1 lg:hidden print:hidden">
          {([['edit', 'Edit sheet'], ['crew', 'Crew view']] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`relative z-10 rounded-lg py-2 text-sm font-semibold transition-colors ${tab === id ? 'text-gold' : 'text-slate-600'}`}>
              {tab === id && (
                <motion.span layoutId="activeTab" className="absolute inset-0 -z-10 rounded-lg bg-obsidian"
                  transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
              )}
              {label}
            </button>
          ))}
        </div>

        <section aria-label="Editor" className={`${tab === 'edit' ? 'block' : 'hidden'} space-y-4 lg:block print:hidden`}>
          <ShootMetaForm meta={state.shootMeta} onChange={(m) => update((s) => ({ ...s, shootMeta: m }))} />
          <SceneManager
            scenes={sortedScenes} cast={sortedCast} generalCall={state.shootMeta.generalCall}
            onAdd={(d) => update((s) => ({ ...s, scenes: [...s.scenes, { id: makeId(), ...d }] }))}
            onUpdate={(id, d) => update((s) => ({ ...s, scenes: s.scenes.map((x) => (x.id === id ? { id, ...d } : x)) }))}
            onDelete={(id) => update((s) => ({ ...s, scenes: s.scenes.filter((x) => x.id !== id) }))}
            onImport={(list) => { update((s) => ({ ...s, scenes: [...s.scenes, ...list] })); showToast(`Imported ${list.length} ${list.length === 1 ? 'scene' : 'scenes'}`) }}
          />
          <CastManager
            cast={sortedCast} generalCall={state.shootMeta.generalCall}
            onAdd={(d) => update((s) => ({ ...s, cast: [...s.cast, { id: makeId(), ...d }] }))}
            onUpdate={(id, d) => update((s) => ({ ...s, cast: s.cast.map((x) => (x.id === id ? { id, ...d } : x)) }))}
            onDelete={(id) => update((s) => ({
              ...s,
              cast: s.cast.filter((x) => x.id !== id),
              scenes: s.scenes.map((x) => ({ ...x, castIds: x.castIds.filter((c) => c !== id) })),
            }))}
          />
        </section>

        <section aria-label="Crew view" className={`${tab === 'crew' ? 'block' : 'hidden'} lg:sticky lg:top-[4.25rem] lg:block lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto print:static print:block print:max-h-none print:overflow-visible`}>
          {viewingShared && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 print:hidden">
              <span>You're viewing a shared call sheet.</span>
              <Btn onClick={() => { setViewingShared(false); setTab('edit') }}>Edit a copy</Btn>
            </div>
          )}
          <CallSheetView meta={state.shootMeta} scenes={sortedScenes} cast={sortedCast} />
        </section>
      </main>

      <AnimatePresence>
        {showTop && (
          <motion.button key="top" aria-label="Back to top" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.92 }} transition={{ type: 'spring', stiffness: 400, damping: 26 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-4 z-40 grid h-11 w-11 place-items-center rounded-full bg-obsidian text-gold shadow-lg print:hidden">
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div key={toast} role="status" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-obsidian px-4 py-2 text-sm font-medium text-white shadow-lg print:hidden">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
