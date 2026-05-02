import { useState } from 'react'
import {
  getDirectDependencies,
  getTopologicallySortedForms,
} from '../../domain/graph/traversal'
import { SelectedFormPanel } from './SelectedFormPanel'
import {
  getBaseMappingsForForm,
  getMappedFieldCount,
  type FormMappingState,
  toEditableMappings,
} from './prefillState'
import { useJourneyGraph } from './useJourneyGraph'

function EmptyState() {
  return (
    <section className="form-detail-panel empty-panel">
      <p className="section-label">No Selection</p>
      <h2>Select a form</h2>
      <p className="workspace-copy">
        Choose a form from the graph to inspect its fields, dependencies, and
        prefill configuration.
      </p>
    </section>
  )
}

export function FormWorkspace() {
  const graphState = useJourneyGraph()
  const [selectedFormNodeId, setSelectedFormNodeId] = useState<string | null>(null)
  const [editableMappings, setEditableMappings] = useState<FormMappingState>({})

  if (graphState.status === 'loading') {
    return (
      <section className="workspace-panel" aria-labelledby="workspace-title">
        <div className="workspace-header">
          <div>
            <h2 id="workspace-title">Loading graph</h2>
          </div>
          <span className="status-badge">Fetching</span>
        </div>
        <p className="workspace-copy">
          Requesting the action blueprint graph from the configured mock server
          endpoint.
        </p>
      </section>
    )
  }

  if (graphState.status === 'error') {
    return (
      <section className="workspace-panel" aria-labelledby="workspace-title">
        <div className="workspace-header">
          <div>
            <h2 id="workspace-title">Unable to load graph</h2>
          </div>
          <span className="status-badge">Blocked</span>
        </div>
        <p className="workspace-copy">{graphState.error}</p>
        <p className="workspace-copy">
          Start the mock server and point the app at it with
          `VITE_API_BASE_URL=http://127.0.0.1:3001` or set
          `VITE_GRAPH_ENDPOINT` directly if the route differs.
        </p>
      </section>
    )
  }

  const mappings =
    Object.keys(editableMappings).length > 0
      ? editableMappings
      : toEditableMappings(graphState.graph)
  const orderedForms = getTopologicallySortedForms(graphState.graph)

  const effectiveSelectedFormNodeId =
    selectedFormNodeId && graphState.graph.formsByNodeId[selectedFormNodeId]
      ? selectedFormNodeId
      : orderedForms[0]?.nodeId ?? null

  const selectedForm = effectiveSelectedFormNodeId
    ? graphState.graph.formsByNodeId[effectiveSelectedFormNodeId]
    : null

  return (
    <section className="workspace-panel" aria-labelledby="workspace-title">
      <div className="workspace-header">
        <div>
          <h2 id="workspace-title">{graphState.graph.name}</h2>
        </div>
        <span className="status-badge">{graphState.graph.forms.length} forms</span>
      </div>

      <p className="workspace-copy">
        Forms are loaded from the action blueprint graph. Prefill mappings are
        editable, and source options are composed from pluggable providers.
      </p>

      <div className="workspace-grid">
        <aside className="form-list-panel" aria-label="Forms">
          <ul className="form-list">
            {orderedForms.map((form) => {
              const effectiveIsSelected = form.nodeId === effectiveSelectedFormNodeId
              const formMappings = mappings[form.nodeId] ?? {}
              const directDependencies = getDirectDependencies(
                graphState.graph,
                form.nodeId,
              )
              const dependencySummary =
                directDependencies.length === 0
                  ? 'Root form'
                  : directDependencies.length === 1
                    ? `Depends on ${directDependencies[0].name}`
                    : `Depends on ${directDependencies
                        .map((dependency) => dependency.name)
                        .join(', ')}`

              return (
                <li key={form.nodeId}>
                  <button
                    type="button"
                    className={
                      effectiveIsSelected ? 'form-card form-card-active' : 'form-card'
                    }
                    onClick={() => setSelectedFormNodeId(form.nodeId)}
                  >
                    <span className="form-card-title">{form.name}</span>
                    <span className="form-card-badge">{dependencySummary}</span>
                    <span className="form-card-meta">{form.fields.length} fields</span>
                    <span className="form-card-meta">
                      {getMappedFieldCount(formMappings)} mapped fields
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        {selectedForm ? (
          <SelectedFormPanel
            graph={graphState.graph}
            selectedForm={selectedForm}
            editableMappings={mappings[selectedForm.nodeId] ?? {}}
            onAssignMapping={(fieldKey, mapping) => {
              setEditableMappings((current) => ({
                ...current,
                [selectedForm.nodeId]: {
                  ...getBaseMappingsForForm(
                    graphState.graph,
                    current,
                    selectedForm.nodeId,
                  ),
                  [fieldKey]: mapping,
                },
              }))
            }}
            onClearMapping={(fieldKey) => {
              setEditableMappings((current) => ({
                ...current,
                [selectedForm.nodeId]: {
                  ...getBaseMappingsForForm(
                    graphState.graph,
                    current,
                    selectedForm.nodeId,
                  ),
                  [fieldKey]: undefined,
                },
              }))
            }}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  )
}
