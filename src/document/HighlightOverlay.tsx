import { AnimatePresence, motion } from 'framer-motion'
import type { NormalizedRect } from '../mapping/types'

type HighlightOverlayProps = {
  bounds: NormalizedRect | null
  label?: string
}

/**
 * Draws an animated highlight in page-relative (% ) space.
 * Parent must be the page surface with position: relative.
 */
export function HighlightOverlay({ bounds, label }: HighlightOverlayProps) {
  return (
    <AnimatePresence>
      {bounds && (
        <motion.div
          key={`${bounds.x}-${bounds.y}-${bounds.width}-${bounds.height}`}
          className="highlight"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          style={{
            left: `${bounds.x * 100}%`,
            top: `${bounds.y * 100}%`,
            width: `${bounds.width * 100}%`,
            height: `${bounds.height * 100}%`,
          }}
        >
          <span className="highlight-pulse" aria-hidden />
          {label && <span className="highlight-label">{label}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
