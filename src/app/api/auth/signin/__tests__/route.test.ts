import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/signin/route'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  createServerClient: jest.fn(() => ({
    auth: {
      signInWithPassword: jest.fn(),
    },
  })),
}))

describe('/api/auth/signin', () => {
  it('returns 400 when email or password is missing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Email and password are required')
  })

  it('returns 401 when authentication fails', async () => {
    // Mock the createServerClient to return a client that throws an error
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signInWithPassword: jest.fn(() =>
          Promise.resolve({
            data: { user: null, session: null },
            error: { message: 'Invalid credentials' },
          })
        ),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'wrongpassword',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Invalid credentials')
  })

  it('returns user and session data on successful authentication', async () => {
    const mockUser = { id: '123', email: 'test@example.com' }
    const mockSession = { access_token: 'token123' }

    // Mock the createServerClient to return a client that succeeds
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signInWithPassword: jest.fn(() =>
          Promise.resolve({
            data: { user: mockUser, session: mockSession },
            error: null,
          })
        ),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'correctpassword',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.user).toEqual(mockUser)
    expect(data.session).toEqual(mockSession)
  })

  it('handles server errors gracefully', async () => {
    // Mock the createServerClient to throw an error
    const { createServerClient } = require('@/lib/supabase')
    createServerClient.mockImplementation(() => {
      throw new Error('Database connection failed')
    })

    const request = new NextRequest('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Internal server error')
  })

  it('validates request body JSON parsing', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      body: 'invalid json',
    })

    // This should throw an error during JSON parsing
    await expect(POST(request)).rejects.toThrow()
  })
})
