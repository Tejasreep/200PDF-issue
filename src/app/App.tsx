import { useCallback, useEffect, useMemo, useState } from 'react'
import { FormPanel } from '../form/FormPanel'
import { AdminMappingMode } from '../admin/AdminMappingMode'
import { DocumentNavigator } from '../document/DocumentNavigator'
import { mappingStore } from '../mapping/MappingStore'
import { fieldDefinitions } from '../mapping/fields'
import { NavigationEngine } from '../navigation/NavigationEngine'
import type { FieldMapping, NavigationTarget, NormalizedRect } from '../mapping/types'

type Mode = 'preview' | 'admin'

export function App() {
  const engine = useMemo(() => new NavigationEngine(mappingStore), [])
  const [mode, setMode] = useState<Mode>('preview')
  const [target, setTarget] = useState<NavigationTarget | null>(null)

  // Snapshot of the store, refreshed on every change.
  const [mappings, setMappings] = useState<Map<string, FieldMapping>>(
    () => new Map(mappingStore.getAll().map((m) => [m.fieldId, m])),
  )

  // Admin state
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null)
  const [draftBounds, setDraftBounds] = useState<NormalizedRect | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => engine.subscribe(setTarget), [engine])

  useEffect(
    () =>
      mappingStore.subscribe(() =>
        setMappings(new Map(mappingStore.getAll().map((m) => [m.fieldId, m]))),
      ),
    [],
  )

  const fieldLabel = fieldDefinitions.find((f) => f.id === target?.fieldId)?.label

  const handleSelectField = useCallback(
    (fieldId: string) => {
      setSelectedFieldId(fieldId)
      const existing = mappingStore.get(fieldId)
      if (existing) {
        // Jump to its page (target drives the navigator page) and load its box.
        setTarget({ fieldId, page: existing.page, bounds: existing.bounds })
        setDraftBounds(existing.bounds)
      } else {
        setDraftBounds(null)
      }
    },
    [],
  )

  const handleSave = useCallback(() => {
    if (!selectedFieldId || !draftBounds) return
    const def = fieldDefinitions.find((f) => f.id === selectedFieldId)
    mappingStore.upsert({
      fieldId: selectedFieldId,
      page: currentPage,
      bounds: draftBounds,
      section: def?.section,
    })
  }, [selectedFieldId, draftBounds, currentPage])

  const handleExport = useCallback(() => {
    const order = fieldDefinitions.map((f) => f.id)
    const json = mappingStore.exportJson(order)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'mapping.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const handleReset = useCallback(() => {
    if (!confirm('Discard local mapping edits and restore the bundled mapping.json?')) return
    mappingStore.resetToBundled()
    setDraftBounds(null)
    setSelectedFieldId(null)
  }, [])

  const switchMode = (next: Mode) => {
    setMode(next)
    setTarget(null)
    setDraftBounds(null)
    setSelectedFieldId(null)
  }

  return (
    <div className="app-shell">
      <header className="app-banner">
        <div>
          <strong>Document Navigation Engine</strong>
          <span>Indiran et al. Discover Sustainability — live PDF navigation</span>
        </div>
        <div className="mode-switch">
          <button
            type="button"
            className={mode === 'preview' ? 'is-active' : ''}
            onClick={() => switchMode('preview')}
          >
            Preview
          </button>
          <button
            type="button"
            className={mode === 'admin' ? 'is-active' : ''}
            onClick={() => switchMode('admin')}
          >
            Admin
          </button>
        </div>
      </header>

      <main className="app-main">
        {mode === 'preview' ? (
          <FormPanel
            activeFieldId={target?.fieldId ?? null}
            onFocusField={(id) => engine.focusField(id)}
          />
        ) : (
          <AdminMappingMode
            selectedFieldId={selectedFieldId}
            onSelectField={handleSelectField}
            currentPage={currentPage}
            draftBounds={draftBounds}
            mappings={mappings}
            onSave={handleSave}
            onClearDraft={() => setDraftBounds(null)}
            onExport={handleExport}
            onReset={handleReset}
          />
        )}

        <DocumentNavigator
          target={target}
          fieldLabel={fieldLabel}
          drawMode={mode === 'admin'}
          draftBounds={draftBounds}
          onDraftChange={setDraftBounds}
          onPageChange={setCurrentPage}
        />
      </main>
    </div>
  )
}
