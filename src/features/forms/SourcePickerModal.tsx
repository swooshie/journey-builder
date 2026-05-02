import type { PrefillSourceGroup, PrefillSourceItem } from '../../domain/prefill/types'
import { groupKindLabel } from './prefillState'

export function SourcePickerModal({
  fieldLabel,
  groups,
  onClose,
  onSelect,
}: {
  fieldLabel: string
  groups: PrefillSourceGroup[]
  onClose: () => void
  onSelect: (source: PrefillSourceItem) => void
}) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-picker-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="workspace-header">
          <div>
            <p className="section-label">Add Prefill</p>
            <h2 id="source-picker-title">{fieldLabel}</h2>
          </div>
          <button type="button" className="ghost-button" onClick={onClose}>
            Close
          </button>
        </div>

        <p className="workspace-copy">
          Select a source from direct dependencies, transitive ancestors, or
          global data. This UI is driven by source providers rather than
          hard-coded source types.
        </p>

        <div className="source-group-list">
          {groups.length > 0 ? (
            groups.map((group) => (
              <section key={group.id} className="source-group-card">
                <div className="source-group-header">
                  <div>
                    <p className="section-label">{groupKindLabel(group.kind)}</p>
                    <h3>{group.label}</h3>
                  </div>
                  <span className="group-count">{group.items.length} options</span>
                </div>

                <ul className="source-option-list">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="source-option"
                        onClick={() => onSelect(item)}
                      >
                        <span className="source-option-title">{item.label}</span>
                        <span className="source-option-meta">{item.value}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <section className="source-group-card">
              <p className="section-label">No Sources</p>
              <h3>No available prefill sources</h3>
              <p className="workspace-copy">
                This form has no direct or transitive upstream forms, so only
                providers that can emit standalone global data would produce
                options here.
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
