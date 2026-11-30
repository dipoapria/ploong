import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import type { ReactNode } from 'react'
import { SFX } from '../lib/sound'

interface Props {
  open: boolean
  onClose?: () => void
  full?: boolean
  label: string
  children: ReactNode
  className?: string
}

/** Lembar dari bawah. Bisa ditarik turun lewat pegangannya untuk menutup. */
export function Sheet({ open, onClose, full, label, children, className = '' }: Props) {
  const drag = useDragControls()
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (onClose) {
                SFX.whooshDown()
                onClose()
              }
            }}
          />
          <motion.section
            key="sheet"
            role="dialog"
            aria-label={label}
            className={`sheet ${full ? 'full' : ''} ${className}`}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag={onClose && !full ? 'y' : false}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (onClose && (info.offset.y > 110 || info.velocity.y > 600)) {
                SFX.whooshDown()
                onClose()
              }
            }}
          >
            {!full && <div className="grab" onPointerDown={e => drag.start(e)} />}
            <div className="inner">{children}</div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}
