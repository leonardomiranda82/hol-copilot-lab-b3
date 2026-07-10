import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import ProductsPage from './ProductsPage'
import { MemoryRouter } from 'react-router-dom'
import { CartContext } from '../context/CartContext'

const sampleProduct = {
  id: 'p1',
  name: 'Apple',
  price: 1.5,
  image: 'apple.jpg',
  reviews: [],
  inStock: true,
  description: 'Tasty apple'
}

describe('ProductsPage', () => {
  beforeEach(() => {
    // stub global fetch to return sample product for each file
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() =>
      Promise.resolve({ ok: true, json: async () => sampleProduct })
    ))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('loads and displays products and calls addToCart when button clicked', async () => {
    const addToCart = vi.fn()
    render(
      <MemoryRouter>
        <CartContext.Provider value={{ cartItems: [], addToCart, clearCart: vi.fn() }}>
          <ProductsPage />
        </CartContext.Provider>
      </MemoryRouter>
    )

    // wait for products to load
    await waitFor(() => expect(screen.getByText('Our Products')).toBeInTheDocument())

    // since fetch returns the same product for all files, assert at least one product is shown
    expect(screen.getAllByText('Apple').length).toBeGreaterThan(0)

    // click Add to Cart on first product
    const addButtons = screen.getAllByRole('button', { name: /add to cart/i })
    expect(addButtons.length).toBeGreaterThan(0)
    await userEvent.click(addButtons[0])
    expect(addToCart).toHaveBeenCalled()
  })

  it('disables add button and shows Out of Stock when product not in stock', async () => {
    // override fetch to return out-of-stock product
    const oos = { ...sampleProduct, id: 'p2', name: 'Grape', inStock: false }
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve({ ok: true, json: async () => oos })))

    const addToCart = vi.fn()
    render(
      <MemoryRouter>
        <CartContext.Provider value={{ cartItems: [], addToCart, clearCart: vi.fn() }}>
          <ProductsPage />
        </CartContext.Provider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByText('Our Products')).toBeInTheDocument())
    // Find all Out of Stock buttons and assert each is disabled
    const oosButtons = screen.getAllByRole('button', { name: /out of stock/i })
    expect(oosButtons.length).toBeGreaterThan(0)
    oosButtons.forEach(btn => expect(btn).toBeDisabled())
  })
})
