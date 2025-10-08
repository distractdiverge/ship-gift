import { render, screen } from '@testing-library/react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card'

describe('Card Components', () => {
  describe('Card', () => {
    it('renders with default props', () => {
      render(<Card>Card content</Card>)

      const card = screen.getByText('Card content')
      expect(card).toBeInTheDocument()
      expect(card.closest('.rounded-xl')).toHaveClass('border', 'bg-card', 'shadow')
    })

    it('applies custom className', () => {
      render(<Card className="custom-class">Card content</Card>)

      const card = screen.getByText('Card content')
      expect(card.closest('.rounded-xl')).toHaveClass('custom-class')
    })

    it('passes through other props', () => {
      render(<Card data-testid="test-card" id="card-1">Card content</Card>)

      const card = screen.getByTestId('test-card')
      expect(card).toHaveAttribute('id', 'card-1')
    })

    it('has proper semantic structure', () => {
      render(<Card>Card content</Card>)

      const card = screen.getByText('Card content').closest('[class*="rounded-xl"]')
      expect(card).toBeInTheDocument()
      expect(card?.tagName).toBe('DIV')
    })
  })

  describe('CardHeader', () => {
    it('renders with default props', () => {
      render(
        <Card>
          <CardHeader>Header content</CardHeader>
        </Card>
      )

      const header = screen.getByText('Header content')
      expect(header).toBeInTheDocument()
      expect(header.closest('.flex')).toHaveClass('flex-col', 'space-y-1.5', 'p-6')
    })

    it('applies custom className', () => {
      render(
        <Card>
          <CardHeader className="custom-header">Header content</CardHeader>
        </Card>
      )

      const header = screen.getByText('Header content').closest('.flex')
      expect(header).toHaveClass('custom-header')
    })
  })

  describe('CardTitle', () => {
    it('renders as h3 with default props', () => {
      render(
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
        </CardHeader>
      )

      const title = screen.getByText('Card Title')
      expect(title).toBeInTheDocument()
      expect(title.tagName).toBe('H3')
      expect(title).toHaveClass('font-semibold', 'leading-none', 'tracking-tight')
    })

    it('applies custom className', () => {
      render(
        <CardHeader>
          <CardTitle className="custom-title">Card Title</CardTitle>
        </CardHeader>
      )

      const title = screen.getByText('Card Title')
      expect(title).toHaveClass('custom-title')
    })
  })

  describe('CardDescription', () => {
    it('renders as paragraph with default props', () => {
      render(
        <CardHeader>
          <CardDescription>Description text</CardDescription>
        </CardHeader>
      )

      const description = screen.getByText('Description text')
      expect(description).toBeInTheDocument()
      expect(description.tagName).toBe('P')
      expect(description).toHaveClass('text-sm', 'text-muted-foreground')
    })

    it('applies custom className', () => {
      render(
        <CardHeader>
          <CardDescription className="custom-desc">Description text</CardDescription>
        </CardHeader>
      )

      const description = screen.getByText('Description text')
      expect(description).toHaveClass('custom-desc')
    })
  })

  describe('CardContent', () => {
    it('renders with default props', () => {
      render(
        <Card>
          <CardContent>Content text</CardContent>
        </Card>
      )

      const content = screen.getByText('Content text')
      expect(content).toBeInTheDocument()
      expect(content.closest('div')).toHaveClass('p-6', 'pt-0')
    })

    it('applies custom className', () => {
      render(
        <Card>
          <CardContent className="custom-content">Content text</CardContent>
        </Card>
      )

      const content = screen.getByText('Content text').closest('div')
      expect(content).toHaveClass('custom-content')
    })
  })

  describe('CardFooter', () => {
    it('renders with default props', () => {
      render(
        <Card>
          <CardFooter>Footer text</CardFooter>
        </Card>
      )

      const footer = screen.getByText('Footer text')
      expect(footer).toBeInTheDocument()
      expect(footer.closest('div')).toHaveClass('flex', 'items-center', 'p-6', 'pt-0')
    })

    it('applies custom className', () => {
      render(
        <Card>
          <CardFooter className="custom-footer">Footer text</CardFooter>
        </Card>
      )

      const footer = screen.getByText('Footer text').closest('div')
      expect(footer).toHaveClass('custom-footer')
    })
  })

  describe('Complete Card Composition', () => {
    it('renders a complete card with all components', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Test Card</CardTitle>
            <CardDescription>This is a test card</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Card content goes here</p>
          </CardContent>
          <CardFooter>
            <button>Action Button</button>
          </CardFooter>
        </Card>
      )

      expect(screen.getByText('Test Card')).toBeInTheDocument()
      expect(screen.getByText('This is a test card')).toBeInTheDocument()
      expect(screen.getByText('Card content goes here')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /action button/i })).toBeInTheDocument()
    })

    it('maintains proper component hierarchy', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Title</CardTitle>
          </CardHeader>
          <CardContent>Content</CardContent>
        </Card>
      )

      // Verify the structure is maintained
      const card = screen.getByText('Content').closest('[class*="rounded-xl"]')
      const header = screen.getByText('Title').closest('[class*="flex-col"]')
      const content = screen.getByText('Content').closest('[class*="p-6"]')

      expect(card).toContainElement(header)
      expect(card).toContainElement(content)
    })
  })
})
