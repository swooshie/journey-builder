import { useMemo, useState } from 'react'
import type { JourneyFormNode, JourneyGraph } from '../../domain/graph/types'
import {
  buildPrefillSourceGroups,
  DirectDependencyPrefillSourceProvider,
  GlobalPrefillSourceProvider,
  toPrefillMappingValue,
  TransitiveDependencyPrefillSourceProvider,
} from '../../domain/prefill/providers'
import type { PrefillMappingValue } from '../../domain/prefill/types'
import {
  formatMappingValue,
  getMappedFieldCount,
  mappingKindLabel,
} from './prefillState'
import { SourcePickerModal } from './SourcePickerModal'

const providers = [
  new DirectDependencyPrefillSourceProvider(),
  new TransitiveDependencyPrefillSourceProvider(),
  new GlobalPrefillSourceProvider(),
]

export function SelectedFormPanel({
  graph,
  selectedForm,
  editableMappings,
  onAssignMapping,
  onClearMapping,
}: {
  graph: JourneyGraph
  selectedForm: JourneyFormNode
  editableMappings: Record<string, PrefillMappingValue | undefined>
  onAssignMapping: (fieldKey: string, mapping: PrefillMappingValue) => void
  onClearMapping: (fieldKey: string) => void
}) {
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null)

  const sourceGroups = useMemo(
    () =>
      buildPrefillSourceGroups(
        {
          graph,
          selectedFormNodeId: selectedForm.nodeId,
        },
        providers,
      ),
    [graph, selectedForm.nodeId],
  )

  const activeField = selectedForm.fields.find((field) => field.key === activeFieldKey) ?? null

  return (
    <>
      <section className="form-detail-panel" aria-labelledby="selected-form-title">
        <div className="workspace-header">
          <div>
            <p className="section-label">Selected Form</p>
            <h2 id="selected-form-title">{selectedForm.name}</h2>
          </div>
          <span className="status-badge">
            {getMappedFieldCount(editableMappings)} mapped
          </span>
        </div>

        <p className="workspace-copy">
          Click an unmapped field to add prefill data. Existing mappings can be
          replaced or cleared from the field row.
        </p>

        <div className="detail-grid detail-grid-single">
          <section className="detail-card">
            <p className="section-label">Field Mapping</p>
            <ul className="field-list">
              {selectedForm.fields.map((field) => {
                const mapping = editableMappings[field.key]
                const kindLabel = mappingKindLabel(mapping)

                return (
                  <li key={field.key} className="field-row field-row-card">
                    <button
                      type="button"
                      className="field-trigger"
                      onClick={() => setActiveFieldKey(field.key)}
                    >
                      <strong>{field.label}</strong>
                      <p className="field-meta">
                        {field.key} · {field.avantosType ?? field.type}
                      </p>
                    </button>

                    <div className="field-actions">
                      {kindLabel ? (
                        <span className="source-kind-badge">{kindLabel}</span>
                      ) : null}

                      <span
                        className={
                          mapping
                            ? 'mapping-pill mapping-pill-active'
                            : 'mapping-pill'
                        }
                      >
                        {formatMappingValue(mapping)}
                      </span>

                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => setActiveFieldKey(field.key)}
                        aria-label={`${mapping ? 'Replace' : 'Add'} ${field.label} mapping`}
                      >
                        {mapping ? 'Replace' : 'Add'}
                      </button>

                      {mapping ? (
                        <button
                          type="button"
                          className="ghost-button ghost-button-danger"
                          onClick={() => onClearMapping(field.key)}
                          aria-label={`Clear ${field.label} mapping`}
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </section>

      {activeField ? (
        <SourcePickerModal
          fieldLabel={activeField.label}
          groups={sourceGroups}
          onClose={() => setActiveFieldKey(null)}
          onSelect={(source) => {
            onAssignMapping(activeField.key, toPrefillMappingValue(source))
            setActiveFieldKey(null)
          }}
        />
      ) : null}
    </>
  )
}
