import { describe, it, expect } from 'vitest'
import { formatPrice, calculateTotal, validateEmail } from './helpers'

describe('helpers utils', () => {
  it('formats price correctly', () => {
    expect(formatPrice(0)).toBe('$0.00')
    expect(formatPrice(29.99)).toBe('$29.99')
    expect(formatPrice(-5)).toBe('-$5.00')
  })

  it('calculates totals correctly', () => {
    const items = [
      { price: 10, quantity: 2 },
      { price: 5, quantity: 3 }
    ]
    expect(calculateTotal(items)).toBe(10 * 2 + 5 * 3)
    expect(calculateTotal([])).toBe(0)
  })

  it('validates emails correctly', () => {
    expect(validateEmail('test@example.com')).toBe(true)
    expect(validateEmail('invalid-email')).toBe(false)
    expect(validateEmail('another.test@domain.co')).toBe(true)
  })
})
