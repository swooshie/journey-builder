export type RawActionBlueprintGraph = {
  id: string
  tenant_id: string
  name: string
  description: string
  category: string
  nodes: RawActionBlueprintNode[]
  edges: RawActionBlueprintEdge[]
  forms: RawFormDefinition[]
  branches: unknown[]
  triggers: unknown[]
}

export type RawActionBlueprintNode = {
  id: string
  type: string
  position: {
    x: number
    y: number
  }
  data: {
    id: string
    component_key: string
    component_type: string
    component_id: string
    name: string
    prerequisites: string[]
    input_mapping: Record<string, unknown>
  }
}

export type RawActionBlueprintEdge = {
  source: string
  target: string
}

export type RawFormDefinition = {
  id: string
  name: string
  description: string
  field_schema: {
    type: 'object'
    properties: Record<string, RawFieldSchema>
    required?: string[]
  }
  ui_schema?: {
    elements?: Array<{
      scope?: string
      label?: string
    }>
  }
}

export type RawFieldSchema = {
  type: string
  title?: string
  format?: string
  avantos_type?: string
  items?: {
    enum?: string[]
    type?: string
  }
}

export type JourneyField = {
  key: string
  label: string
  type: string
  avantosType: string | null
  required: boolean
}

export type JourneyFormNode = {
  nodeId: string
  blueprintComponentId: string
  formId: string
  name: string
  prerequisiteNodeIds: string[]
  fields: JourneyField[]
  inputMapping: Record<string, unknown>
}

export type JourneyGraph = {
  id: string
  name: string
  forms: JourneyFormNode[]
  formsByNodeId: Record<string, JourneyFormNode>
  formsByFormId: Record<string, RawFormDefinition>
  upstreamByNodeId: Record<string, string[]>
  downstreamByNodeId: Record<string, string[]>
}
