import type { RawActionBlueprintGraph } from '../domain/graph/types'

export const DEFAULT_GRAPH_ENDPOINT =
  '/api/v1/1/actions/blueprints/bp_01jk766tckfwx84xjcxazggzyc/graph'

function buildGraphEndpoint() {
  const explicitEndpoint = import.meta.env.VITE_GRAPH_ENDPOINT
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

  if (explicitEndpoint) {
    return explicitEndpoint
  }

  if (!apiBaseUrl) {
    return DEFAULT_GRAPH_ENDPOINT
  }

  return `${apiBaseUrl.replace(/\/$/, '')}${DEFAULT_GRAPH_ENDPOINT}`
}

export async function fetchActionBlueprintGraph(
  endpoint = buildGraphEndpoint(),
): Promise<RawActionBlueprintGraph> {
  const response = await fetch(endpoint)

  if (!response.ok) {
    throw new Error(`Failed to load graph: ${response.status}`)
  }

  return response.json() as Promise<RawActionBlueprintGraph>
}
