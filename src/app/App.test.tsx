import { render, screen } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('renders the challenge heading', () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () => new Promise(() => undefined),
    )

    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /journey builder/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: /loading graph/i }),
    ).toBeInTheDocument()
  })
})
