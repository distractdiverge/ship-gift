import { render, RenderOptions } from '@testing-library/react'
import { AuthProvider } from '@/components/providers/AuthProvider'
import type { ReactElement } from 'react'

// Custom render function that includes all providers
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => {
  const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    return <AuthProvider>{children}</AuthProvider>
  }

  return render(ui, { wrapper: AllTheProviders, ...options })
}

// Mock user data for testing
export const mockUser = {
  id: 'user123',
  email: 'test@example.com',
  user_metadata: {
    full_name: 'Test User',
  },
}

export const mockProfile = {
  id: 'user123',
  email: 'test@example.com',
  handle: 'testuser',
  reputation_score: 100,
  roles: ['user'],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

// Mock item data for testing
export const mockItem = {
  id: 'item123',
  owner_id: 'user123',
  title: 'Test Item',
  description: 'This is a test item',
  photos: ['https://example.com/photo.jpg'],
  condition: 'good' as const,
  status: 'available' as const,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export const mockItemWithOwner = {
  ...mockItem,
  owner: {
    id: 'user123',
    handle: 'testuser',
    reputation_score: 100,
    avatar_url: null,
  },
  category: {
    id: 'cat123',
    name: 'Electronics',
    slug: 'electronics',
  },
}

// Helper function to create mock fetch responses
export const createMockResponse = (data: any, status = 200) => {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  })
}

// Helper function to mock window.matchMedia (needed for some components)
export const mockMatchMedia = () => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(), // deprecated
      removeListener: jest.fn(), // deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  })
}

// Setup global test environment
beforeAll(() => {
  mockMatchMedia()
})

// Export everything including the custom render
export * from '@testing-library/react'
export { customRender as render }
