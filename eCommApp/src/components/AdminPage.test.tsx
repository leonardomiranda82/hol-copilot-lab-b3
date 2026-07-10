import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import AdminPage from './AdminPage'

describe('AdminPage', () => {
  it('applies discount and ends sale', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><AdminPage /></MemoryRouter>)
    const input = screen.getByLabelText(/Set Sale Percent/i)
    await user.clear(input)
    await user.type(input, '20')
    await user.click(screen.getByText('Submit'))
    expect(screen.getByText(/All products are 20% off!/i)).toBeInTheDocument()
    await user.click(screen.getByText('End Sale'))
    expect(screen.getByText(/No sale active./i)).toBeInTheDocument()
  })
})
