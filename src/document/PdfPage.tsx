import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { loadJournalPdf } from './pdfLoader'

type PdfPageProps = {
  pageNumber: number
  /** CSS width of the rendered page surface. */
  width: number
  onRendered?: (pageCount: number) => void
}

/**
 * Renders a single PDF page to canvas.
 * Parent overlay coordinates stay normalized 0–1 relative to this surface.
 */
export function PdfPage({ pageNumber, width, onRendered }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let renderTask: RenderTask | null = null

    async function render(doc: PDFDocumentProxy) {
      setStatus('loading')
      const page = await doc.getPage(pageNumber)
      if (cancelled) return

      const unscaled = page.getViewport({ scale: 1 })
      const scale = width / unscaled.width
      const viewport = page.getViewport({ scale: scale * (window.devicePixelRatio || 1) })

      const canvas = canvasRef.current
      if (!canvas) return
      const context = canvas.getContext('2d')
      if (!context) return

      canvas.width = viewport.width
      canvas.height = viewport.height
      canvas.style.width = `${width}px`
      canvas.style.height = `${unscaled.height * scale}px`

      renderTask = page.render({
        canvas,
        canvasContext: context,
        viewport,
      })
      await renderTask.promise
      if (cancelled) return

      setStatus('ready')
      onRendered?.(doc.numPages)
    }

    loadJournalPdf()
      .then((doc) => render(doc))
      .catch((err: unknown) => {
        if (cancelled) return
        setStatus('error')
        setError(err instanceof Error ? err.message : 'Failed to load PDF')
      })

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [pageNumber, width, onRendered])

  return (
    <div className="pdf-page-surface">
      {status === 'loading' && <div className="pdf-status">Loading page {pageNumber}…</div>}
      {status === 'error' && <div className="pdf-status is-error">{error}</div>}
      <canvas ref={canvasRef} className="pdf-canvas" />
    </div>
  )
}
