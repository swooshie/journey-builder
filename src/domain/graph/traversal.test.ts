import { actionBlueprintGraphFixture } from '../../test/fixtures/actionBlueprintGraph'
import { normalizeActionBlueprintGraph } from './normalizeActionBlueprintGraph'
import {
  getDirectDependencies,
  getTopologicallySortedForms,
  getTransitiveDependencies,
} from './traversal'

describe('normalizeActionBlueprintGraph', () => {
  it('normalizes form nodes and preserves field order from the ui schema', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    expect(graph.forms).toHaveLength(6)
    expect(graph.formsByNodeId['form-a'].fields.map((field) => field.key)).toEqual([
      'id',
      'name',
      'email',
    ])
    expect(graph.formsByNodeId['form-d'].inputMapping).toEqual({
      email: {
        type: 'form_field',
        value: 'form-a.email',
      },
    })
  })
})

describe('graph traversal', () => {
  it('returns direct dependencies for a form', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    expect(getDirectDependencies(graph, 'form-f').map((form) => form.name)).toEqual([
      'Form D',
      'Form E',
    ])
  })

  it('returns transitive dependencies without direct parents', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    expect(
      getTransitiveDependencies(graph, 'form-f').map((form) => form.name),
    ).toEqual(['Form B', 'Form C', 'Form A'])
  })

  it('returns forms in topological order derived from graph dependencies', () => {
    const graph = normalizeActionBlueprintGraph(actionBlueprintGraphFixture)

    expect(getTopologicallySortedForms(graph).map((form) => form.name)).toEqual([
      'Form A',
      'Form B',
      'Form C',
      'Form D',
      'Form E',
      'Form F',
    ])
  })
})
