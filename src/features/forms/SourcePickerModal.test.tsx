import { render, screen } from '@testing-library/react'
import { SourcePickerModal } from './SourcePickerModal'

describe('SourcePickerModal', () => {
  it('shows the empty-state message when no source groups are available', () => {
    render(
      <SourcePickerModal
        fieldLabel="Email"
        groups={[]}
        onClose={() => {}}
        onSelect={() => {}}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: /email/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/no available prefill sources/i)).toBeInTheDocument()
    expect(
      screen.getByText(/providers that can emit standalone global data/i),
    ).toBeInTheDocument()
  })
})
