import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/ui/Input'

describe('Input', () => {
  it('renders with default props', () => {
    render(<Input />)

    const input = screen.getByRole('textbox')
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveClass(
      'flex',
      'h-10',
      'w-full',
      'rounded-md',
      'border',
      'border-input',
      'bg-background',
      'px-3',
      'py-2',
      'text-sm',
      'ring-offset-background'
    )
  })

  it('renders with different input types', () => {
    const { rerender } = render(<Input type="text" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')

    rerender(<Input type="email" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')

    rerender(<Input type="password" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'password')

    rerender(<Input type="number" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'number')
  })

  it('handles value prop', () => {
    render(<Input value="test value" />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('test value')
  })

  it('handles placeholder prop', () => {
    render(<Input placeholder="Enter text here" />)

    const input = screen.getByPlaceholderText('Enter text here')
    expect(input).toBeInTheDocument()
  })

  it('handles user input', async () => {
    const user = userEvent.setup()
    render(<Input />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'Hello World')

    expect(input).toHaveValue('Hello World')
  })

  it('handles onChange event', async () => {
    const handleChange = jest.fn()
    const user = userEvent.setup()

    render(<Input onChange={handleChange} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'test')

    expect(handleChange).toHaveBeenCalledTimes(4) // Called for each character
    expect(handleChange).toHaveBeenCalledWith(expect.any(Object))
  })

  it('handles disabled state', () => {
    render(<Input disabled />)

    const input = screen.getByRole('textbox')
    expect(input).toBeDisabled()
    expect(input).toHaveClass('disabled:cursor-not-allowed', 'disabled:opacity-50')
  })

  it('handles required attribute', () => {
    render(<Input required />)

    const input = screen.getByRole('textbox')
    expect(input).toBeRequired()
  })

  it('applies custom className', () => {
    render(<Input className="custom-input" />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('custom-input')
  })

  it('passes through other props', () => {
    render(<Input data-testid="test-input" id="input-1" name="username" />)

    const input = screen.getByTestId('test-input')
    expect(input).toHaveAttribute('id', 'input-1')
    expect(input).toHaveAttribute('name', 'username')
  })

  it('handles focus and blur events', async () => {
    const handleFocus = jest.fn()
    const handleBlur = jest.fn()
    const user = userEvent.setup()

    render(<Input onFocus={handleFocus} onBlur={handleBlur} />)

    const input = screen.getByRole('textbox')

    await user.click(input)
    expect(handleFocus).toHaveBeenCalledTimes(1)

    await user.tab()
    expect(handleBlur).toHaveBeenCalledTimes(1)
  })

  it('handles keyboard events', async () => {
    const handleKeyDown = jest.fn()
    const user = userEvent.setup()

    render(<Input onKeyDown={handleKeyDown} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'a')

    expect(handleKeyDown).toHaveBeenCalledWith(expect.any(Object))
  })

  it('has proper accessibility attributes', () => {
    render(<Input aria-label="Test input" />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-label', 'Test input')
  })

  it('maintains focus styles when focused', async () => {
    const user = userEvent.setup()

    render(<Input />)

    const input = screen.getByRole('textbox')
    await user.click(input)

    expect(input).toHaveClass('focus-visible:ring-2', 'focus-visible:ring-ring')
  })
})
