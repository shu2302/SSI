import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DishDetailModal } from './DishDetailModal';
import type { Dish } from '../types';

const mockDish: Dish = {
  id: '1',
  name: 'Pad Thai',
  description: 'Classic Thai stir-fried rice noodles with shrimp, peanuts, and lime.',
  price: '14.99',
  category: 'NOODLES',
  image: '/images/pad-thai.jpg',
  isAvailable: true,
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-01T00:00:00Z',
};

describe('DishDetailModal', () => {
  it('renders dish details when open', () => {
    const onClose = vi.fn();

    render(
      <DishDetailModal dish={mockDish} isOpen={true} onClose={onClose} />
    );

    expect(screen.getByText('Pad Thai')).toBeInTheDocument();
    expect(screen.getByText(/Classic Thai stir-fried rice noodles/)).toBeInTheDocument();
    expect(screen.getByText('$14.99')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Pad Thai' })).toBeInTheDocument();
  });

  it('does not render content when closed', () => {
    const onClose = vi.fn();

    render(
      <DishDetailModal dish={mockDish} isOpen={false} onClose={onClose} />
    );

    expect(screen.queryByText('Pad Thai')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();

    render(
      <DishDetailModal dish={mockDish} isOpen={true} onClose={onClose} />
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders Add to Cart button', () => {
    const onClose = vi.fn();

    render(
      <DishDetailModal dish={mockDish} isOpen={true} onClose={onClose} />
    );

    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
  });

  it('has accessible dialog role', () => {
    const onClose = vi.fn();

    render(
      <DishDetailModal dish={mockDish} isOpen={true} onClose={onClose} />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
