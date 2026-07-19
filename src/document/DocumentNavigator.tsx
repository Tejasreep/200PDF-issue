import { useEffect, useRef, useState } from 'react'
import { HighlightOverlay } from './HighlightOverlay'
import { PdfPage } from './PdfPage'
import { RectangleDrawer } from '../admin/RectangleDrawer'
import type { NavigationTarget, NormalizedRect } from '../mapping/types'

const PAGE_TITLES: Record<number, string> = {
  1: 'Title, abstract & keywords',
  3: 'Methodology & search strategy',
  6: 'Publication trends & geography',
  18: 'Method complementarities',
  20: 'Implications & limitations',
  21: 'Author contributions & funding',
}

type DocumentNavigatorProps = {
  target: NavigationTarget | null
  fieldLabel?: string
  /** Admin draw mode: enables click-drag rectangle capture. */
  drawMode?: boolean
  draftBounds?: NormalizedRect | null
  onDraftChange?: (rect: NormalizedRect) => void
  /** Reports the page the user is currently viewing (for admin mapping). */
  onPageChange?: (page: number) => void
}

/**
 * PDF navigator: switches page, highlights mapped region, scrolls highlight into view.
 * In draw mode it overlays a RectangleDrawer for admin mapping.
 */
export function DocumentNavigator({
  target,
  fieldLabel,
  drawMode = false,
  draftBounds = null,
  onDraftChange,
  onPageChange,
}: DocumentNavigatorProps) {
  const [pageCount, setPageCount] = useState(24)
  const [pageWidth, setPageWidth] = useState(560)
  const [currentPage, setCurrentPage] = useState(target?.page ?? 1)
  const viewportRef = useRef<HTMLDivElement>(null)
  const scrollAnchorRef = useRef<HTMLDivElement>(null)

  // Follow navigation targets (form focus) unless the admin is free-paging.
  useEffect(() => {
    if (target?.page) setCurrentPage(target.page)
  }, [target?.page, target?.fieldId])

  useEffect(() => {
    onPageChange?.(currentPage)
  }, [currentPage, onPageChange])

  useEffect(() => {
    const node = viewportRef.current
    if (!node) return
    const update = () => {
      setPageWidth(Math.min(640, Math.max(320, node.clientWidth - 48)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (drawMode) return
    if (!target?.bounds || target.page !== currentPage) return
    const timer = window.setTimeout(() => {
      scrollAnchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [target?.fieldId, target?.bounds, target?.page, currentPage, drawMode])

  const activeBounds = target?.page === currentPage ? target.bounds : null
  const page = currentPage

  const goto = (next: number) => {
    setCurrentPage(Math.min(pageCount, Math.max(1, next)))
  }

  return (
    <div className="navigator">
      <header className="navigator-header">
        <div>
          <p className="navigator-kicker">
            {drawMode ? 'Admin · Draw Mapping' : 'Document Navigator'}
          </p>
          <h2>{PAGE_TITLES[page] ?? `Discover Sustainability — page ${page}`}</h2>
        </div>
        <div className="navigator-meta">
          <div className="page-nav">
            <button type="button" onClick={() => goto(page - 1)} disabled={page <= 1}>
              ‹
            </button>
            <span>
              Page {page} / {pageCount}
            </span>
            <button type="button" onClick={() => goto(page + 1)} disabled={page >= pageCount}>
              ›
            </button>
          </div>
          {target && !drawMode && (
            <span className="navigator-active">Mapped: {target.fieldId}</span>
          )}
        </div>
      </header>

      <div className="navigator-viewport" ref={viewportRef}>
        <article className="page page-pdf" aria-label={`PDF page ${page}`}>
          <PdfPage pageNumber={page} width={pageWidth} onRendered={setPageCount} />
          {activeBounds && !drawMode && (
            <div
              ref={scrollAnchorRef}
              className="scroll-anchor"
              style={{
                left: `${activeBounds.x * 100}%`,
                top: `${activeBounds.y * 100}%`,
                width: `${activeBounds.width * 100}%`,
                height: `${activeBounds.height * 100}%`,
              }}
              aria-hidden
            />
          )}
          {!drawMode && <HighlightOverlay bounds={activeBounds} label={fieldLabel} />}
          {drawMode && onDraftChange && (
            <RectangleDrawer value={draftBounds} onChange={onDraftChange} />
          )}
        </article>
      </div>
    </div>
  )
}
