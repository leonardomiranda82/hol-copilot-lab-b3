import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ReviewModal from './ReviewModal'

const product = {
  id: 'p1',
  name: 'TestProd',
  price: 1,
  image: '',
  reviews: [
    { author: 'Alice', comment: 'Good', date: new Date().toISOString() }
  ],
  inStock: true
}

describe('ReviewModal', () => {
  it('renders reviews and calls onSubmit with new review', () => {
    const onClose = vi.fn()
    const onSubmit = vi.fn()
    const { container } = render(<ReviewModal product={product as any} onClose={onClose} onSubmit={onSubmit} />)

    expect(screen.getByText('Reviews for TestProd')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()

    // Fill and submit form
    const authorInput = screen.getByPlaceholderText('Your name') as HTMLInputElement
    const commentInput = screen.getByPlaceholderText('Your review') as HTMLTextAreaElement
    fireEvent.change(authorInput, { target: { value: 'Bob' } })
    fireEvent.change(commentInput, { target: { value: 'Nice' } })
    fireEvent.click(screen.getByText('Submit'))

    expect(onSubmit).toHaveBeenCalled()
    const submitted = onSubmit.mock.calls[0][0]
    expect(submitted.author).toBe('Bob')
    expect(submitted.comment).toBe('Nice')
  })

  it('calls onClose when backdrop clicked', () => {
    const onClose = vi.fn()
    const onSubmit = vi.fn()
    const { container } = render(<ReviewModal product={product as any} onClose={onClose} onSubmit={onSubmit} />)
    const backdrop = container.querySelector('.modal-backdrop') as HTMLElement
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalled()
  })
})
