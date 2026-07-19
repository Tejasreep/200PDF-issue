import { useMemo } from 'react'
import { fieldDefinitions } from '../mapping/fields'
import type { FieldMapping, NormalizedRect } from '../mapping/types'

type AdminMappingModeProps = {
  selectedFieldId: string | null
  onSelectField: (fieldId: string) => void
  currentPage: number
  draftBounds: NormalizedRect | null
  mappings: Map<string, FieldMapping>
  onSave: () => void
  onClearDraft: () => void
  onExport: () => void
  onReset: () => void
}

export function AdminMappingMode({
  selectedFieldId,
  onSelectField,
  currentPage,
  draftBounds,
  mappings,
  onSave,
  onClearDraft,
  onExport,
  onReset,
}: AdminMappingModeProps) {
  const mappedCount = useMemo(
    () => fieldDefinitions.filter((f) => mappings.has(f.id)).length,
    [mappings],
  )

  const sections = useMemo(() => {
    const map = new Map<string, typeof fieldDefinitions>()
    for (const field of fieldDefinitions) {
      const list = map.get(field.section) ?? []
      list.push(field)
      map.set(field.section, list)
    }
    return Array.from(map.entries())
  }, [])

  const canSave = Boolean(selectedFieldId && draftBounds)

  return (
    <aside className="form-panel admin-panel">
      <header className="form-header">
        <p className="form-kicker">Admin · Mapping Editor</p>
        <h1>Draw to Map</h1>
        <p className="form-hint">
          1) Pick a field · 2) Go to the page · 3) Drag a box on the PDF · 4) Save.
        </p>
        <p className="admin-progress">
          {mappedCount} / {fieldDefinitions.length} fields mapped
        </p>
      </header>

      <div className="form-scroll">
        <div className="admin-readout">
          <div className="admin-readout-row">
            <span>Selected field</span>
            <strong>{selectedFieldId ?? '—'}</strong>
          </div>
          <div className="admin-readout-row">
            <span>Current page</span>
            <strong>{currentPage}</strong>
          </div>
          <div className="admin-coords">
            {draftBounds ? (
              <code>
                {'{'} x: {draftBounds.x}, y: {draftBounds.y}, width: {draftBounds.width}, height:{' '}
                {draftBounds.height} {'}'}
              </code>
            ) : (
              <code className="is-empty">Drag a rectangle on the PDF…</code>
            )}
          </div>
          <div className="admin-actions">
            <button type="button" className="btn-primary" onClick={onSave} disabled={!canSave}>
              Save mapping
            </button>
            <button type="button" onClick={onClearDraft} disabled={!draftBounds}>
              Clear draft
            </button>
          </div>
        </div>

        {sections.map(([section, fields]) => (
          <section key={section} className="form-section">
            <h3>{section}</h3>
            {fields.map((field) => {
              const isActive = selectedFieldId === field.id
              const existing = mappings.get(field.id)
              return (
                <button
                  key={field.id}
                  type="button"
                  className={`admin-field${isActive ? ' is-active' : ''}`}
                  onClick={() => onSelectField(field.id)}
                >
                  <span className="admin-field-label">{field.label}</span>
                  <span className={`admin-field-badge${existing ? ' is-mapped' : ''}`}>
                    {existing ? `p${existing.page}` : 'unmapped'}
                  </span>
                </button>
              )
            })}
          </section>
        ))}

        <div className="admin-export">
          <button type="button" className="btn-primary" onClick={onExport}>
            Export mapping.json
          </button>
          <button type="button" onClick={onReset}>
            Reset to bundled
          </button>
          <p className="admin-hint">
            Export downloads a fresh <code>mapping.json</code>. Replace the file in{' '}
            <code>src/mapping/</code> to make it permanent.
          </p>
        </div>
      </div>
    </aside>
  )
}
