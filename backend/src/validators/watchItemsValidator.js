const allowedTypes = ['Movie', 'Series']
const allowedStatuses = ['Watched', 'Watching', 'Not Watched']
const allowedRatings = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐', 'Not Rated']

function getName(value) {
  return typeof value === 'object' && value !== null ? value.name : value
}

export function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0
}

export function validateId(id) {
  const numericId = Number(id)

  if (!Number.isInteger(numericId) || numericId < 1) {
    return 'Invalid item id'
  }

  return null
}

export function validatePagination(page, limit) {
  const numericPage = page === undefined ? 1 : Number(page)
  const numericLimit = limit === undefined ? 4 : Number(limit)

  if (!Number.isInteger(numericPage) || numericPage < 1) {
    return 'page must be a positive integer'
  }

  if (!Number.isInteger(numericLimit) || numericLimit < 1) {
    return 'limit must be a positive integer'
  }

  return null
}

export function validateCreateItem(data, watchItems) {
  const {
    title,
    type,
    status,
    rating,
    seasons,
    duration,
  } = data

  if (!title || !String(title).trim() || !type || !status) {
    return 'title, type and status are required'
  }

  if (!allowedTypes.includes(type)) {
    return 'type must be Movie or Series'
  }

  if (!allowedStatuses.includes(status)) {
    return 'status must be Watched, Watching, or Not Watched'
  }

  if (rating !== undefined && rating !== '' && !allowedRatings.includes(rating)) {
    return 'rating must be 1 to 5 stars or Not Rated'
  }

  if (type === 'Series' && seasons !== undefined && seasons !== null && seasons !== '') {
    if (!isPositiveInteger(seasons)) {
      return 'seasons must be a positive integer'
    }
  }

  if (type === 'Movie' && duration !== undefined && duration !== null && duration !== '') {
    if (!isPositiveInteger(duration)) {
      return 'duration must be a positive integer'
    }
  }

  const duplicateItem = watchItems.find(
    (item) =>
      item.title.trim().toLowerCase() === String(title).trim().toLowerCase() &&
      getName(item.type) === type
  )

  if (duplicateItem) {
    return 'An item with the same title and type already exists'
  }

  return null
}

export function validateUpdateItem(data, currentItem, watchItems, id) {
  const {
    title,
    type,
    status,
    rating,
    seasons,
    duration,
  } = data

  if (title !== undefined && !String(title).trim()) {
    return 'title cannot be empty'
  }

  if (type !== undefined && !allowedTypes.includes(type)) {
    return 'type must be Movie or Series'
  }

  if (status !== undefined && !allowedStatuses.includes(status)) {
    return 'status must be Watched, Watching, or Not Watched'
  }

  if (rating !== undefined && rating !== '' && !allowedRatings.includes(rating)) {
    return 'rating must be 1 to 5 stars or Not Rated'
  }

  const finalType = type || getName(currentItem.type)
  const finalTitle = title !== undefined ? String(title).trim() : currentItem.title

  if (finalType === 'Series' && seasons !== undefined && seasons !== null && seasons !== '') {
    if (!isPositiveInteger(seasons)) {
      return 'seasons must be a positive integer'
    }
  }

  if (finalType === 'Movie' && duration !== undefined && duration !== null && duration !== '') {
    if (!isPositiveInteger(duration)) {
      return 'duration must be a positive integer'
    }
  }

  const duplicateItem = watchItems.find(
    (item) =>
      item.id !== id &&
      item.title.trim().toLowerCase() === finalTitle.toLowerCase() &&
      getName(item.type) === finalType
  )

  if (duplicateItem) {
    return 'An item with the same title and type already exists'
  }

  return null
}