import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from '@/components/providers/AuthProvider'

// Mock component to test AuthProvider
function TestComponent() {
  const { user, profile, loading, signIn, signOut } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <div data-testid="user-status">
        {user ? 'Authenticated' : 'Not authenticated'}
      </div>
      <div data-testid="profile-status">
        {profile ? `Profile: ${profile.handle}` : 'No profile'}
      </div>
      <button onClick={() => signIn('test@example.com', 'password')}>
        Sign In
      </button>
      <button onClick={() => signOut()}>
        Sign Out
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  it('renders with initial loading state', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('shows not authenticated state after loading', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    expect(screen.getByTestId('profile-status')).toHaveTextContent('No profile')
  })

  it('handles sign in flow', async () => {
    const mockSignIn = jest.fn()
    const user = userEvent.setup()

    // Mock the createClient function to return a client with mocked auth
    const mockSupabase = {
      auth: {
        getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
        onAuthStateChange: jest.fn(() => ({
          data: { subscription: { unsubscribe: jest.fn() } }
        })),
        signInWithPassword: mockSignIn,
        signUp: jest.fn(),
        signOut: jest.fn(),
      },
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    }

    // Mock the supabase module
    jest.doMock('@/lib/supabase', () => ({
      createClient: jest.fn(() => mockSupabase),
    }))

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const signInButton = screen.getByRole('button', { name: /sign in/i })
    await user.click(signInButton)

    expect(mockSignIn).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password',
    })
  })

  it('handles sign out flow', async () => {
    const mockSignOut = jest.fn()
    const user = userEvent.setup()

    // Mock the createClient function to return a client with mocked auth
    const mockSupabase = {
      auth: {
        getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
        onAuthStateChange: jest.fn(() => ({
          data: { subscription: { unsubscribe: jest.fn() } }
        })),
        signInWithPassword: jest.fn(),
        signUp: jest.fn(),
        signOut: mockSignOut,
      },
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    }

    // Mock the supabase module
    jest.doMock('@/lib/supabase', () => ({
      createClient: jest.fn(() => mockSupabase),
    }))

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const signOutButton = screen.getByRole('button', { name: /sign out/i })
    await user.click(signOutButton)

    expect(mockSignOut).toHaveBeenCalled()
  })

  it('provides auth context to child components', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    // Verify that the context methods are available
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
  })
})
