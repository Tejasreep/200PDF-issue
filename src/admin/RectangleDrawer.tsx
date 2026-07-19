import { useRef, useState } from 'react'
import type { NormalizedRect } from '../mapping/types'

type RectangleDrawerProps = {
  /** Rectangle currently saved/being edited (normalized 0–1). */
  value: NormalizedRect | null
  onChange: (rect: NormalizedRect) => void
}

type Point = { x: number; y: number }

/**
 * Transparent overlay over the PDF page surface.
 * Click-drag to draw a rectangle; reports it in normalized 0–1 space.
 */
export function RectangleDrawer({ value, onChange }: RectangleDrawerProps) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState<Point | null>(null)
  const [current, setCurrent] = useState<Point | null>(null)

  const toNormalized = (clientX: number, clientY: number): Point => {
    const rect = surfaceRef.current!.getBoundingClientRect()
    const x = (clientX - rect.left) / rect.width
    const y = (clientY - rect.top) / rect.height
    return {
      x: clamp01(x),
      y: clamp01(y),
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    surfaceRef.current?.setPointerCapture(e.pointerId)
    const p = toNormalized(e.clientX, e.clientY)
    setStart(p)
    setCurrent(p)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!start) return
    setCurrent(toNormalized(e.clientX, e.clientY))
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!start) return
    const end = toNormalized(e.clientX, e.clientY)
    const rect = rectFrom(start, end)
    setStart(null)
    setCurrent(null)
    // Ignore accidental clicks that produce a near-zero rectangle.
    if (rect.width > 0.004 && rect.height > 0.004) {
      onChange(round(rect))
    }
  }

  const preview = start && current ? rectFrom(start, current) : null
  const shown = preview ?? value

  return (
    <div
      ref={surfaceRef}
      className="rect-drawer"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {shown && (
        <div
          className={`rect-draw-box${preview ? ' is-drawing' : ''}`}
          style={{
            left: `${shown.x * 100}%`,
            top: `${shown.y * 100}%`,
            width: `${shown.width * 100}%`,
            height: `${shown.height * 100}%`,
          }}
        />
      )}
    </div>
  )
}

function rectFrom(a: Point, b: Point): NormalizedRect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  }
}

function round(rect: NormalizedRect): NormalizedRect {
  return {
    x: +rect.x.toFixed(3),
    y: +rect.y.toFixed(3),
    width: +rect.width.toFixed(3),
    height: +rect.height.toFixed(3),
  }
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}
