import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormWorkspace } from './FormWorkspace'
import { actionBlueprintGraphFixture } from '../../test/fixtures/actionBlueprintGraph'

function getFormCard(name: string) {
  return screen.getByRole('button', {
    name: new RegExp(`^${name}\\b`, 'i'),
  })
}

describe('FormWorkspace', () => {
  it('loads forms and shows the first form by default', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    render(<FormWorkspace />)

    expect(
      screen.getByRole('heading', { level: 2, name: /loading graph/i }),
    ).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: /journey fixture/i }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('button').slice(0, 6).map((button) => button.textContent),
    ).toEqual([
      expect.stringContaining('Form A'),
      expect.stringContaining('Form B'),
      expect.stringContaining('Form C'),
      expect.stringContaining('Form D'),
      expect.stringContaining('Form E'),
      expect.stringContaining('Form F'),
    ])

    expect(screen.getByRole('heading', { level: 2, name: 'Form A' })).toBeInTheDocument()
    expect(screen.getByText(/root form/i)).toBeInTheDocument()
    expect(screen.getAllByText(/depends on form a/i)).toHaveLength(2)
    expect(screen.getByText(/depends on form d, form e/i)).toBeInTheDocument()
    expect(screen.getByText(/^0 mapped$/i)).toBeInTheDocument()
  })

  it('allows selecting another form and shows its mapping summary', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    const user = userEvent.setup()

    render(<FormWorkspace />)

    await screen.findByRole('heading', { name: /journey fixture/i })
    await user.click(getFormCard('Form D'))

    expect(screen.getByRole('heading', { level: 2, name: 'Form D' })).toBeInTheDocument()
    expect(screen.getByText(/^1 mapped$/i)).toBeInTheDocument()
    expect(screen.getByText(/form a -> email/i)).toBeInTheDocument()
    expect(screen.getByText(/^transitive$/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /replace/i })).toBeInTheDocument()
  })

  it('shows setup guidance when the graph request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network down'))

    render(<FormWorkspace />)

    expect(
      await screen.findByRole('heading', { level: 2, name: /unable to load graph/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/network down/i)).toBeInTheDocument()
    expect(screen.getByText(/vite_api_base_url/i)).toBeInTheDocument()
  })

  it('adds and clears a prefill mapping from the source picker modal', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    const user = userEvent.setup()

    render(<FormWorkspace />)

    await screen.findByRole('heading', { name: /journey fixture/i })
    await user.click(getFormCard('Form A'))
    await user.click(screen.getByRole('button', { name: /add id mapping/i }))

    expect(
      screen.getByRole('heading', { level: 2, name: /id/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/client organization properties/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /client organization name/i }),
    )

    expect(screen.getByText(/^1 mapped$/i)).toBeInTheDocument()
    expect(screen.getByText(/client organization name/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear id mapping/i }))

    expect(screen.getByText(/^0 mapped$/i)).toBeInTheDocument()
  })

  it('replaces an existing mapping without changing the mapped field count', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    const user = userEvent.setup()

    render(<FormWorkspace />)

    await screen.findByRole('heading', { name: /journey fixture/i })
    await user.click(getFormCard('Form D'))

    expect(screen.getByText(/^1 mapped$/i)).toBeInTheDocument()
    expect(screen.getByText(/form a -> email/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /replace email mapping/i }))
    await user.click(screen.getByRole('button', { name: /form b -> email/i }))

    expect(screen.getByText(/^1 mapped$/i)).toBeInTheDocument()
    expect(screen.getByText(/form b -> email/i)).toBeInTheDocument()
    expect(screen.getByText(/^direct$/i)).toBeInTheDocument()
  })

  it('supports replacing a form-field mapping with a global mapping', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    const user = userEvent.setup()

    render(<FormWorkspace />)

    await screen.findByRole('heading', { name: /journey fixture/i })
    await user.click(getFormCard('Form D'))
    await user.click(screen.getByRole('button', { name: /replace email mapping/i }))
    await user.click(screen.getByRole('button', { name: /client organization name/i }))

    expect(screen.getByText(/^1 mapped$/i)).toBeInTheDocument()
    expect(screen.getByText(/client organization name/i)).toBeInTheDocument()
    expect(screen.getByText(/^global$/i)).toBeInTheDocument()
  })

  it('shows both direct parent groups for a form with multiple prerequisites', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(actionBlueprintGraphFixture), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )

    const user = userEvent.setup()

    render(<FormWorkspace />)

    await screen.findByRole('heading', { name: /journey fixture/i })
    await user.click(getFormCard('Form F'))
    await user.click(screen.getByRole('button', { name: /add summary mapping/i }))

    expect(
      screen.getByRole('heading', { level: 3, name: /^form d$/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: /^form e$/i }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/direct dependency/i)).toHaveLength(2)
  })
})
