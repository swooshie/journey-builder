import { useEffect, useState } from 'react'
import { fetchActionBlueprintGraph } from '../../api/actionBlueprintGraph'
import { normalizeActionBlueprintGraph } from '../../domain/graph/normalizeActionBlueprintGraph'
import type { JourneyGraph } from '../../domain/graph/types'

type UseJourneyGraphState =
  | {
      status: 'loading'
      graph: null
      error: null
    }
  | {
      status: 'success'
      graph: JourneyGraph
      error: null
    }
  | {
      status: 'error'
      graph: null
      error: string
    }

const initialState: UseJourneyGraphState = {
  status: 'loading',
  graph: null,
  error: null,
}

export function useJourneyGraph() {
  const [state, setState] = useState<UseJourneyGraphState>(initialState)

  useEffect(() => {
    let cancelled = false

    async function loadGraph() {
      setState(initialState)

      try {
        const rawGraph = await fetchActionBlueprintGraph()
        const graph = normalizeActionBlueprintGraph(rawGraph)

        if (!cancelled) {
          setState({
            status: 'success',
            graph,
            error: null,
          })
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            status: 'error',
            graph: null,
            error:
              error instanceof Error
                ? error.message
                : 'Unknown error while loading graph',
          })
        }
      }
    }

    void loadGraph()

    return () => {
      cancelled = true
    }
  }, [])

  return state
}
