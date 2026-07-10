import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import CartPage from './CartPage';
import { CartContext, CartItem } from '../context/CartContext';
import React from 'react';

// Mocks de Header / Footer / CheckoutModal (simulam comportamento real para testar integrações)
vi.mock('./Header', () => ({
  default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
  default: () => <div data-testid="footer">Footer</div>
}));

vi.mock('./CheckoutModal', () => ({
  default: ({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) => (
    <div data-testid="checkout-modal">
      <button onClick={onConfirm} data-testid="confirm-checkout">Confirm</button>
      <button onClick={onCancel} data-testid="cancel-checkout">Cancel</button>
    </div>
  )
}));

const makeItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: '1',
  name: 'Test Product',
  price: 10.0,
  quantity: 1,
  image: 'test.jpg',
  reviews: [],
  inStock: true,
  ...overrides
});

const defaultItems = [
  makeItem({ id: '1', name: 'Test Product 1', price: 29.99, quantity: 2, image: 'test1.jpg' }),
  makeItem({ id: '2', name: 'Test Product 2', price: 49.99, quantity: 1, image: 'test2.jpg' })
];

const defaultContext = {
  cartItems: defaultItems,
  addToCart: vi.fn(),
  clearCart: vi.fn()
};

const renderWithContext = (ctx = defaultContext) =>
  render(
    <CartContext.Provider value={ctx as any}>
      <CartPage />
    </CartContext.Provider>
  );

describe('CartPage - unit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays cart items when cart has items', () => {
    // Arrange
    renderWithContext();
    // Act: render happened in Arrange
    // Assert
    expect(screen.getByText('Your Cart')).toBeInTheDocument();
    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    expect(screen.getByText('Price: $29.99')).toBeInTheDocument();
    expect(screen.getByText('Price: $49.99')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
  });

  it('renders header and footer components', () => {
    // Arrange
    renderWithContext();
    // Act / Assert
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('displays empty cart message when cart is empty and no checkout button', () => {
    // Arrange
    renderWithContext({ ...defaultContext, cartItems: [] });
    // Act / Assert
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    const checkoutBtn = screen.queryByRole('button', { name: /checkout/i });
    expect(checkoutBtn).toBeNull();
  });

  it('opens checkout modal when checkout button is clicked', async () => {
    // Arrange
    renderWithContext();
    const user = userEvent.setup();
    // Act
    const checkoutButton = screen.getByRole('button', { name: /checkout/i });
    await user.click(checkoutButton);
    // Assert
    expect(screen.getByTestId('checkout-modal')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-checkout')).toBeInTheDocument();
    expect(screen.getByTestId('cancel-checkout')).toBeInTheDocument();
  });

  it('calls clearCart when confirming checkout', async () => {
    // Arrange
    const ctx = { ...defaultContext, clearCart: vi.fn() };
    renderWithContext(ctx);
    const user = userEvent.setup();
    // Act: open modal and confirm
    await user.click(screen.getByRole('button', { name: /checkout/i }));
    await user.click(screen.getByTestId('confirm-checkout'));
    // Assert
    expect(ctx.clearCart).toHaveBeenCalledTimes(1);
  });

  it('shows order processed view after confirming checkout', async () => {
    // Arrange
    renderWithContext();
    const user = userEvent.setup();
    // Act
    await user.click(screen.getByRole('button', { name: /checkout/i }));
    await user.click(screen.getByTestId('confirm-checkout'));
    // Assert: order processed UI visible and displays processed items
    expect(screen.getByText('Your order has been processed!')).toBeInTheDocument();
    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
  });

  it('cancels checkout and returns to cart view when cancel clicked', async () => {
    // Arrange
    renderWithContext();
    const user = userEvent.setup();
    // Act: open modal then cancel
    await user.click(screen.getByRole('button', { name: /checkout/i }));
    await user.click(screen.getByTestId('cancel-checkout'));
    // Assert: cart view is visible again
    expect(screen.getByText('Your Cart')).toBeInTheDocument();
  });

  it('does not open checkout modal when cart is empty (negative)', async () => {
    // Arrange
    renderWithContext({ ...defaultContext, cartItems: [] });
    const user = userEvent.setup();
    // Act / Assert
    const checkoutBtn = screen.queryByRole('button', { name: /checkout/i });
    expect(checkoutBtn).toBeNull();
    // If a developer mistakenly queries and clicks, ensure it doesn't throw
    expect(() => (checkoutBtn ? user.click(checkoutBtn) : null)).not.toThrow();
  });

  it('throws if rendered without CartContext provider (safety check)', () => {
    // render without provider should throw the contextual error
    // suppress React error boundary warnings by catching the throw
    expect(() => render(<CartPage />)).toThrow(/CartContext must be used within a CartProvider/i);
  });

  it('handles items with large quantities and zero-price edge cases', () => {
    // Arrange: create two edge items
    const edgeItems = [
      makeItem({ id: 'a', name: 'Huge Qty', quantity: 1000, price: 0 }),
      makeItem({ id: 'b', name: 'Negative Price', quantity: 1, price: -5 })
    ];
    const ctx = { ...defaultContext, cartItems: edgeItems };
    renderWithContext(ctx);
    // Act / Assert: locate each card and assert its specific price and quantity
    const hugeCard = screen.getByText('Huge Qty').closest('.cart-item-card') as HTMLElement;
    expect(within(hugeCard).getByText('Quantity: 1000')).toBeInTheDocument();
    expect(within(hugeCard).getByText('Price: $0.00')).toBeInTheDocument();

    const negCard = screen.getByText('Negative Price').closest('.cart-item-card') as HTMLElement;
    expect(within(negCard).getByText('Quantity: 1')).toBeInTheDocument();
    expect(within(negCard).getByText('Price: $-5.00')).toBeInTheDocument();
  });
});