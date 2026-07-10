import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from './LoginPage'

describe('LoginPage', () => {
  it('shows validation on empty submit', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    await user.click(screen.getByText('Login'))
    expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument()
  })

  it('accepts correct admin credentials', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={["/login"]}><LoginPage /></MemoryRouter>)
    await user.type(screen.getByPlaceholderText('Username'), 'admin')
    await user.type(screen.getByPlaceholderText('Password'), 'admin')
    await user.click(screen.getByText('Login'))
    expect(screen.queryByText(/Invalid credentials/i)).not.toBeInTheDocument()
  })
})
