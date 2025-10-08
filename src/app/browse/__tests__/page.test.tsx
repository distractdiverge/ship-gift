import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BrowsePage from '@/app/browse/page'

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('category=electronics'),
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}))

// Mock the UI components
jest.mock('@/components/ui/Button', () => ({
  Button: ({ children, ...props }: any) => (
    <button {...props}>{children}</button>
  ),
}))

jest.mock('@/components/ui/Card', () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="item-card" {...props}>{children}</div>
  ),
  CardContent: ({ children, ...props }: any) => (
    <div {...props}>{children}</div>
  ),
}))

jest.mock('@/components/ui/Badge', () => ({
  Badge: ({ children, ...props }: any) => (
    <span data-testid="condition-badge" {...props}>{children}</span>
  ),
}))

jest.mock('@/components/ui/Input', () => ({
  Input: ({ ...props }: any) => (
    <input {...props} />
  ),
}))

// Mock icons
jest.mock('lucide-react', () => ({
  Search: () => <div data-testid="search-icon">Search</div>,
  Filter: () => <div data-testid="filter-icon">Filter</div>,
  MapPin: () => <div data-testid="mappin-icon">MapPin</div>,
  User: () => <div data-testid="user-icon">User</div>,
  Star: () => <div data-testid="star-icon">Star</div>,
  Package: () => <div data-testid="package-icon">Package</div>,
  Heart: () => <div data-testid="heart-icon">Heart</div>,
}))

// Mock fetch globally
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      items: [
        {
          id: 'item1',
          title: 'Test Item 1',
          description: 'This is a test item',
          photos: ['https://example.com/photo.jpg'],
          condition: 'good',
          status: 'available',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          owner: {
            id: 'user1',
            handle: 'testuser',
            reputation_score: 100,
            avatar_url: null
          },
          category: {
            id: 'cat1',
            name: 'Electronics',
            slug: 'electronics'
          }
        }
      ]
    }),
  })
) as jest.MockedFunction<typeof fetch>

describe('BrowsePage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders loading state initially', () => {
    render(<BrowsePage />)

    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('renders page header and description', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByText('Browse Items')).toBeInTheDocument()
    })

    expect(screen.getByText('Find free items in your community. You only pay for shipping.')).toBeInTheDocument()
  })

  it('renders search form', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search items...')).toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument()
    expect(screen.getByTestId('search-icon')).toBeInTheDocument()
  })

  it('renders items from API', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByTestId('item-card')).toBeInTheDocument()
    })

    expect(screen.getByText('Test Item 1')).toBeInTheDocument()
    expect(screen.getByText('This is a test item')).toBeInTheDocument()
    expect(screen.getByText('testuser')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByTestId('condition-badge')).toHaveTextContent('Good')
  })

  it('handles search form submission', async () => {
    const user = userEvent.setup()
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search items...')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText('Search items...')
    const searchButton = screen.getByRole('button', { name: /search/i })

    await user.type(searchInput, 'laptop')
    await user.click(searchButton)

    expect(fetch).toHaveBeenCalledWith('/api/items?search=laptop')
  })

  it('handles empty search results', async () => {
    // Mock empty results
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ items: [] }),
      })
    ) as jest.MockedFunction<typeof fetch>

    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByText('No items found')).toBeInTheDocument()
    })

    expect(screen.getByText('Be the first to list an item in your community!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /list an item/i })).toHaveAttribute('href', '/list')
  })

  it('renders user reputation correctly', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })

    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByTestId('user-icon')).toBeInTheDocument()
    expect(screen.getByTestId('star-icon')).toBeInTheDocument()
  })

  it('renders item images when available', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByTestId('item-card')).toBeInTheDocument()
    })

    const image = screen.getByAltText('Test Item 1')
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', 'https://example.com/photo.jpg')
  })

  it('renders placeholder when no images', async () => {
    // Mock item without photos
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          items: [{
            ...{
              id: 'item2',
              title: 'Item Without Photo',
              description: 'No photo available',
              photos: [],
              condition: 'fair',
              status: 'available',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              owner: {
                id: 'user2',
                handle: 'user2',
                reputation_score: 85,
                avatar_url: null
              },
              category: {
                id: 'cat2',
                name: 'Books',
                slug: 'books'
              }
            }
          }]
        }),
      })
    ) as jest.MockedFunction<typeof fetch>

    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByTestId('item-card')).toBeInTheDocument()
    })

    expect(screen.getByTestId('package-icon')).toBeInTheDocument()
    expect(screen.getByText('Item Without Photo')).toBeInTheDocument()
  })

  it('handles API errors gracefully', async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('API Error'))
    ) as jest.MockedFunction<typeof fetch>

    // Mock console.error to avoid noise in tests
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    render(<BrowsePage />)

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching items:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })

  it('renders claim buttons for each item', async () => {
    render(<BrowsePage />)

    await waitFor(() => {
      expect(screen.getByTestId('item-card')).toBeInTheDocument()
    })

    const claimButtons = screen.getAllByRole('button', { name: /claim item/i })
    expect(claimButtons).toHaveLength(1)
    expect(claimButtons[0]).toHaveAttribute('href', '/items/item1')
  })
})
