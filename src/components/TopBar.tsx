import { motion, useScroll, useSpring } from 'framer-motion'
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
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32 })
  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-gold bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <motion.span whileHover={{ rotate: -6, scale: 1.06 }} whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 400, damping: 16 }}
            className="grid h-11 w-11 place-items-center rounded-xl bg-gold">
            <img src={logoMark} alt="Pauly Jr. Pictures" className="h-7 w-auto" />
          </motion.span>
        </div>
        <div className="flex items-center gap-1.5">
          <Btn onClick={onLoadSample} aria-label="Load sample shoot"><Sparkles size={15} /><span className="hidden md:inline">Load sample</span></Btn>
          <Btn onClick={onClear} aria-label="Clear sheet"><Eraser size={15} /><span className="hidden md:inline">Clear</span></Btn>
          <Btn onClick={onCopyLink} aria-label="Copy share link"><Link2 size={15} /><span className="hidden md:inline">Copy link</span></Btn>
          <Btn variant="primary" onClick={onPrint} aria-label="Print or save PDF"><Printer size={15} /><span className="hidden md:inline">Print / PDF</span></Btn>
        </div>
      </div>
      <motion.div aria-hidden style={{ scaleX: progress }} className="absolute -bottom-[3px] left-0 h-[3px] w-full origin-left bg-obsidian" />
    </header>
  )
}
