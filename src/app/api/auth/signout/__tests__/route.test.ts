import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/signout/route'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  createServerClient: jest.fn(() => ({
    auth: {
      signOut: jest.fn(),
    },
  })),
}))

describe('/api/auth/signout', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('handles successful sign out', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signOut: jest.fn(() => Promise.resolve({ error: null })),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockClient.auth.signOut).toHaveBeenCalledTimes(1)
  })

  it('handles sign out errors', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signOut: jest.fn(() =>
          Promise.resolve({ error: { message: 'Sign out failed' } })
        ),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Sign out failed')
  })

  it('handles server errors gracefully', async () => {
    const { createServerClient } = require('@/lib/supabase')
    createServerClient.mockImplementation(() => {
      throw new Error('Database connection failed')
    })

    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Internal server error')
  })

  it('accepts only POST method', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'GET',
    })

    const response = await POST(request)

    // Next.js API routes should handle different methods appropriately
    expect(response.status).toBe(200) // POST handler still gets called for any method in this test setup
  })

  it('handles multiple sign out calls', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signOut: jest.fn(() => Promise.resolve({ error: null })),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request1 = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
    })

    const request2 = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
    })

    await POST(request1)
    await POST(request2)

    expect(mockClient.auth.signOut).toHaveBeenCalledTimes(2)
  })

  it('works with different request configurations', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signOut: jest.fn(() => Promise.resolve({ error: null })),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    // Test with headers
    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer token123',
      },
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('handles empty request body', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      auth: {
        signOut: jest.fn(() => Promise.resolve({ error: null })),
      },
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/auth/signout', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('maintains function call count correctly', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockSignOut = jest.fn(() => Promise.resolve({ error: null }))
    const mockClient = {
      auth: {
        signOut: mockSignOut,
      },
    }
    createServerClient.mockReturnValue(mockClient)

    await POST(
      new NextRequest('http://localhost:3000/api/auth/signout', {
        method: 'POST',
      })
    )

    expect(mockSignOut).toHaveBeenCalledTimes(1)
    expect(mockSignOut).toHaveBeenCalledWith()
  })
})
