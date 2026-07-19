import type { MappingStore } from '../mapping/MappingStore'
import type { NavigationTarget } from '../mapping/types'

type Listener = (target: NavigationTarget | null) => void

/**
 * Bridges form focus and document location.
 * Does not render — DocumentNavigator switches page and draws the highlight.
 */
export class NavigationEngine {
  private active: NavigationTarget | null = null
  private listeners = new Set<Listener>()
  private readonly store: MappingStore

  constructor(store: MappingStore) {
    this.store = store
  }

  getActive(): NavigationTarget | null {
    return this.active
  }

  focusField(fieldId: string): NavigationTarget | null {
    const mapping = this.store.get(fieldId)
    if (!mapping) {
      this.active = null
      this.emit()
      return null
    }

    this.active = {
      fieldId,
      page: mapping.page,
      bounds: mapping.bounds,
    }
    this.emit()
    return this.active
  }

  clearFocus(): void {
    this.active = null
    this.emit()
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.active)
  }
}
