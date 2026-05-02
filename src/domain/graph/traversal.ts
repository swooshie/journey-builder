import type { JourneyFormNode, JourneyGraph } from './types'

export function getFormNode(graph: JourneyGraph, nodeId: string) {
  const formNode = graph.formsByNodeId[nodeId]

  if (!formNode) {
    throw new Error(`Unknown form node: ${nodeId}`)
  }

  return formNode
}

export function getDirectDependencies(
  graph: JourneyGraph,
  nodeId: string,
): JourneyFormNode[] {
  return graph.upstreamByNodeId[nodeId].map((dependencyNodeId) =>
    getFormNode(graph, dependencyNodeId),
  )
}

export function getTransitiveDependencies(
  graph: JourneyGraph,
  nodeId: string,
): JourneyFormNode[] {
  const directDependencyIds = new Set(graph.upstreamByNodeId[nodeId])
  const visited = new Set<string>(directDependencyIds)
  const queue = [...directDependencyIds]
  const results: JourneyFormNode[] = []

  while (queue.length > 0) {
    const currentNodeId = queue.shift()

    if (!currentNodeId) {
      continue
    }

    for (const dependencyNodeId of graph.upstreamByNodeId[currentNodeId] ?? []) {
      if (visited.has(dependencyNodeId)) {
        continue
      }

      visited.add(dependencyNodeId)
      queue.push(dependencyNodeId)
      results.push(getFormNode(graph, dependencyNodeId))
    }
  }

  return results
}

export function getTopologicallySortedForms(graph: JourneyGraph): JourneyFormNode[] {
  const indegreeByNodeId = Object.fromEntries(
    graph.forms.map((form) => [form.nodeId, graph.upstreamByNodeId[form.nodeId].length]),
  )

  const sortedRootNodes = graph.forms
    .filter((form) => indegreeByNodeId[form.nodeId] === 0)
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((form) => form.nodeId)

  const queue = [...sortedRootNodes]
  const orderedNodeIds: string[] = []

  while (queue.length > 0) {
    const currentNodeId = queue.shift()

    if (!currentNodeId) {
      continue
    }

    orderedNodeIds.push(currentNodeId)

    const downstreamNodes = [...(graph.downstreamByNodeId[currentNodeId] ?? [])].sort(
      (leftNodeId, rightNodeId) =>
        getFormNode(graph, leftNodeId).name.localeCompare(
          getFormNode(graph, rightNodeId).name,
        ),
    )

    for (const downstreamNodeId of downstreamNodes) {
      indegreeByNodeId[downstreamNodeId] -= 1

      if (indegreeByNodeId[downstreamNodeId] === 0) {
        queue.push(downstreamNodeId)
      }
    }
  }

  if (orderedNodeIds.length !== graph.forms.length) {
    throw new Error('Graph contains a cycle or disconnected node bookkeeping error')
  }

  return orderedNodeIds.map((nodeId) => getFormNode(graph, nodeId))
}
