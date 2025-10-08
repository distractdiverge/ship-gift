import { render, screen } from '@testing-library/react'
import HomePage from '@/app/page'

// Mock the UI components
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, ...props }: any) => (
    <button {...props}>{children}</button>
  ),
}))

jest.mock('@/components/ui/Card', () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="card" {...props}>{children}</div>
  ),
}))

// Mock the icons
jest.mock('lucide-react', () => ({
  Package: () => <div data-testid="package-icon">Package</div>,
  Heart: () => <div data-testid="heart-icon">Heart</div>,
  Shield: () => <div data-testid="shield-icon">Shield</div>,
  Truck: () => <div data-testid="truck-icon">Truck</div>,
  Users: () => <div data-testid="users-icon">Users</div>,
  MapPin: () => <div data-testid="mappin-icon">MapPin</div>,
  Star: () => <div data-testid="star-icon">Star</div>,
  ArrowRight: () => <div data-testid="arrowright-icon">ArrowRight</div>,
}))

describe('HomePage', () => {
  it('renders the main hero section', () => {
    render(<HomePage />)

    expect(screen.getByText('Free Stuff,')).toBeInTheDocument()
    expect(screen.getByText('You Just Pay Shipping')).toBeInTheDocument()
    expect(screen.getByText('ShipGift is a free marketplace built for mutual aid and community support.')).toBeInTheDocument()
  })

  it('renders call-to-action buttons', () => {
    render(<HomePage />)

    expect(screen.getByRole('link', { name: /browse items/i })).toHaveAttribute('href', '/browse')
    expect(screen.getByRole('link', { name: /list an item/i })).toHaveAttribute('href', '/list')
  })

  it('renders features section with correct content', () => {
    render(<HomePage />)

    expect(screen.getByText('Why Choose ShipGift?')).toBeInTheDocument()
    expect(screen.getByText('Safe & Secure')).toBeInTheDocument()
    expect(screen.getByText('Easy Shipping')).toBeInTheDocument()
    expect(screen.getByText('Mutual Aid Focus')).toBeInTheDocument()
    expect(screen.getByText('Local & National')).toBeInTheDocument()
    expect(screen.getByText('Reputation System')).toBeInTheDocument()
    expect(screen.getByText('Community Driven')).toBeInTheDocument()
  })

  it('renders "How It Works" section', () => {
    render(<HomePage />)

    expect(screen.getByText('How ShipGift Works')).toBeInTheDocument()
    expect(screen.getByText('List Your Item')).toBeInTheDocument()
    expect(screen.getByText('Someone Claims It')).toBeInTheDocument()
    expect(screen.getByText('Ship & Track')).toBeInTheDocument()
  })

  it('renders feature highlights with icons', () => {
    render(<HomePage />)

    expect(screen.getByTestId('shield-icon')).toBeInTheDocument()
    expect(screen.getByTestId('truck-icon')).toBeInTheDocument()
    expect(screen.getByTestId('heart-icon')).toBeInTheDocument()
    expect(screen.getByTestId('mappin-icon')).toBeInTheDocument()
    expect(screen.getByTestId('star-icon')).toBeInTheDocument()
    expect(screen.getByTestId('users-icon')).toBeInTheDocument()
  })

  it('renders the bottom CTA section', () => {
    render(<HomePage />)

    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()
    expect(screen.getByText('Join thousands of people building stronger communities through mutual aid.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse available items/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /list your first item/i })).toBeInTheDocument()
  })

  it('has proper semantic HTML structure', () => {
    render(<HomePage />)

    // Should have main sections
    expect(screen.getByText('Free Stuff,')).toBeInTheDocument()
    expect(screen.getByText('Why Choose ShipGift?')).toBeInTheDocument()
    expect(screen.getByText('How ShipGift Works')).toBeInTheDocument()
    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()
  })

  it('renders responsive grid layouts', () => {
    render(<HomePage />)

    // Features should be in a grid
    const featureCards = screen.getAllByTestId('card')
    expect(featureCards).toHaveLength(6) // 6 feature cards

    // Steps should be in a grid
    expect(screen.getByText('List Your Item')).toBeInTheDocument()
    expect(screen.getByText('Someone Claims It')).toBeInTheDocument()
    expect(screen.getByText('Ship & Track')).toBeInTheDocument()
  })

  it('renders all navigation elements', () => {
    render(<HomePage />)

    // Hero section elements
    expect(screen.getByText('Free Stuff,')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse items/i })).toBeInTheDocument()

    // Feature section
    expect(screen.getByText('Safe & Secure')).toBeInTheDocument()

    // Process section
    expect(screen.getByText('How ShipGift Works')).toBeInTheDocument()

    // CTA section
    expect(screen.getByText('Ready to Start Giving or Receiving?')).toBeInTheDocument()
  })

  it('maintains proper heading hierarchy', () => {
    render(<HomePage />)

    // Main heading should be h1
    const mainHeading = screen.getByText('Free Stuff,')
    expect(mainHeading.closest('h1')).toBeInTheDocument()

    // Section headings should be h2
    const sectionHeadings = [
      screen.getByText('Why Choose ShipGift?'),
      screen.getByText('How ShipGift Works'),
      screen.getByText('Ready to Start Giving or Receiving?')
    ]
    sectionHeadings.forEach(heading => {
      expect(heading.closest('h2')).toBeInTheDocument()
    })
  })

  it('renders with proper accessibility', () => {
    render(<HomePage />)

    // Should have proper ARIA labels and roles
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)

    // Should have proper heading structure for screen readers
    const headings = screen.getAllByRole('heading')
    expect(headings.length).toBeGreaterThan(3)
  })
})
