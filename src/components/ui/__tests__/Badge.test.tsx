import { render, screen } from '@testing-library/react'
import { Badge } from '@/components/ui/Badge'

describe('Badge', () => {
  it('renders with default props', () => {
    render(<Badge>Default Badge</Badge>)

    const badge = screen.getByText('Default Badge')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveClass(
      'inline-flex',
      'items-center',
      'rounded-full',
      'border',
      'px-2.5',
      'py-0.5',
      'text-xs',
      'font-semibold',
      'bg-primary',
      'text-primary-foreground'
    )
  })

  it('renders with different variants', () => {
    const { rerender } = render(<Badge variant="default">Default</Badge>)
    expect(screen.getByText('Default')).toHaveClass('bg-primary')

    rerender(<Badge variant="secondary">Secondary</Badge>)
    expect(screen.getByText('Secondary')).toHaveClass('bg-secondary')

    rerender(<Badge variant="destructive">Destructive</Badge>)
    expect(screen.getByText('Destructive')).toHaveClass('bg-destructive')

    rerender(<Badge variant="outline">Outline</Badge>)
    expect(screen.getByText('Outline')).toHaveClass('text-foreground')
  })

  it('applies custom className', () => {
    render(<Badge className="custom-badge">Custom Badge</Badge>)

    const badge = screen.getByText('Custom Badge')
    expect(badge).toHaveClass('custom-badge')
  })

  it('passes through other props', () => {
    render(<Badge data-testid="test-badge" id="badge-1">Test Badge</Badge>)

    const badge = screen.getByTestId('test-badge')
    expect(badge).toHaveAttribute('id', 'badge-1')
  })

  it('has proper semantic structure', () => {
    render(<Badge>Test Badge</Badge>)

    const badge = screen.getByText('Test Badge')
    expect(badge.tagName).toBe('DIV')
    expect(badge).toHaveAttribute('role') // Should have implicit role
  })

  it('renders with different content types', () => {
    const { rerender } = render(<Badge>Text Content</Badge>)
    expect(screen.getByText('Text Content')).toBeInTheDocument()

    rerender(<Badge>123</Badge>)
    expect(screen.getByText('123')).toBeInTheDocument()

    rerender(<Badge>Badge with spaces</Badge>)
    expect(screen.getByText('Badge with spaces')).toBeInTheDocument()
  })

  it('handles empty content', () => {
    render(<Badge></Badge>)

    const badge = screen.getByText('')
    expect(badge).toBeInTheDocument()
  })

  it('maintains styling with various text lengths', () => {
    const shortText = 'Hi'
    const longText = 'This is a very long badge text that should still look good'

    const { rerender } = render(<Badge>{shortText}</Badge>)
    expect(screen.getByText(shortText)).toBeInTheDocument()

    rerender(<Badge>{longText}</Badge>)
    expect(screen.getByText(longText)).toBeInTheDocument()

    // Both should have the same base classes
    const badges = screen.getAllByText(/Hi|This is a very long badge/)
    badges.forEach(badge => {
      expect(badge).toHaveClass('inline-flex', 'items-center', 'rounded-full')
    })
  })
})
