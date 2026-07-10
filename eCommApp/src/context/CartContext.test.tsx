import React, { useContext } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'
import { CartProvider, CartContext } from './CartContext'

const TestConsumer = () => {
  const ctx = useContext(CartContext)
  if (!ctx) return null
  return (
    <div>
      <div data-testid="count">{ctx.cartItems.length}</div>
      <div data-testid="items">
        {ctx.cartItems.map(item => (
          <div key={item.id} data-testid={`item-${item.id}`}>
            <span>{item.name}</span>
            <span data-testid={`qty-${item.id}`}>{item.quantity}</span>
          </div>
        ))}
      </div>
      <button
        onClick={() =>
          ctx.addToCart({ id: 'p1', name: 'P1', price: 5, image: 'i', reviews: [], inStock: true })
        }
      >
        Add P1
      </button>
      <button onClick={() => ctx.clearCart()}>Clear</button>
    </div>
  )
}

describe('CartContext', () => {
  beforeEach(() => {})

  it('adds new item and increments quantity when adding same item', async () => {
    render(
      <CartProvider>
        <TestConsumer />
      </CartProvider>
    )

    const user = userEvent.setup()

    // Initially empty
    expect(screen.getByTestId('count').textContent).toBe('0')

    // Add item once
    await user.click(screen.getByText('Add P1'))
    expect(screen.getByTestId('count').textContent).toBe('1')
    expect(screen.getByTestId('qty-p1').textContent).toBe('1')

    // Add same item again -> quantity increments, but count remains 1
    await user.click(screen.getByText('Add P1'))
    expect(screen.getByTestId('count').textContent).toBe('1')
    expect(screen.getByTestId('qty-p1').textContent).toBe('2')
  })

  it('clears cart when clearCart is called', async () => {
    render(
      <CartProvider>
        <TestConsumer />
      </CartProvider>
    )
    const user = userEvent.setup()
    await user.click(screen.getByText('Add P1'))
    expect(screen.getByTestId('count').textContent).toBe('1')
    await user.click(screen.getByText('Clear'))
    expect(screen.getByTestId('count').textContent).toBe('0')
  })
})
