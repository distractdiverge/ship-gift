import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from '@/components/providers/AuthProvider'

// Mock Supabase client
jest.mock('@/lib/supabase', () => ({
  createClient: jest.fn(() => ({
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      })),
      signInWithPassword: jest.fn(() => Promise.resolve({ error: null })),
      signUp: jest.fn(() => Promise.resolve({ error: null })),
      signOut: jest.fn(() => Promise.resolve({ error: null })),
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
  })),
}))

// Test component to interact with AuthProvider
function TestAuthComponent() {
  const { user, profile, loading, signUp, signIn, signOut, updateProfile } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <div data-testid="user-status">
        {user ? 'Authenticated' : 'Not authenticated'}
      </div>
      <div data-testid="profile-info">
        {profile ? `Profile: ${profile.handle}` : 'No profile'}
      </div>
      <button onClick={() => signUp('test@example.com', 'password', { handle: 'testuser' })}>
        Sign Up
      </button>
      <button onClick={() => signIn('test@example.com', 'password')}>
        Sign In
      </button>
      <button onClick={() => signOut()}>
        Sign Out
      </button>
      <button onClick={() => updateProfile({ reputation_score: 150 })}>
        Update Profile
      </button>
    </div>
  )
}

describe('AuthProvider Integration', () => {
  it('handles complete authentication flow', async () => {
    const user = userEvent.setup()

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    // Initial loading state
    expect(screen.getByText('Loading...')).toBeInTheDocument()

    // After loading completes
    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    expect(screen.getByTestId('profile-info')).toHaveTextContent('No profile')
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /update profile/i })).toBeInTheDocument()
  })

  it('handles sign up functionality', async () => {
    const user = userEvent.setup()
    const { createClient } = require('@/lib/supabase')
    const mockClient = createClient()

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const signUpButton = screen.getByRole('button', { name: /sign up/i })
    await user.click(signUpButton)

    expect(mockClient.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password',
      options: { data: { handle: 'testuser' } }
    })
  })

  it('handles sign in functionality', async () => {
    const user = userEvent.setup()
    const { createClient } = require('@/lib/supabase')
    const mockClient = createClient()

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const signInButton = screen.getByRole('button', { name: /sign in/i })
    await user.click(signInButton)

    expect(mockClient.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password'
    })
  })

  it('handles sign out functionality', async () => {
    const user = userEvent.setup()
    const { createClient } = require('@/lib/supabase')
    const mockClient = createClient()

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const signOutButton = screen.getByRole('button', { name: /sign out/i })
    await user.click(signOutButton)

    expect(mockClient.auth.signOut).toHaveBeenCalled()
  })

  it('handles profile updates', async () => {
    const user = userEvent.setup()
    const { createClient } = require('@/lib/supabase')
    const mockClient = createClient()

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Not authenticated')
    })

    const updateButton = screen.getByRole('button', { name: /update profile/i })
    await user.click(updateButton)

    expect(mockClient.from).toHaveBeenCalledWith('users')
    expect(mockClient.from().update).toHaveBeenCalledWith({ reputation_score: 150 })
  })

  it('handles authentication state changes', async () => {
    // Mock authenticated user
    const { createClient } = require('@/lib/supabase')
    const mockClient = {
      ...createClient(),
      auth: {
        ...createClient().auth,
        getSession: jest.fn(() =>
          Promise.resolve({
            data: {
              session: {
                user: { id: '123', email: 'test@example.com' }
              }
            }
          })
        ),
      },
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() =>
              Promise.resolve({
                data: {
                  id: '123',
                  email: 'test@example.com',
                  handle: 'testuser',
                  reputation_score: 100,
                  roles: ['user']
                },
                error: null
              })
            ),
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

    // Mock the createClient to return our authenticated client
    const originalCreateClient = createClient
    jest.doMock('@/lib/supabase', () => ({
      createClient: jest.fn(() => mockClient),
    }))

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('Authenticated')
    })

    expect(screen.getByTestId('profile-info')).toHaveTextContent('Profile: testuser')
  })

  it('handles profile fetch errors gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    const { createClient } = require('@/lib/supabase')
    const mockClient = {
      ...createClient(),
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.reject(new Error('Profile fetch failed'))),
          })),
        })),
      })),
    }

    // Override the mock
    jest.doMock('@/lib/supabase', () => ({
      createClient: jest.fn(() => mockClient),
    }))

    render(
      <AuthProvider>
        <TestAuthComponent />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching profile:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })
})
