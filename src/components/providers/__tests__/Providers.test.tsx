import { render, screen, waitFor } from '@testing-library/react'
import { Providers } from '@/components/providers/Providers'

// Mock the AuthProvider
jest.mock('@/components/providers/AuthProvider', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth-provider">{children}</div>
  ),
}))

describe('Providers', () => {
  it('renders children correctly', () => {
    render(
      <Providers>
        <div data-testid="test-child">Child Component</div>
      </Providers>
    )

    expect(screen.getByTestId('test-child')).toBeInTheDocument()
    expect(screen.getByText('Child Component')).toBeInTheDocument()
  })

  it('wraps children with AuthProvider', () => {
    render(
      <Providers>
        <div>Test Content</div>
      </Providers>
    )

    const authProvider = screen.getByTestId('auth-provider')
    expect(authProvider).toBeInTheDocument()
    expect(authProvider).toHaveTextContent('Test Content')
  })

  it('handles multiple children', () => {
    render(
      <Providers>
        <div>First Child</div>
        <div>Second Child</div>
        <span>Third Child</span>
      </Providers>
    )

    expect(screen.getByText('First Child')).toBeInTheDocument()
    expect(screen.getByText('Second Child')).toBeInTheDocument()
    expect(screen.getByText('Third Child')).toBeInTheDocument()
  })

  it('handles nested components', () => {
    render(
      <Providers>
        <div>
          <span>Nested Content</span>
          <p>More nested content</p>
        </div>
      </Providers>
    )

    expect(screen.getByText('Nested Content')).toBeInTheDocument()
    expect(screen.getByText('More nested content')).toBeInTheDocument()
  })

  it('handles React fragments', () => {
    render(
      <Providers>
        <>
          <div>Fragment Child 1</div>
          <div>Fragment Child 2</div>
        </>
      </Providers>
    )

    expect(screen.getByText('Fragment Child 1')).toBeInTheDocument()
    expect(screen.getByText('Fragment Child 2')).toBeInTheDocument()
  })

  it('handles conditional children', () => {
    const { rerender } = render(
      <Providers>
        {true && <div>Conditional Child</div>}
      </Providers>
    )

    expect(screen.getByText('Conditional Child')).toBeInTheDocument()

    rerender(
      <Providers>
        {false && <div>Conditional Child</div>}
      </Providers>
    )

    expect(screen.queryByText('Conditional Child')).not.toBeInTheDocument()
  })

  it('passes props correctly to children', () => {
    function TestChild({ testProp }: { testProp: string }) {
      return <div data-testid="child-with-prop">{testProp}</div>
    }

    render(
      <Providers>
        <TestChild testProp="test value" />
      </Providers>
    )

    expect(screen.getByTestId('child-with-prop')).toHaveTextContent('test value')
  })

  it('maintains proper component hierarchy', () => {
    render(
      <Providers>
        <div>
          <header>Header</header>
          <main>
            <section>Main Content</section>
          </main>
          <footer>Footer</footer>
        </div>
      </Providers>
    )

    const authProvider = screen.getByTestId('auth-provider')
    const header = screen.getByText('Header')
    const main = screen.getByText('Main Content')
    const footer = screen.getByText('Footer')

    expect(authProvider).toContainElement(header)
    expect(authProvider).toContainElement(main)
    expect(authProvider).toContainElement(footer)
  })

  it('handles complex nested structures', () => {
    render(
      <Providers>
        <div className="container">
          <nav>
            <ul>
              <li>Item 1</li>
              <li>Item 2</li>
            </ul>
          </nav>
          <main>
            <article>
              <h1>Article Title</h1>
              <p>Article content</p>
            </article>
          </main>
        </div>
      </Providers>
    )

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
    expect(screen.getByText('Article Title')).toBeInTheDocument()
    expect(screen.getByText('Article content')).toBeInTheDocument()
  })
})
