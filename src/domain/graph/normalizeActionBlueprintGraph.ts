import type {
  JourneyField,
  JourneyFormNode,
  JourneyGraph,
  RawActionBlueprintGraph,
  RawFormDefinition,
} from './types'

function titleFromKey(key: string) {
  return key
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function buildFieldOrder(form: RawFormDefinition) {
  const orderedKeys =
    form.ui_schema?.elements
      ?.map((element) => element.scope?.match(/#\/properties\/(.+)/)?.[1])
      .filter((key): key is string => Boolean(key)) ?? []

  const propertyKeys = Object.keys(form.field_schema.properties)

  return [
    ...orderedKeys,
    ...propertyKeys.filter((key) => !orderedKeys.includes(key)),
  ]
}

function normalizeFields(form: RawFormDefinition): JourneyField[] {
  const requiredKeys = new Set(form.field_schema.required ?? [])

  return buildFieldOrder(form).flatMap((fieldKey) => {
    const field = form.field_schema.properties[fieldKey]

    if (!field) {
      return []
    }

    return {
      key: fieldKey,
      label: field.title ?? titleFromKey(fieldKey),
      type: field.type,
      avantosType: field.avantos_type ?? null,
      required: requiredKeys.has(fieldKey),
    }
  })
}

export function normalizeActionBlueprintGraph(
  rawGraph: RawActionBlueprintGraph,
): JourneyGraph {
  const formsByFormId = Object.fromEntries(
    rawGraph.forms.map((form) => [form.id, form]),
  )

  const formNodes = rawGraph.nodes
    .filter((node) => node.type === 'form')
    .map<JourneyFormNode>((node) => {
      const form = formsByFormId[node.data.component_id]

      if (!form) {
        throw new Error(`Missing form definition for component ${node.id}`)
      }

      return {
        nodeId: node.id,
        blueprintComponentId: node.data.id,
        formId: form.id,
        name: node.data.name,
        prerequisiteNodeIds: node.data.prerequisites,
        fields: normalizeFields(form),
        inputMapping: node.data.input_mapping ?? {},
      }
    })

  const formsByNodeId = Object.fromEntries(
    formNodes.map((formNode) => [formNode.nodeId, formNode]),
  )

  const upstreamByNodeId = Object.fromEntries(
    formNodes.map((formNode) => [formNode.nodeId, [] as string[]]),
  )
  const downstreamByNodeId = Object.fromEntries(
    formNodes.map((formNode) => [formNode.nodeId, [] as string[]]),
  )

  for (const edge of rawGraph.edges) {
    if (!upstreamByNodeId[edge.target] || !downstreamByNodeId[edge.source]) {
      continue
    }

    upstreamByNodeId[edge.target].push(edge.source)
    downstreamByNodeId[edge.source].push(edge.target)
  }

  return {
    id: rawGraph.id,
    name: rawGraph.name,
    forms: formNodes,
    formsByNodeId,
    formsByFormId,
    upstreamByNodeId,
    downstreamByNodeId,
  }
}
