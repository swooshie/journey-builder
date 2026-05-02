import {
  getDirectDependencies,
  getTransitiveDependencies,
} from '../graph/traversal'
import type { JourneyFormNode } from '../graph/types'
import type {
  PrefillMappingValue,
  PrefillSourceGroup,
  PrefillSourceItem,
  PrefillSourceProvider,
  PrefillSourceProviderContext,
} from './types'

function mapFormFieldsToSourceItems(
  form: JourneyFormNode,
  kind: PrefillSourceItem['kind'],
): PrefillSourceItem[] {
  return form.fields.map((field) => ({
    id: `${kind}:${form.nodeId}:${field.key}`,
    label: `${form.name} -> ${field.label}`,
    value: `${form.nodeId}.${field.key}`,
    kind,
    fieldKey: field.key,
    formNodeId: form.nodeId,
    formName: form.name,
    mappingType: 'form_field',
  }))
}

export class DirectDependencyPrefillSourceProvider
  implements PrefillSourceProvider
{
  id = 'direct-dependency'

  buildGroups({
    graph,
    selectedFormNodeId,
  }: PrefillSourceProviderContext): PrefillSourceGroup[] {
    return getDirectDependencies(graph, selectedFormNodeId).map((form) => ({
      id: `direct:${form.nodeId}`,
      label: form.name,
      kind: 'direct',
      items: mapFormFieldsToSourceItems(form, 'direct'),
    }))
  }
}

export class TransitiveDependencyPrefillSourceProvider
  implements PrefillSourceProvider
{
  id = 'transitive-dependency'

  buildGroups({
    graph,
    selectedFormNodeId,
  }: PrefillSourceProviderContext): PrefillSourceGroup[] {
    return getTransitiveDependencies(graph, selectedFormNodeId).map((form) => ({
      id: `transitive:${form.nodeId}`,
      label: form.name,
      kind: 'transitive',
      items: mapFormFieldsToSourceItems(form, 'transitive'),
    }))
  }
}

const globalSourceGroups: PrefillSourceGroup[] = [
  {
    id: 'global:client-organization-properties',
    label: 'Client Organization Properties',
    kind: 'global',
    items: [
      {
        id: 'global:client.name',
        label: 'Client Organization Name',
        value: 'global.client.name',
        kind: 'global',
        fieldKey: 'name',
        mappingType: 'global',
      },
      {
        id: 'global:client.region',
        label: 'Client Organization Region',
        value: 'global.client.region',
        kind: 'global',
        fieldKey: 'region',
        mappingType: 'global',
      },
    ],
  },
  {
    id: 'global:action-properties',
    label: 'Action Properties',
    kind: 'global',
    items: [
      {
        id: 'global:action.ownerEmail',
        label: 'Action Owner Email',
        value: 'global.action.ownerEmail',
        kind: 'global',
        fieldKey: 'ownerEmail',
        mappingType: 'global',
      },
      {
        id: 'global:action.referenceId',
        label: 'Action Reference ID',
        value: 'global.action.referenceId',
        kind: 'global',
        fieldKey: 'referenceId',
        mappingType: 'global',
      },
    ],
  },
]

export class GlobalPrefillSourceProvider implements PrefillSourceProvider {
  id = 'global'

  buildGroups(): PrefillSourceGroup[] {
    return globalSourceGroups
  }
}

export function buildPrefillSourceGroups(
  context: PrefillSourceProviderContext,
  providers: PrefillSourceProvider[],
) {
  return providers.flatMap((provider) => provider.buildGroups(context))
}

export function toPrefillMappingValue(
  source: PrefillSourceItem,
): PrefillMappingValue {
  return {
    type: source.mappingType,
    value: source.value,
    label: source.label,
    sourceKind: source.kind,
  }
}
