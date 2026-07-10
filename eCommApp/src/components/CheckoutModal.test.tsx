import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import CheckoutModal from './CheckoutModal'

describe('CheckoutModal', () => {
  it('renders modal content and calls onConfirm', () => {
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    render(<CheckoutModal onConfirm={onConfirm} onCancel={onCancel} />)

    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    expect(screen.getByText('Do you want to proceed with the checkout?')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Continue Checkout'))
    expect(onConfirm).toHaveBeenCalled()
  })

  it('calls onCancel when return button clicked', () => {
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    render(<CheckoutModal onConfirm={onConfirm} onCancel={onCancel} />)
    fireEvent.click(screen.getByText('Return to cart'))
    expect(onCancel).toHaveBeenCalled()
  })
})
