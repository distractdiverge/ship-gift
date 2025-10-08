import { NextRequest } from 'next/server'
import { GET } from '@/app/api/items/route'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  createServerClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: { id: 'cat123' }, error: null })),
          order: jest.fn(() => ({
            range: jest.fn(() => Promise.resolve({
              data: [
                {
                  id: 'item1',
                  title: 'Test Item 1',
                  description: 'Description 1',
                  photos: ['photo1.jpg'],
                  condition: 'good',
                  status: 'available',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                  owner: { id: 'user1', handle: 'user1', reputation_score: 100, avatar_url: null },
                  category: { id: 'cat1', name: 'Electronics', slug: 'electronics' }
                }
              ],
              error: null
            })),
          })),
        })),
        or: jest.fn(() => ({
          order: jest.fn(() => ({
            range: jest.fn(() => Promise.resolve({ data: [], error: null })),
          })),
        })),
      })),
    })),
  })),
}))

describe('/api/items', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns items with default parameters', async () => {
    const request = new NextRequest('http://localhost:3000/api/items')

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.items).toHaveLength(1)
    expect(data.items[0]).toHaveProperty('id', 'item1')
    expect(data.items[0]).toHaveProperty('title', 'Test Item 1')
    expect(data.items[0]).toHaveProperty('owner')
    expect(data.items[0]).toHaveProperty('category')
  })

  it('handles category filtering', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: { id: 'cat123' }, error: null })),
            order: jest.fn(() => ({
              range: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
          })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/items?category=electronics')

    await GET(request)

    expect(mockClient.from).toHaveBeenCalledWith('categories')
    expect(mockClient.from().select).toHaveBeenCalledWith('id')
    expect(mockClient.from().eq).toHaveBeenCalledWith('slug', 'electronics')
  })

  it('handles search filtering', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = createServerClient()
    const request = new NextRequest('http://localhost:3000/api/items?search=test')

    await GET(request)

    expect(mockClient.from().or).toHaveBeenCalledWith('title.ilike.%test%,description.ilike.%test%')
  })

  it('handles pagination parameters', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = createServerClient()
    const request = new NextRequest('http://localhost:3000/api/items?limit=10&offset=20')

    await GET(request)

    expect(mockClient.from().order().range).toHaveBeenCalledWith(20, 29) // offset to offset + limit - 1
  })

  it('handles combined search and category filters', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: { id: 'cat123' }, error: null })),
            order: jest.fn(() => ({
              range: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
          })),
          or: jest.fn(() => ({
            order: jest.fn(() => ({
              range: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
          })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/items?category=books&search=fiction')

    await GET(request)

    // Should check for category first
    expect(mockClient.from).toHaveBeenCalledWith('categories')

    // Then apply search filter to the results
    expect(mockClient.from).toHaveBeenCalledWith('items')
  })

  it('handles invalid category gracefully', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Category not found' } })),
            order: jest.fn(() => ({
              range: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
          })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/items?category=nonexistent')

    await GET(request)

    // Should still return empty results when category doesn't exist
    expect(mockClient.from().order().range).toHaveBeenCalled()
  })

  it('handles database errors gracefully', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = {
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            order: jest.fn(() => ({
              range: jest.fn(() => Promise.resolve({
                data: null,
                error: { message: 'Database error' }
              })),
            })),
          })),
        })),
      })),
    }
    createServerClient.mockReturnValue(mockClient)

    const request = new NextRequest('http://localhost:3000/api/items')

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Database error')
  })

  it('handles server errors gracefully', async () => {
    const { createServerClient } = require('@/lib/supabase')
    createServerClient.mockImplementation(() => {
      throw new Error('Server connection failed')
    })

    const request = new NextRequest('http://localhost:3000/api/items')

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Internal server error')
  })

  it('validates search query parameters', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = createServerClient()

    const testCases = [
      { search: 'laptop' },
      { search: 'phone case' },
      { search: '' },
      { search: '   ' }, // whitespace only
      { search: 'a'.repeat(100) }, // very long search term
    ]

    for (const testCase of testCases) {
      const params = new URLSearchParams()
      if (testCase.search !== undefined) {
        params.append('search', testCase.search)
      }

      const request = new NextRequest(`http://localhost:3000/api/items?${params}`)
      await GET(request)
    }

    // Should handle all search variations without errors
    expect(mockClient.from).toHaveBeenCalledTimes(5)
  })

  it('validates category query parameters', async () => {
    const { createServerClient } = require('@/lib/supabase')
    const mockClient = createServerClient()

    const testCases = [
      { category: 'electronics' },
      { category: 'clothing' },
      { category: 'books' },
      { category: 'invalid-category' },
      { category: '' },
    ]

    for (const testCase of testCases) {
      const params = new URLSearchParams()
      if (testCase.category !== undefined) {
        params.append('category', testCase.category)
      }

      const request = new NextRequest(`http://localhost:3000/api/items?${params}`)
      await GET(request)
    }

    // Should handle all category variations
    expect(mockClient.from).toHaveBeenCalledTimes(5)
  })
})
