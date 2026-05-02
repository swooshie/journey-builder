import type { RawActionBlueprintGraph } from '../../domain/graph/types'

export const actionBlueprintGraphFixture: RawActionBlueprintGraph = {
  id: 'bp_1',
  tenant_id: 'tenant_1',
  name: 'Journey Fixture',
  description: 'Fixture graph',
  category: 'Demo',
  nodes: [
    {
      id: 'form-a',
      type: 'form',
      position: { x: 0, y: 0 },
      data: {
        id: 'component-a',
        component_key: 'form-a',
        component_type: 'form',
        component_id: 'shared-form-a',
        name: 'Form A',
        prerequisites: [],
        input_mapping: {},
      },
    },
    {
      id: 'form-b',
      type: 'form',
      position: { x: 100, y: 0 },
      data: {
        id: 'component-b',
        component_key: 'form-b',
        component_type: 'form',
        component_id: 'shared-form-b',
        name: 'Form B',
        prerequisites: ['form-a'],
        input_mapping: {
          email: {
            type: 'form_field',
            value: 'form-a.email',
          },
        },
      },
    },
    {
      id: 'form-c',
      type: 'form',
      position: { x: 100, y: 100 },
      data: {
        id: 'component-c',
        component_key: 'form-c',
        component_type: 'form',
        component_id: 'shared-form-c',
        name: 'Form C',
        prerequisites: ['form-a'],
        input_mapping: {},
      },
    },
    {
      id: 'form-d',
      type: 'form',
      position: { x: 200, y: 0 },
      data: {
        id: 'component-d',
        component_key: 'form-d',
        component_type: 'form',
        component_id: 'shared-form-d',
        name: 'Form D',
        prerequisites: ['form-b'],
        input_mapping: {
          email: {
            type: 'form_field',
            value: 'form-a.email',
          },
        },
      },
    },
    {
      id: 'form-e',
      type: 'form',
      position: { x: 200, y: 100 },
      data: {
        id: 'component-e',
        component_key: 'form-e',
        component_type: 'form',
        component_id: 'shared-form-e',
        name: 'Form E',
        prerequisites: ['form-c'],
        input_mapping: {},
      },
    },
    {
      id: 'form-f',
      type: 'form',
      position: { x: 300, y: 0 },
      data: {
        id: 'component-f',
        component_key: 'form-f',
        component_type: 'form',
        component_id: 'shared-form-f',
        name: 'Form F',
        prerequisites: ['form-d', 'form-e'],
        input_mapping: {},
      },
    },
  ],
  edges: [
    { source: 'form-a', target: 'form-b' },
    { source: 'form-a', target: 'form-c' },
    { source: 'form-b', target: 'form-d' },
    { source: 'form-c', target: 'form-e' },
    { source: 'form-d', target: 'form-f' },
    { source: 'form-e', target: 'form-f' },
  ],
  forms: [
    {
      id: 'shared-form-a',
      name: 'Shared Form A',
      description: 'Form A definition',
      field_schema: {
        type: 'object',
        required: ['email'],
        properties: {
          id: { type: 'string', title: 'ID', avantos_type: 'short-text' },
          name: { type: 'string', title: 'Name', avantos_type: 'short-text' },
          email: { type: 'string', title: 'Email', avantos_type: 'short-text' },
        },
      },
      ui_schema: {
        elements: [
          { scope: '#/properties/id', label: 'ID' },
          { scope: '#/properties/name', label: 'Name' },
          { scope: '#/properties/email', label: 'Email' },
        ],
      },
    },
    {
      id: 'shared-form-b',
      name: 'Shared Form B',
      description: 'Form B definition',
      field_schema: {
        type: 'object',
        required: ['email'],
        properties: {
          dynamic_checkbox_group: {
            type: 'array',
            title: 'Dynamic Checkbox Group',
            avantos_type: 'checkbox-group',
          },
          dynamic_object: {
            type: 'object',
            title: 'Dynamic Object',
            avantos_type: 'object-enum',
          },
          email: { type: 'string', title: 'Email', avantos_type: 'short-text' },
        },
      },
      ui_schema: {
        elements: [
          {
            scope: '#/properties/dynamic_checkbox_group',
            label: 'Dynamic Checkbox Group',
          },
          { scope: '#/properties/dynamic_object', label: 'Dynamic Object' },
          { scope: '#/properties/email', label: 'Email' },
        ],
      },
    },
    {
      id: 'shared-form-c',
      name: 'Shared Form C',
      description: 'Form C definition',
      field_schema: {
        type: 'object',
        properties: {
          notes: { type: 'string', title: 'Notes', avantos_type: 'multi-line-text' },
          owner: { type: 'string', title: 'Owner', avantos_type: 'short-text' },
        },
      },
      ui_schema: {
        elements: [
          { scope: '#/properties/notes', label: 'Notes' },
          { scope: '#/properties/owner', label: 'Owner' },
        ],
      },
    },
    {
      id: 'shared-form-d',
      name: 'Shared Form D',
      description: 'Form D definition',
      field_schema: {
        type: 'object',
        properties: {
          dynamic_checkbox_group: {
            type: 'array',
            title: 'Dynamic Checkbox Group',
            avantos_type: 'checkbox-group',
          },
          dynamic_object: {
            type: 'object',
            title: 'Dynamic Object',
            avantos_type: 'object-enum',
          },
          email: { type: 'string', title: 'Email', avantos_type: 'short-text' },
          notes: { type: 'string', title: 'Notes', avantos_type: 'multi-line-text' },
        },
      },
      ui_schema: {
        elements: [
          {
            scope: '#/properties/dynamic_checkbox_group',
            label: 'Dynamic Checkbox Group',
          },
          { scope: '#/properties/dynamic_object', label: 'Dynamic Object' },
          { scope: '#/properties/email', label: 'Email' },
          { scope: '#/properties/notes', label: 'Notes' },
        ],
      },
    },
    {
      id: 'shared-form-e',
      name: 'Shared Form E',
      description: 'Form E definition',
      field_schema: {
        type: 'object',
        properties: {
          reviewer: {
            type: 'string',
            title: 'Reviewer',
            avantos_type: 'short-text',
          },
        },
      },
      ui_schema: {
        elements: [{ scope: '#/properties/reviewer', label: 'Reviewer' }],
      },
    },
    {
      id: 'shared-form-f',
      name: 'Shared Form F',
      description: 'Form F definition',
      field_schema: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            title: 'Summary',
            avantos_type: 'multi-line-text',
          },
        },
      },
      ui_schema: {
        elements: [{ scope: '#/properties/summary', label: 'Summary' }],
      },
    },
  ],
  branches: [],
  triggers: [],
}
