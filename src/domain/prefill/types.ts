import type { JourneyGraph } from '../graph/types'

export type PrefillSourceKind = 'direct' | 'transitive' | 'global'

export type PrefillMappingValue = {
  type: 'form_field' | 'global'
  value: string
  label?: string
  sourceKind?: PrefillSourceKind
}

export type PrefillSourceItem = {
  id: string
  label: string
  value: string
  kind: PrefillSourceKind
  fieldKey: string
  formNodeId?: string
  formName?: string
  mappingType: PrefillMappingValue['type']
}

export type PrefillSourceGroup = {
  id: string
  label: string
  kind: PrefillSourceKind
  items: PrefillSourceItem[]
}

export type PrefillSourceProviderContext = {
  graph: JourneyGraph
  selectedFormNodeId: string
}

export interface PrefillSourceProvider {
  id: string
  buildGroups(context: PrefillSourceProviderContext): PrefillSourceGroup[]
}
