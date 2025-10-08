import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/signup/route'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  createServerClient: jest.fn(() => ({
    auth: {
      signUp: jest.fn(),
    },
    from: jest.fn(() => ({
      insert: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null })),
      })),
    })),
  })),
}))

describe('/api/auth/signup', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns 400 when email is missing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ password: 'password123' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Email and password are required')
  })

  it('returns 400 when password is missing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Email and password are required')
  })

  it('returns 400 when both email and password are missing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Email and password are required')
  })

  it('handles successful user registration', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockSession = { access_token: 'token123' }

    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signUp: jest.fn(() =>
          Promise.resolve({
            data: { user: mockUser, session: mockSession },
            error: null,
          })
        ),
      },
      from: jest.fn(() => ({
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.user).toEqual(mockUser)
    expect(data.session).toEqual(mockSession)
    expect(mockClient.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
      options: { data: {} },
    })
  })

  it('handles signup with metadata', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockSession = { access_token: 'token123' }

    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signUp: jest.fn(() =>
          Promise.resolve({
            data: { user: mockUser, session: mockSession },
            error: null,
          })
        ),
      },
      from: jest.fn(() => ({
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const metadata = { full_name: 'John Doe', handle: 'johndoe' }
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
        metadata,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(mockClient.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
      options: { data: metadata },
    })
  })

  it('creates user profile on successful signup', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockSession = { access_token: 'token123' }

    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signUp: jest.fn(() =>
          Promise.resolve({
            data: { user: mockUser, session: mockSession },
            error: null,
          })
        ),
      },
      from: jest.fn(() => ({
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
        metadata: { full_name: 'John Doe', handle: 'johndoe' },
      }),
    })

    await POST(request)

    expect(mockClient.from).toHaveBeenCalledWith('users')
    expect(mockClient.from().insert).toHaveBeenCalledWith({
      id: '123',
      email: 'test@example.com',
      full_name: 'John Doe',
      handle: 'johndoe',
      reputation_score: 100,
      roles: ['user'],
    })
  })

  it('handles profile creation errors gracefully', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockSession = { access_token: 'token123' }

    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signUp: jest.fn(() =>
          Promise.resolve({
            data: { user: mockUser, session: mockSession },
            error: null,
          })
        ),
      },
      from: jest.fn(() => ({
        insert: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: { message: 'Profile creation failed' } })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)

    expect(response.status).toBe(200)
    // Should still return success even if profile creation fails
  })

  it('handles authentication errors', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signUp: jest.fn(() =>
          Promise.resolve({
            data: { user: null, session: null },
            error: { message: 'User already exists' },
          })
        ),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'existing@example.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('User already exists')
  })

  it('handles server errors gracefully', async () => {
    const { createServerClient } = require('@/lib/supabase')
    createServerClient.mockImplementation(() => {
      throw new Error('Database connection failed')
    })

    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Internal server error')
  })

  it('validates request body JSON parsing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: 'invalid json',
    })

    await expect(POST(request)).rejects.toThrow()
  })
})
