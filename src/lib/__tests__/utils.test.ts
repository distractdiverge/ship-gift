import { cn } from '@/lib/utils'

describe('Utility Functions', () => {
  describe('cn', () => {
    it('merges class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2')
      expect(cn('class1', 'class2', 'class3')).toBe('class1 class2 class3')
    })

    it('handles conditional classes', () => {
      expect(cn('class1', true && 'class2', false && 'class3')).toBe('class1 class2')
      expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3')
    })

    it('handles undefined and null values', () => {
      expect(cn('class1', undefined, 'class2', null)).toBe('class1 class2')
      expect(cn('class1', null, undefined, 'class2')).toBe('class1 class2')
    })

    it('handles empty strings', () => {
      expect(cn('class1', '', 'class2')).toBe('class1 class2')
      expect(cn('', 'class1', '', 'class2')).toBe('class1 class2')
    })

    it('handles arrays of class names', () => {
      expect(cn(['class1', 'class2'])).toBe('class1 class2')
      expect(cn('class1', ['class2', 'class3'])).toBe('class1 class2 class3')
    })

    it('handles nested arrays', () => {
      expect(cn(['class1', ['class2', 'class3']])).toBe('class1 class2 class3')
      expect(cn('class1', ['class2', ['class3', 'class4']])).toBe('class1 class2 class3 class4')
    })

    it('handles objects with conditional classes', () => {
      expect(cn('class1', { class2: true, class3: false })).toBe('class1 class2')
      expect(cn('class1', { class2: false, class3: true })).toBe('class1 class3')
    })

    it('handles mixed types', () => {
      expect(cn(
        'class1',
        { class2: true, class3: false },
        ['class4', 'class5'],
        null,
        undefined,
        ''
      )).toBe('class1 class2 class4 class5')
    })

    it('returns empty string for no arguments', () => {
      expect(cn()).toBe('')
    })

    it('handles falsy values correctly', () => {
      expect(cn('class1', false, 'class2', 0, 'class3', '', null)).toBe('class1 class2 class3')
    })

    it('maintains Tailwind CSS class priority', () => {
      // This tests that later classes override earlier ones (Tailwind behavior)
      expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-red-500 bg-blue-500')
      // Note: The actual override behavior depends on CSS specificity, not the cn function
    })

    it('handles special characters and spaces', () => {
      expect(cn('class-1', 'class_2', 'class 3')).toBe('class-1 class_2 class 3')
    })

    it('handles numeric class names', () => {
      expect(cn('class1', 123, 'class2')).toBe('class1 123 class2')
    })

    it('handles very long class lists', () => {
      const longClassList = Array.from({ length: 100 }, (_, i) => `class${i}`)
      const result = cn(...longClassList)
      expect(result).toBe(longClassList.join(' '))
      expect(result.split(' ')).toHaveLength(100)
    })

    it('handles empty arrays', () => {
      expect(cn('class1', [])).toBe('class1')
      expect(cn([])).toBe('')
    })

    it('handles nested empty arrays', () => {
      expect(cn('class1', [[]])).toBe('class1')
      expect(cn([[], []])).toBe('')
    })
  })
})
