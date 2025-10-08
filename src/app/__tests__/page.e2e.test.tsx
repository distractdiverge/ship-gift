import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HomePage from '@/app/page'

// Mock all the UI components and icons to focus on testing the page logic
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, ...props }: any) => (
    <button data-testid="mock-button" {...props}>{children}</button>
  ),
}))

jest.mock('@/components/ui/Card', () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="mock-card" {...props}>{children}</div>
  ),
}))

jest.mock('lucide-react', () => ({
  Package: () => <div data-testid="package-icon">📦</div>,
  Heart: () => <div data-testid="heart-icon">❤️</div>,
  Shield: () => <div data-testid="shield-icon">🛡️</div>,
  Truck: () => <div data-testid="truck-icon">🚛</div>,
  Users: () => <div data-testid="users-icon">👥</div>,
  MapPin: () => <div data-testid="mappin-icon">📍</div>,
  Star: () => <div data-testid="star-icon">⭐</div>,
  ArrowRight: () => <div data-testid="arrowright-icon">➡️</div>,
}))

describe('HomePage E2E', () => {
  it('renders all main sections', () => {
    render(<HomePage />)

    // Hero section
    expect(screen.getByText('Free Stuff,')).toBeInTheDocument()
    expect(screen.getByText('You Just Pay Shipping')).toBeInTheDocument()
    expect(screen.getByText(/ShipGift is a free marketplace/)).toBeInTheDocument()

    // Features section
    expect(screen.getByText('Why Choose ShipGift?')).toBeInTheDocument()
    expect(screen.getByText('Safe & Secure')).toBeInTheDocument()
    expect(screen.getByText('Easy Shipping')).toBeInTheDocument()
    expect(screen.getByText('Mutual Aid Focus')).toBeInTheDocument()

    // How it works section
    expect(screen.getByText('How ShipGift Works')).toBeInTheDocument()
    expect(screen.getByText('List Your Item')).toBeInTheDocument()
    expect(screen.getByText('Someone Claims It')).toBeInTheDocument()
    expect(screen.getByText('Ship & Track')).toBeInTheDocument()

    // CTA section
    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()
  })

  it('renders all navigation links', () => {
    render(<HomePage />)

    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(2)

    expect(screen.getByRole('link', { name: /browse items/i })).toHaveAttribute('href', '/browse')
    expect(screen.getByRole('link', { name: /list an item/i })).toHaveAttribute('href', '/list')
    expect(screen.getByRole('link', { name: /browse available items/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /list your first item/i })).toBeInTheDocument()
  })

  it('renders all feature cards with icons', () => {
    render(<HomePage />)

    // Check for icons
    expect(screen.getByTestId('shield-icon')).toBeInTheDocument()
    expect(screen.getByTestId('truck-icon')).toBeInTheDocument()
    expect(screen.getByTestId('heart-icon')).toBeInTheDocument()
    expect(screen.getByTestId('mappin-icon')).toBeInTheDocument()
    expect(screen.getByTestId('star-icon')).toBeInTheDocument()
    expect(screen.getByTestId('users-icon')).toBeInTheDocument()
  })

  it('renders process steps with numbered icons', () => {
    render(<HomePage />)

    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('renders all buttons with proper styling', () => {
    render(<HomePage />)

    const buttons = screen.getAllByTestId('mock-button')
    expect(buttons.length).toBeGreaterThan(2)

    // Check for different button types
    expect(buttons.some(button => button.textContent?.includes('Browse Items'))).toBe(true)
    expect(buttons.some(button => button.textContent?.includes('List an Item'))).toBe(true)
    expect(buttons.some(button => button.textContent?.includes('Browse Available Items'))).toBe(true)
  })

  it('renders cards in grid layout', () => {
    render(<HomePage />)

    const cards = screen.getAllByTestId('mock-card')
    expect(cards.length).toBeGreaterThan(5) // Should have feature cards and process cards
  })

  it('has proper semantic HTML structure', () => {
    render(<HomePage />)

    // Should have proper heading hierarchy
    const h1 = screen.getByText('Free Stuff,').closest('h1')
    expect(h1).toBeInTheDocument()

    const h2s = screen.getAllByRole('heading').filter(h => h.tagName === 'H2')
    expect(h2s.length).toBeGreaterThanOrEqual(3)

    // Should have main sections
    expect(screen.getByText('Why Choose ShipGift?').closest('section')).toBeInTheDocument()
    expect(screen.getByText('How ShipGift Works').closest('section')).toBeInTheDocument()
  })

  it('renders with proper accessibility features', () => {
    render(<HomePage />)

    // Should have proper ARIA labels and roles
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)

    // Should have proper heading structure for screen readers
    const headings = screen.getAllByRole('heading')
    expect(headings.length).toBeGreaterThan(3)

    // Should have descriptive alt text for icons (handled by icon components)
    expect(screen.getByTestId('package-icon')).toBeInTheDocument()
  })

  it('renders responsive design elements', () => {
    render(<HomePage />)

    // Should have responsive grid classes
    const gridElements = document.querySelectorAll('[class*="grid"]')
    expect(gridElements.length).toBeGreaterThan(0)

    // Should have responsive text sizing
    const responsiveText = screen.getByText('Free Stuff,').closest('[class*="text-4xl"]')
    expect(responsiveText).toBeInTheDocument()
  })

  it('renders call-to-action sections with proper emphasis', () => {
    render(<HomePage />)

    // Hero CTA
    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()
    expect(screen.getByText('Join thousands of people building stronger communities through mutual aid.')).toBeInTheDocument()

    // Bottom CTA
    expect(screen.getByRole('link', { name: /browse available items/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /list your first item/i })).toBeInTheDocument()
  })

  it('maintains proper content flow and readability', () => {
    render(<HomePage />)

    // Should have good content hierarchy
    expect(screen.getByText('Free Stuff,')).toBeInTheDocument()
    expect(screen.getByText('ShipGift is a free marketplace')).toBeInTheDocument()
    expect(screen.getByText('Why Choose ShipGift?')).toBeInTheDocument()
    expect(screen.getByText('How ShipGift Works')).toBeInTheDocument()
    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()

    // Should have descriptive supporting text
    expect(screen.getByText(/Built with safety, community, and accessibility in mind/)).toBeInTheDocument()
    expect(screen.getByText(/Simple steps to give and receive items for free/)).toBeInTheDocument()
  })
})
