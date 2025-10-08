import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '@/components/layout/Header'

// Mock the useAuth hook
jest.mock('@/components/providers/AuthProvider', () => ({
  useAuth: () => ({
    user: null,
    profile: null,
    signOut: jest.fn(),
  }),
}))

describe('Header', () => {
  it('renders logo and brand name', () => {
    render(<Header />)

    expect(screen.getByText('ShipGift')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /shipgift/i })).toHaveAttribute('href', '/')
  })

  it('renders navigation links', () => {
    render(<Header />)

    expect(screen.getByRole('link', { name: /browse/i })).toHaveAttribute('href', '/browse')
    expect(screen.getByRole('link', { name: /list item/i })).toBeInTheDocument()
  })

  it('renders search bar', () => {
    render(<Header />)

    const searchInput = screen.getByPlaceholderText('Search for items...')
    expect(searchInput).toBeInTheDocument()
    expect(searchInput).toHaveAttribute('type', 'text')
  })

  it('shows sign in and sign up buttons when not authenticated', () => {
    render(<Header />)

    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/auth/signin')
    expect(screen.getByRole('link', { name: /sign up/i })).toHaveAttribute('href', '/auth/signup')
  })

  it('shows user menu when authenticated', async () => {
    // Mock authenticated user
    jest.doMock('@/components/providers/AuthProvider', () => ({
      useAuth: () => ({
        user: { email: 'test@example.com' },
        profile: { handle: 'testuser', reputation_score: 100 },
        signOut: jest.fn(),
      }),
    }))

    render(<Header />)

    await waitFor(() => {
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })

    expect(screen.getByText('test@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument()
  })

  it('renders favorites link when authenticated', async () => {
    // Mock authenticated user
    jest.doMock('@/components/providers/AuthProvider', () => ({
      useAuth: () => ({
        user: { email: 'test@example.com' },
        profile: { handle: 'testuser', reputation_score: 100 },
        signOut: jest.fn(),
      }),
    }))

    render(<Header />)

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /favorites/i })).toBeInTheDocument()
    })
  })

  it('handles search form submission', async () => {
    const user = userEvent.setup()

    render(<Header />)

    const searchInput = screen.getByPlaceholderText('Search for items...')

    await user.type(searchInput, 'test search')
    await user.keyboard('{Enter}')

    // The search should trigger (we'd typically mock the search handler here)
    expect(searchInput).toHaveValue('test search')
  })

  it('renders responsive navigation', () => {
    render(<Header />)

    const nav = screen.getByRole('navigation')
    expect(nav).toBeInTheDocument()

    // Check that all navigation elements are present
    expect(screen.getByRole('link', { name: /browse/i })).toBeInTheDocument()
  })

  it('has proper semantic HTML structure', () => {
    render(<Header />)

    const header = screen.getByRole('banner')
    expect(header).toBeInTheDocument()

    const nav = screen.getByRole('navigation')
    expect(nav).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /shipgift/i })).toHaveAttribute('href', '/')
  })
})
