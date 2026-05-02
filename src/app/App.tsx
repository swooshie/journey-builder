import { FormWorkspace } from '../features/forms/FormWorkspace'

export function App() {
  return (
    <main className="app-shell">
      <section className="hero-panel">
        <p className="eyebrow">Avantos Coding Challenge</p>
        <h1>Journey Builder</h1>
        <p className="hero-copy">
          React + TypeScript implementation focused on graph traversal,
          prefill mapping, and an extensible source-provider model.
        </p>
        <p className="hero-credit">Aditya Jhaveri · adityaajhaveri@gmail.com</p>
      </section>

      <FormWorkspace />
    </main>
  )
}
