# Journey Builder Challenge

React + TypeScript implementation of the Avantos Journey Builder coding challenge.

Submitted by: Aditya Jhaveri  
Email: adityaajhaveri@gmail.com

## What It Does

- Fetches the action blueprint graph from the mock server
- Normalizes the graph into form instances plus DAG relationships
- Renders a selectable list of forms
- Orders forms topologically so prerequisites appear before downstream forms
- Lets you inspect and edit field-level prefill mappings
- Supports direct upstream, transitive upstream, and global source groups
- Models global data through `Action Properties` and `Client Organization Properties`
- Uses a provider-based source system so new source types can be added without rewriting the UI

## Stack

- React
- TypeScript
- Vite
- Vitest
- React Testing Library

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Optional environment setup:

Copy `.env.example` values into a local `.env` if you want the app to hit a running mock server.

If port `3000` is already used on your machine, use the repo-local mock server on `3001`:

```bash
npm run mock:server
npm run dev:local
```

Supported environment variables:

- `VITE_API_BASE_URL`
  - Example: `http://127.0.0.1:3001`
  - The app appends the known graph route to this base URL
- `VITE_GRAPH_ENDPOINT`
  - Use this if you want to override the full endpoint directly

## Mock Server

This repo includes a local graph fixture plus a lightweight mock server script, so you do not need port `3000` or an external clone just to run the app.

Bundled local mock server:

- `npm run mock:server`
- binds to `127.0.0.1:3001` by default

Optional local clone of the original mock server:

- `tools/frontendchallengeserver/`
- ignored by git for submission cleanliness

Original public mock server repo:

- `https://github.com/mosaic-avantos/frontendchallengeserver`

The app expects the graph route at:

- `/api/v1/1/actions/blueprints/bp_01jk766tckfwx84xjcxazggzyc/graph`

## Scripts

- `npm run dev`
- `npm run dev:local`
- `npm run mock:server`
- `npm run build`
- `npm run lint`
- `npm run test`

## Project Structure

```text
src/
  api/                Fetchers and endpoint configuration
  app/                App shell
  domain/
    graph/            Graph normalization and DAG traversal
    prefill/          Mapping types and source-provider system
  features/
    forms/            Form list, detail view, mapping state, and modal UI
  test/               Shared fixtures and test setup
```

## Architecture Notes

### Graph layer

The API response is split across:

- `nodes`: blueprint instances
- `edges`: DAG relationships
- `forms`: reusable form definitions

The app normalizes these into a `JourneyGraph` so the UI does not need to understand raw API joins.

### Prefill layer

Prefill source options are composed through the `PrefillSourceProvider` interface in [src/domain/prefill/types.ts](/Users/swooshie/Desktop/User/Aditya/Personal/Learn/journey-builder/src/domain/prefill/types.ts).

Current providers:

- direct dependency fields
- transitive dependency fields
- global demo data modeled as `Action Properties` and `Client Organization Properties`

The field editor and source-picker modal consume unified `PrefillSourceGroup[]` data, so the UI does not special-case source types.

Within the form feature, mapping-state helpers are separated from the container component so label hydration, mapping counts, and provenance formatting remain independently testable.

## Adding A New Source Provider

1. Create a provider in [src/domain/prefill/providers.ts](/Users/swooshie/Desktop/User/Aditya/Personal/Learn/journey-builder/src/domain/prefill/providers.ts) or a neighboring module.
2. Implement:

```ts
interface PrefillSourceProvider {
  id: string
  buildGroups(context: PrefillSourceProviderContext): PrefillSourceGroup[]
}
```

3. Return one or more `PrefillSourceGroup` objects with `items` that describe selectable source values.
4. Register the provider in the `providers` array in [src/features/forms/FormWorkspace.tsx](/Users/swooshie/Desktop/User/Aditya/Personal/Learn/journey-builder/src/features/forms/FormWorkspace.tsx).

No modal or field-row UI changes should be required if the provider returns valid groups.

## Testing

Tests cover:

- graph normalization and traversal
- source-provider composition
- form loading states
- add / replace / clear mapping flows

Run:

```bash
npm run test
```

## Current Tradeoffs

- Mapping edits are local-state only for now; they are not persisted back to an API
- The UI is intentionally simpler than the production node-based canvas
- Global data is demo data, which matches the challenge allowance
