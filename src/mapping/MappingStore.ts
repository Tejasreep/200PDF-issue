import mappingData from './mapping.json'
import type { FieldMapping } from './types'

type Listener = () => void

const STORAGE_KEY = 'dne.mappings.v1'

function loadInitial(): FieldMapping[] {
  if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as FieldMapping[]
        if (Array.isArray(parsed)) return parsed
      } catch {
        // ignore corrupt storage and fall back to bundled data
      }
    }
  }
  return mappingData as FieldMapping[]
}

/**
 * Source of truth for field → page/bounds mappings.
 * Persists admin edits to localStorage; can export a fresh mapping.json.
 */
export class MappingStore {
  private mappings = new Map<string, FieldMapping>()
  private listeners = new Set<Listener>()

  constructor(initial: FieldMapping[] = loadInitial()) {
    for (const m of initial) {
      this.mappings.set(m.fieldId, m)
    }
  }

  get(fieldId: string): FieldMapping | undefined {
    return this.mappings.get(fieldId)
  }

  getAll(): FieldMapping[] {
    return Array.from(this.mappings.values())
  }

  has(fieldId: string): boolean {
    return this.mappings.has(fieldId)
  }

  upsert(mapping: FieldMapping): void {
    this.mappings.set(mapping.fieldId, mapping)
    this.persist()
    this.emit()
  }

  remove(fieldId: string): void {
    if (this.mappings.delete(fieldId)) {
      this.persist()
      this.emit()
    }
  }

  /** Pretty-printed mapping.json contents, ordered by the given field ids. */
  exportJson(order?: string[]): string {
    const all = this.getAll()
    let ordered = all
    if (order) {
      const rank = new Map(order.map((id, i) => [id, i]))
      ordered = [...all].sort(
        (a, b) => (rank.get(a.fieldId) ?? 999) - (rank.get(b.fieldId) ?? 999),
      )
    }
    return `${JSON.stringify(ordered, null, 2)}\n`
  }

  /** Discard local edits and restore the bundled mapping.json. */
  resetToBundled(): void {
    this.mappings.clear()
    for (const m of mappingData as FieldMapping[]) {
      this.mappings.set(m.fieldId, m)
    }
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
    this.emit()
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.getAll()))
  }

  private emit(): void {
    for (const listener of this.listeners) listener()
  }
}

export const mappingStore = new MappingStore()
