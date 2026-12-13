import { Eraser, Link2, Printer, Sparkles } from 'lucide-react'
import logoMark from '../assets/logo-mark.png'
import { Btn } from './ui'

interface Props {
  onLoadSample: () => void
  onClear: () => void
  onCopyLink: () => void
  onPrint: () => void
}

export default function TopBar({ onLoadSample, onClear, onCopyLink, onPrint }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-gold bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gold">
            <img src={logoMark} alt="Pauly Jr. Pictures" className="h-6 w-auto" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Tiny Call Sheet</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Btn onClick={onLoadSample} aria-label="Load sample shoot"><Sparkles size={15} /><span className="hidden md:inline">Load sample</span></Btn>
          <Btn onClick={onClear} aria-label="Clear sheet"><Eraser size={15} /><span className="hidden md:inline">Clear</span></Btn>
          <Btn onClick={onCopyLink} aria-label="Copy share link"><Link2 size={15} /><span className="hidden md:inline">Copy link</span></Btn>
          <Btn variant="primary" onClick={onPrint} aria-label="Print or save PDF"><Printer size={15} /><span className="hidden md:inline">Print / PDF</span></Btn>
        </div>
      </div>
    </header>
  )
}
