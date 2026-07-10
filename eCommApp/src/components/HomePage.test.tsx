import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import HomePage from './HomePage'

describe('HomePage', () => {
  it('renders welcome message and links', () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>)
    expect(screen.getByText(/Welcome/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Products/i })).toBeInTheDocument()
  })
})
