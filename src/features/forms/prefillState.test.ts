import { normalizeActionBlueprintGraph } from '../../domain/graph/normalizeActionBlueprintGraph'
import { actionBlueprintGraphFixture } from '../../test/fixtures/actionBlueprintGraph'
import {
  formatMappingValue,
  getMappedFieldCount,
  inferMappingLabel,
  mappingKindLabel,
  toEditableMappings,
} from './prefillState'

describe('prefillState', () => {
  it('hydrates transitive form mappings into human-readable labels', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)
    const mappings = toEditableMappings(graph)

    expect(mappings['form-d'].email).toEqual({
      type: 'form_field',
      value: 'form-a.email',
      label: 'Form A -> Email',
      sourceKind: 'transitive',
    })
  })

  it('hydrates global mappings into readable labels', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    expect(
      inferMappingLabel(graph, 'form-a', {
        type: 'global',
        value: 'global.client.region',
      }),
    ).toEqual({
      type: 'global',
      value: 'global.client.region',
      label: 'Region',
      sourceKind: 'global',
    })
  })

  it('keeps unknown form mappings intact when the source node cannot be resolved', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)
    const unresolvedMapping = {
      type: 'form_field' as const,
      value: 'missing-node.email',
    }

    expect(inferMappingLabel(graph, 'form-d', unresolvedMapping)).toEqual(
      unresolvedMapping,
    )
  })

  it('formats mapping labels and counts active mappings correctly', () => {
    expect(formatMappingValue(undefined)).toBe('Not mapped')
    expect(
      formatMappingValue({
        type: 'global',
        value: 'global.client.name',
        label: 'Client Name',
      }),
    ).toBe('Client Name')
    expect(mappingKindLabel({ type: 'global', value: 'x', sourceKind: 'global' })).toBe(
      'Global',
    )
    expect(
      getMappedFieldCount({
        a: undefined,
        b: { type: 'global', value: 'global.client.name' },
        c: { type: 'form_field', value: 'form-a.email' },
      }),
    ).toBe(2)
  })
})
