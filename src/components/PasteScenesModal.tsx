import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import type { Scene } from '../types/callsheet'
import { parseSceneLines, toScenes } from '../utils/sceneParser'
import { formatTime12h } from '../utils/timeUtils'
import { Btn, inputCls } from './ui'

const EXAMPLE = `07:00 - Sc 12A - EXT. FERRY TERMINAL - DAWN (Hero arrives)
8:30 AM | 14 | Confrontation on the dock
10:15 - Scene 15B - Chase through spice market`

interface Props {
  open: boolean
  onClose: () => void
  onImport: (scenes: Scene[]) => void
}

export default function PasteScenesModal({ open, onClose, onImport }: Props) {
  const [text, setText] = useState('')
  const parsed = useMemo(() => parseSceneLines(text), [text])
  const validCount = parsed.filter((p) => p.valid).length

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const doImport = () => {
    onImport(toScenes(parsed))
    setText('')
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 grid place-items-end bg-slate-900/40 p-0 backdrop-blur-sm sm:place-items-center sm:p-4 print:hidden"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label="Paste scene list"
            className="flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-2xl"
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
              <h3 className="text-sm font-semibold">Paste scene list</h3>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-slate-500 hover:bg-well"><X size={18} /></button>
            </div>
            <div className="space-y-3 overflow-y-auto p-4">
              <p className="text-sm text-slate-500">One scene per line: a time, a scene number and a description. 12h (8:30 AM) and 24h (14:15) times both work.</p>
              <textarea autoFocus rows={5} className={`${inputCls} num resize-y`} value={text} placeholder={EXAMPLE}
                onChange={(e) => setText(e.target.value)} />
              {!text && <Btn onClick={() => setText(EXAMPLE)}>Use example</Btn>}
              {parsed.length > 0 && (
                <ul className="divide-y divide-hairline rounded-xl border border-hairline">
                  {parsed.map((p, i) => (
                    <li key={i} className={`flex items-start gap-3 px-3 py-2 text-sm ${p.valid ? '' : 'bg-rose-50/60'}`}>
                      {p.valid ? (
                        <>
                          <span className="num w-20 shrink-0 text-slate-700">{formatTime12h(p.time)}</span>
                          <span className="num w-12 shrink-0 font-bold">{p.sceneNumber}</span>
                          <span className="min-w-0 flex-1">{p.description}</span>
                        </>
                      ) : (
                        <>
                          <span className="min-w-0 flex-1 truncate text-slate-500">{p.raw}</span>
                          <span className="shrink-0 text-xs font-medium text-rose-600">{p.error}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-hairline px-4 py-3">
              <Btn onClick={onClose}>Cancel</Btn>
              <Btn variant="primary" disabled={validCount === 0} onClick={doImport}>
                Import {validCount} {validCount === 1 ? 'scene' : 'scenes'}
              </Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
