import { render, screen } from '@testing-library/react'
import { Footer } from '@/components/layout/Footer'

describe('Footer', () => {
  it('renders the ShipGift logo and brand name', () => {
    render(<Footer />)

    expect(screen.getByText('ShipGift')).toBeInTheDocument()
    expect(screen.getByText('A free marketplace where items are given away for free. You only pay for shipping.')).toBeInTheDocument()
  })

  it('renders all navigation sections', () => {
    render(<Footer />)

    expect(screen.getByText('Browse')).toBeInTheDocument()
    expect(screen.getByText('Community')).toBeInTheDocument()
    expect(screen.getByText('Why ShipGift?')).toBeInTheDocument()
  })

  it('renders all footer links correctly', () => {
    render(<Footer />)

    // Browse section links
    expect(screen.getByRole('link', { name: /all items/i })).toHaveAttribute('href', '/browse')
    expect(screen.getByRole('link', { name: /electronics/i })).toHaveAttribute('href', '/browse?category=electronics')

    // Community section links
    expect(screen.getByRole('link', { name: /mutual aid/i })).toHaveAttribute('href', '/mutual-aid')
    expect(screen.getByRole('link', { name: /community guidelines/i })).toHaveAttribute('href', '/guidelines')
    expect(screen.getByRole('link', { name: /help center/i })).toHaveAttribute('href', '/help')
    expect(screen.getByRole('link', { name: /contact us/i })).toHaveAttribute('href', '/contact')

    // Policy links
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: /privacy/i })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: /terms/i })).toHaveAttribute('href', '/terms')
  })

  it('renders feature highlights with icons', () => {
    render(<Footer />)

    expect(screen.getByText('Free items, mutual aid focused')).toBeInTheDocument()
    expect(screen.getByText('Safe, secure transactions')).toBeInTheDocument()
    expect(screen.getByText('Easy shipping & tracking')).toBeInTheDocument()
  })

  it('renders copyright and mission statement', () => {
    render(<Footer />)

    expect(screen.getByText('© 2024 ShipGift. Made with ❤️ for the community.')).toBeInTheDocument()
    expect(screen.getByText('Built on principles of mutual aid and accessibility.')).toBeInTheDocument()
  })

  it('has proper semantic HTML structure', () => {
    render(<Footer />)

    const footer = screen.getByRole('contentinfo')
    expect(footer).toBeInTheDocument()

    // Should have proper heading structure
    const headings = screen.getAllByRole('heading')
    expect(headings.length).toBeGreaterThan(0)

    // Should have navigation sections
    const navSections = screen.getAllByRole('group')
    expect(navSections.length).toBeGreaterThanOrEqual(3)
  })

  it('renders responsive grid layout', () => {
    render(<Footer />)

    // Should have responsive grid classes
    const gridContainer = screen.getByText('ShipGift').closest('.grid')
    expect(gridContainer).toHaveClass('grid-cols-1', 'md:grid-cols-4')
  })
})
