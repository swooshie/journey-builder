import type { JourneyGraph } from '../../domain/graph/types'
import type { PrefillMappingValue, PrefillSourceKind } from '../../domain/prefill/types'

export type FormMappingState = Record<
  string,
  Record<string, PrefillMappingValue | undefined>
>

function titleFromKey(key: string) {
  return key
    .split('.')
    .at(-1)
    ?.split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function inferMappingLabel(
  graph: JourneyGraph,
  targetFormNodeId: string,
  mapping: PrefillMappingValue,
): PrefillMappingValue {
  if (mapping.label) {
    return mapping
  }

  if (mapping.type === 'global') {
    return {
      ...mapping,
      label: titleFromKey(mapping.value) ?? mapping.value,
      sourceKind: mapping.sourceKind ?? 'global',
    }
  }

  const [sourceNodeId, sourceFieldKey] = mapping.value.split('.')
  const sourceForm = graph.formsByNodeId[sourceNodeId]
  const sourceField = sourceForm?.fields.find((field) => field.key === sourceFieldKey)

  if (!sourceForm || !sourceField) {
    return mapping
  }

  return {
    ...mapping,
    label: `${sourceForm.name} -> ${sourceField.label}`,
    sourceKind: graph.upstreamByNodeId[targetFormNodeId]?.includes(sourceNodeId)
      ? 'direct'
      : 'transitive',
  }
}

export function toEditableMappings(graph: JourneyGraph): FormMappingState {
  return Object.fromEntries(
    graph.forms.map((form) => [
      form.nodeId,
      Object.fromEntries(
        Object.entries(form.inputMapping).map(([fieldKey, mapping]) => [
          fieldKey,
          inferMappingLabel(graph, form.nodeId, mapping as PrefillMappingValue),
        ]),
      ),
    ]),
  )
}

export function getBaseMappingsForForm(
  graph: JourneyGraph,
  currentMappings: FormMappingState,
  formNodeId: string,
) {
  return currentMappings[formNodeId] ?? toEditableMappings(graph)[formNodeId]
}

export function getMappedFieldCount(
  mappings: Record<string, PrefillMappingValue | undefined>,
) {
  return Object.values(mappings).filter(Boolean).length
}

export function formatMappingValue(mapping: PrefillMappingValue | undefined) {
  if (!mapping) {
    return 'Not mapped'
  }

  return mapping.label ?? `${mapping.type}: ${mapping.value}`
}

export function mappingKindLabel(mapping: PrefillMappingValue | undefined) {
  if (!mapping?.sourceKind) {
    return null
  }

  switch (mapping.sourceKind) {
    case 'direct':
      return 'Direct'
    case 'transitive':
      return 'Transitive'
    case 'global':
      return 'Global'
  }
}

export function groupKindLabel(groupKind: PrefillSourceKind) {
  switch (groupKind) {
    case 'direct':
      return 'Direct dependency'
    case 'transitive':
      return 'Transitive dependency'
    case 'global':
      return 'Global data'
  }
}
