import { normalizeActionBlueprintGraph } from '../graph/normalizeActionBlueprintGraph'
import { actionBlueprintGraphFixture } from '../../test/fixtures/actionBlueprintGraph'
import {
  buildPrefillSourceGroups,
  DirectDependencyPrefillSourceProvider,
  GlobalPrefillSourceProvider,
  toPrefillMappingValue,
  TransitiveDependencyPrefillSourceProvider,
} from './providers'

describe('prefill source providers', () => {
  it('builds direct, transitive, and global groups for a selected form', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    const groups = buildPrefillSourceGroups(
      {
        graph,
        selectedFormNodeId: 'form-d',
      },
      [
        new DirectDependencyPrefillSourceProvider(),
        new TransitiveDependencyPrefillSourceProvider(),
        new GlobalPrefillSourceProvider(),
      ],
    )

    expect(groups.map((group) => `${group.kind}:${group.label}`)).toEqual([
      'direct:Form B',
      'transitive:Form A',
      'global:Client Organization Properties',
      'global:Action Properties',
    ])
    expect(groups[0].items[0].value).toBe('form-b.dynamic_checkbox_group')
    expect(groups[1].items[2].value).toBe('form-a.email')
  })

  it('converts a source item into a persisted mapping value', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)
    const [directGroup] = buildPrefillSourceGroups(
      {
        graph,
        selectedFormNodeId: 'form-d',
      },
      [new DirectDependencyPrefillSourceProvider()],
    )

    expect(toPrefillMappingValue(directGroup.items[2])).toEqual({
      type: 'form_field',
      value: 'form-b.email',
      label: 'Form B -> Email',
      sourceKind: 'direct',
    })
  })

  it('returns only global groups for a root form with no upstream dependencies', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    const groups = buildPrefillSourceGroups(
      {
        graph,
        selectedFormNodeId: 'form-a',
      },
      [
        new DirectDependencyPrefillSourceProvider(),
        new TransitiveDependencyPrefillSourceProvider(),
        new GlobalPrefillSourceProvider(),
      ],
    )

    expect(groups.map((group) => `${group.kind}:${group.label}`)).toEqual([
      'global:Client Organization Properties',
      'global:Action Properties',
    ])
  })
})
