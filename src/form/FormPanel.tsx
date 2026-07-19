import { useMemo, useState } from 'react'
import { fieldDefinitions } from '../mapping/fields'

type FormPanelProps = {
  activeFieldId: string | null
  onFocusField: (fieldId: string) => void
}

export function FormPanel({ activeFieldId, onFocusField }: FormPanelProps) {
  const [values, setValues] = useState<Record<string, string>>({})

  const sections = useMemo(() => {
    const map = new Map<string, typeof fieldDefinitions>()
    for (const field of fieldDefinitions) {
      const list = map.get(field.section) ?? []
      list.push(field)
      map.set(field.section, list)
    }
    return Array.from(map.entries())
  }, [])

  return (
    <aside className="form-panel">
      <header className="form-header">
        <p className="form-kicker">Form Panel</p>
        <h1>Article Metadata</h1>
        <p className="form-hint">
          Focus a field — the PDF navigates to the mapped location in this journal article.
        </p>
      </header>

      <div className="form-scroll">
        {sections.map(([section, fields]) => (
          <section key={section} className="form-section">
            <h3>{section}</h3>
            {fields.map((field) => {
              const isActive = activeFieldId === field.id
              return (
                <label
                  key={field.id}
                  className={`form-field${isActive ? ' is-active' : ''}`}
                >
                  <span>{field.label}</span>
                  <input
                    type="text"
                    value={values[field.id] ?? ''}
                    placeholder={field.placeholder}
                    onFocus={() => onFocusField(field.id)}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [field.id]: e.target.value }))
                    }
                  />
                </label>
              )
            })}
          </section>
        ))}
      </div>
    </aside>
  )
}
