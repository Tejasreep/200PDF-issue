export type NormalizedRect = {
  x: number
  y: number
  width: number
  height: number
}

export type FieldMapping = {
  fieldId: string
  page: number
  bounds: NormalizedRect
  section?: string
}

export type FieldDefinition = {
  id: string
  label: string
  section: string
  placeholder?: string
}

/** Active field location for the navigator (page + highlight only). */
export type NavigationTarget = {
  fieldId: string
  page: number
  bounds: NormalizedRect
}
