import watchItems from '../data/watchItems.js'
import { io } from '../server.js'
import {
  validateId,
  validatePagination,
  validateCreateItem,
  validateUpdateItem,
} from '../validators/watchItemsValidator.js'

export function getAllItems(req, res) {
  const paginationError = validatePagination(req.query.page, req.query.limit)

  if (paginationError) {
    return res.status(400).json({ message: paginationError })
  }

  const page = req.query.page === undefined ? 1 : Number(req.query.page)
  const limit = req.query.limit === undefined ? 4 : Number(req.query.limit)

  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit

  

  const paginatedItems = watchItems.slice(startIndex, endIndex)

  res.json({
    page,
    limit,
    totalItems: watchItems.length,
    totalPages: Math.ceil(watchItems.length / limit),
    data: paginatedItems,
  })
}


export function getAllItemsNoPagination(req, res) {
  res.json({
    totalItems: watchItems.length,
    data: watchItems,
  })
}


export function getItemById(req, res){
    const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

     const id = Number(req.params.id)
  const item = watchItems.find((entry) => entry.id === id)

  if (!item) {
    return res.status(404).json({ message: 'Item not found' })
  }

  res.json(item)
}

export function createItem(req,res){
    const validationError = validateCreateItem(req.body, watchItems)

  if (validationError) {
    return res.status(400).json({ message: validationError })
  }

    const{
         title,
    type,
    status,
    rating,
    genre,
    seasons,
    duration,
    description,
    }=req.body

     const newItem = {
    id: watchItems.length ? Math.max(...watchItems.map((i) => i.id)) + 1 : 1,
    title: String(title).trim(),
    type,
    status,
    rating: rating || 'Not Rated',
    genre: genre ? String(genre).trim() : '',
    description: description ? String(description).trim() : '',
  }

  if (type === 'Series') {
    newItem.seasons =
      seasons !== undefined && seasons !== null && seasons !== ''
        ? Number(seasons)
        : null
  }

  if (type === 'Movie') {
    newItem.duration =
      duration !== undefined && duration !== null && duration !== ''
        ? Number(duration)
        : null
  }

  watchItems.push(newItem)

  //added this line:
  io.emit('watchItemCreated', newItem)

  res.status(201).json(newItem)

//     if (!title || !type || !status) {
//     return res.status(400).json({
//       message: 'title, type and status are required',
//     })
//   }

//    if (!['Movie', 'Series'].includes(type)) {
//     return res.status(400).json({
//       message: 'type must be Movie or Series',
//     })
//   }

//   if (!['Watched', 'Watching', 'Not Watched'].includes(status)) {
//     return res.status(400).json({
//       message: 'status must be Watched, Watching, or Not Watched',
//     })
//   }

//    const newItem = {
//     id: watchItems.length ? Math.max(...watchItems.map((i) => i.id)) + 1 : 1,
//     title,
//     type,
//     status,
//     rating: rating || 'Not Rated',
//     genre: genre || '',
//     description: description || '',
//   }

//    if (type === 'Series') {
//     newItem.seasons = seasons ?? null
//   }

//   if (type === 'Movie') {
//     newItem.duration = duration ?? null
//   }

//   watchItems.push(newItem)


//   res.status(201).json(newItem)
}

export function updateItem(req, res) {
 


 const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

  const id = Number(req.params.id)
  const index = watchItems.findIndex((entry) => entry.id === id)

  if (index === -1) {
    return res.status(404).json({ message: 'Item not found' })
  }

  const currentItem = watchItems[index]
  const validationError = validateUpdateItem(req.body, currentItem, watchItems, id)

  if (validationError) {
    return res.status(400).json({ message: validationError })
  }

  const {
    title,
    type,
    status,
    rating,
    genre,
    seasons,
    duration,
    description,
  } = req.body

  const finalType = type || currentItem.type

  const updatedItem = {
    ...currentItem,
    ...(title !== undefined && { title: String(title).trim() }),
    ...(type !== undefined && { type }),
    ...(status !== undefined && { status }),
    ...(rating !== undefined && { rating: rating || 'Not Rated' }),
    ...(genre !== undefined && { genre: String(genre).trim() }),
    ...(description !== undefined && { description: String(description).trim() }),
    id: currentItem.id,
  }

  if (finalType === 'Series') {
    updatedItem.seasons =
      seasons !== undefined
        ? seasons === '' || seasons === null
          ? null
          : Number(seasons)
        : currentItem.seasons ?? null

    delete updatedItem.duration
  }

  if (finalType === 'Movie') {
    updatedItem.duration =
      duration !== undefined
        ? duration === '' || duration === null
          ? null
          : Number(duration)
        : currentItem.duration ?? null

    delete updatedItem.seasons
  }

  watchItems[index] = updatedItem

  //added
  io.emit('watchItemUpdated', updatedItem)

  res.json(updatedItem)
}

export function deleteItem(req,res){
     const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

  const id = Number(req.params.id)
  const index = watchItems.findIndex((entry) => entry.id === id)

  if (index === -1) {
    return res.status(404).json({ message: 'Item not found' })
  }

  const deletedItem = watchItems.splice(index, 1)[0]

  //added 
  io.emit('watchItemDeleted', deletedItem)

  res.json({
    message: 'Item deleted successfully',
    deletedItem,
  })

}

