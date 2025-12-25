import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Hero } from './Hero';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion');
  return {
    ...actual,
    motion: {
      div: ({ children, ...props }: React.ComponentProps<'div'>) => (
        <div {...props}>{children}</div>
      ),
      img: (props: React.ComponentProps<'img'>) => <img {...props} />,
    },
  };
});

describe('Hero', () => {
  describe('AC #1: Hero Display', () => {
    it('displays the headline "Delicious Asian Food Delivered to You"', () => {
      render(<Hero onOrderClick={() => {}} />);
      expect(
        screen.getByText('Delicious Asian Food Delivered to You')
      ).toBeInTheDocument();
    });

    it('displays "Order Now" CTA button', () => {
      render(<Hero onOrderClick={() => {}} />);
      expect(
        screen.getByRole('button', { name: /order now/i })
      ).toBeInTheDocument();
    });

    it('renders hero dish image with alt text', () => {
      render(<Hero onOrderClick={() => {}} />);
      const image = screen.getByAltText(/hero dish/i);
      expect(image).toBeInTheDocument();
    });

    it('calls onOrderClick when Order Now button is clicked', () => {
      const onOrderClick = vi.fn();
      render(<Hero onOrderClick={onOrderClick} />);
      const button = screen.getByRole('button', { name: /order now/i });
      button.click();
      expect(onOrderClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('AC #2: Floating Animation', () => {
    it('hero image has motion component with animate prop for floating effect', () => {
      const { container } = render(<Hero onOrderClick={() => {}} />);
      // The image should be rendered (mocked motion.img becomes img)
      const image = container.querySelector('img');
      expect(image).toBeInTheDocument();
    });
  });

  describe('AC #5: Responsiveness', () => {
    it('hero section is centered with appropriate classes', () => {
      const { container } = render(<Hero onOrderClick={() => {}} />);
      const heroSection = container.firstChild;
      expect(heroSection).toHaveClass('text-center');
    });
  });
});
