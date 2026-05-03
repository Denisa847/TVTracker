import { describe, test, expect } from '@jest/globals'
import {
  isPositiveInteger,
  validateId,
  validatePagination,
  validateCreateItem,
  validateUpdateItem,
} from '../validators/watchItemsValidator.js'

describe('watchItemsValidator', () => {
const mockItems = [
  {
    id: 1,
    title: 'Dexter',
    type: { name: 'Series' },
    status: { name: 'Watched' },
  },
  {
    id: 2,
    title: 'Inception',
    type: { name: 'Movie' },
    status: { name: 'Not Watched' },
  },
]

  describe('isPositiveInteger', () => {
    test('returns true for positive integers', () => {
      expect(isPositiveInteger(1)).toBe(true)
      expect(isPositiveInteger('5')).toBe(true)
    })

    test('returns false for invalid values', () => {
      expect(isPositiveInteger(0)).toBe(false)
      expect(isPositiveInteger(-1)).toBe(false)
      expect(isPositiveInteger('abc')).toBe(false)
      expect(isPositiveInteger(2.5)).toBe(false)
    })
  })

  describe('validateId', () => {
    test('returns null for valid id', () => {
      expect(validateId('1')).toBeNull()
      expect(validateId(2)).toBeNull()
    })

    test('returns error for invalid id values', () => {
      expect(validateId('abc')).toBe('Invalid item id')
      expect(validateId('0')).toBe('Invalid item id')
      expect(validateId(-1)).toBe('Invalid item id')
      expect(validateId('1.5')).toBe('Invalid item id')
    })
  })

  describe('validatePagination', () => {
    test('returns null for valid pagination', () => {
      expect(validatePagination('1', '4')).toBeNull()
      expect(validatePagination(2, 10)).toBeNull()
    })

    test('returns null when page and limit are undefined', () => {
      expect(validatePagination(undefined, undefined)).toBeNull()
    })

    test('returns error for invalid page', () => {
      expect(validatePagination('0', '4')).toBe('page must be a positive integer')
      expect(validatePagination('-1', '4')).toBe('page must be a positive integer')
      expect(validatePagination('abc', '4')).toBe('page must be a positive integer')
    })

    test('returns error for invalid limit', () => {
      expect(validatePagination('1', '-1')).toBe('limit must be a positive integer')
      expect(validatePagination('1', '0')).toBe('limit must be a positive integer')
      expect(validatePagination('1', 'abc')).toBe('limit must be a positive integer')
    })
  })

  describe('validateCreateItem', () => {
    test('returns error when required fields are missing', () => {
      expect(validateCreateItem({}, mockItems)).toBe('title, type and status are required')
      expect(
        validateCreateItem({ title: '   ', type: 'Movie', status: 'Watched' }, mockItems)
      ).toBe('title, type and status are required')
    })

    test('returns error for invalid type', () => {
      expect(
        validateCreateItem(
          { title: 'Breaking Bad', type: 'Documentary', status: 'Watched' },
          mockItems
        )
      ).toBe('type must be Movie or Series')
    })

    test('returns error for invalid status', () => {
      expect(
        validateCreateItem(
          { title: 'Breaking Bad', type: 'Series', status: 'Done' },
          mockItems
        )
      ).toBe('status must be Watched, Watching, or Not Watched')
    })

    test('returns error for invalid rating', () => {
      expect(
        validateCreateItem(
          { title: 'Breaking Bad', type: 'Series', status: 'Watched', rating: '⭐⭐⭐⭐⭐⭐' },
          mockItems
        )
      ).toBe('rating must be 1 to 5 stars or Not Rated')
    })

    test('returns error for invalid seasons for series', () => {
      expect(
        validateCreateItem(
          {
            title: 'Breaking Bad',
            type: 'Series',
            status: 'Watched',
            seasons: 0,
          },
          mockItems
        )
      ).toBe('seasons must be a positive integer')

      expect(
        validateCreateItem(
          {
            title: 'Breaking Bad',
            type: 'Series',
            status: 'Watched',
            seasons: 'abc',
          },
          mockItems
        )
      ).toBe('seasons must be a positive integer')
    })

    test('returns error for invalid duration for movie', () => {
      expect(
        validateCreateItem(
          {
            title: 'Interstellar',
            type: 'Movie',
            status: 'Watched',
            duration: 0,
          },
          mockItems
        )
      ).toBe('duration must be a positive integer')

      expect(
        validateCreateItem(
          {
            title: 'Interstellar',
            type: 'Movie',
            status: 'Watched',
            duration: 'abc',
          },
          mockItems
        )
      ).toBe('duration must be a positive integer')
    })

    test('returns error for duplicate item', () => {
      expect(
        validateCreateItem(
          { title: 'Dexter', type: 'Series', status: 'Watched' },
          mockItems
        )
      ).toBe('An item with the same title and type already exists')
    })

    test('duplicate check is case-insensitive and trims title', () => {
      expect(
        validateCreateItem(
          { title: '  dexter  ', type: 'Series', status: 'Watched' },
          mockItems
        )
      ).toBe('An item with the same title and type already exists')
    })

    test('allows empty string rating', () => {
      expect(
        validateCreateItem(
          {
            title: 'Breaking Bad',
            type: 'Series',
            status: 'Watched',
            rating: '',
          },
          mockItems
        )
      ).toBeNull()
    })

    test('allows Not Rated rating', () => {
  expect(
    validateCreateItem(
      {
        title: 'Dark',
        type: 'Series',
        status: 'Watched',
        rating: 'Not Rated',
        seasons: 3,
      },
      mockItems
    )
  ).toBeNull()
})

test('allows 1 star rating', () => {
  expect(
    validateCreateItem(
      {
        title: 'Movie One',
        type: 'Movie',
        status: 'Watched',
        rating: '⭐',
        duration: 90,
      },
      mockItems
    )
  ).toBeNull()
})

    test('allows null or empty optional numeric fields when valid type', () => {
      expect(
        validateCreateItem(
          {
            title: 'Breaking Bad',
            type: 'Series',
            status: 'Watched',
            seasons: '',
          },
          mockItems
        )
      ).toBeNull()

      expect(
        validateCreateItem(
          {
            title: 'Interstellar',
            type: 'Movie',
            status: 'Watched',
            duration: null,
          },
          mockItems
        )
      ).toBeNull()
    })

    test('returns null for valid series item', () => {
      expect(
        validateCreateItem(
          {
            title: 'Breaking Bad',
            type: 'Series',
            status: 'Watched',
            seasons: 5,
          },
          mockItems
        )
      ).toBeNull()
    })

    test('returns null for valid movie item', () => {
      expect(
        validateCreateItem(
          {
            title: 'Interstellar',
            type: 'Movie',
            status: 'Watched',
            duration: 169,
            rating: '⭐⭐⭐⭐⭐',
          },
          mockItems
        )
      ).toBeNull()
    })
  })

  describe('validateUpdateItem', () => {
    const currentSeriesItem = {
      id: 1,
       title: 'Dexter',
       type: { name: 'Series' },
       status: { name: 'Watched' },
    }

    const currentMovieItem = {
      id: 2,
      title: 'Inception',
      type: { name: 'Movie' },
      status: { name: 'Not Watched' },
    }

    test('returns error for empty title', () => {
      expect(
        validateUpdateItem({ title: '   ' }, currentSeriesItem, mockItems, 1)
      ).toBe('title cannot be empty')
    })

    test('returns error for invalid type', () => {
      expect(
        validateUpdateItem({ type: 'Anime' }, currentSeriesItem, mockItems, 1)
      ).toBe('type must be Movie or Series')
    })

    test('returns error for invalid status', () => {
      expect(
        validateUpdateItem({ status: 'Done' }, currentSeriesItem, mockItems, 1)
      ).toBe('status must be Watched, Watching, or Not Watched')
    })

    test('returns error for invalid rating', () => {
      expect(
        validateUpdateItem({ rating: 'bad-rating' }, currentSeriesItem, mockItems, 1)
      ).toBe('rating must be 1 to 5 stars or Not Rated')
    })

    test('returns error for invalid seasons when final type is Series', () => {
      expect(
        validateUpdateItem({ seasons: 0 }, currentSeriesItem, mockItems, 1)
      ).toBe('seasons must be a positive integer')
    })

    test('returns error for invalid duration when final type is Movie', () => {
      expect(
        validateUpdateItem({ duration: 0 }, currentMovieItem, mockItems, 2)
      ).toBe('duration must be a positive integer')
    })

    test('returns error for invalid duration when changing type to Movie', () => {
      expect(
        validateUpdateItem(
          { type: 'Movie', duration: 'abc' },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBe('duration must be a positive integer')
    })

    test('returns error for invalid seasons when changing type to Series', () => {
      expect(
        validateUpdateItem(
          { type: 'Series', seasons: 'abc' },
          currentMovieItem,
          mockItems,
          2
        )
      ).toBe('seasons must be a positive integer')
    })

    test('returns error for duplicate title and type', () => {
      expect(
        validateUpdateItem(
          { title: 'Inception', type: 'Movie' },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBe('An item with the same title and type already exists')
    })

    test('duplicate update check is case-insensitive', () => {
      expect(
        validateUpdateItem(
          { title: '  inception  ', type: 'Movie' },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBe('An item with the same title and type already exists')
    })

    test('does not treat same item as duplicate', () => {
      expect(
        validateUpdateItem(
          { title: 'Dexter', type: 'Series' },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBeNull()
    })

    test('allows empty rating on update', () => {
      expect(
        validateUpdateItem({ rating: '' }, currentSeriesItem, mockItems, 1)
      ).toBeNull()
    })

    test('returns null for valid title update', () => {
      expect(
        validateUpdateItem(
          { title: 'Dexter Updated' },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBeNull()
    })

    test('returns null for valid movie update', () => {
      expect(
        validateUpdateItem(
          { duration: 150, rating: '⭐⭐⭐⭐' },
          currentMovieItem,
          mockItems,
          2
        )
      ).toBeNull()
    })

    test('returns null for valid type change', () => {
      expect(
        validateUpdateItem(
          { type: 'Movie', duration: 120 },
          currentSeriesItem,
          mockItems,
          1
        )
      ).toBeNull()
    })
  })
})