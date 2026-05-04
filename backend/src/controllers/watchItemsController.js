//import watchItems from '../data/watchItems.js'
import prisma from '../lib/prisma.js'
//import { io } from '../server.js'
import { io } from '../lib/socket.js'

import {
  validateId,
  validatePagination,
  validateCreateItem,
  validateUpdateItem,
} from '../validators/watchItemsValidator.js'

export async function getAllItems(req, res) {
  const paginationError = validatePagination(req.query.page, req.query.limit)

  if (paginationError) {
    return res.status(400).json({ message: paginationError })
  }

  const page = req.query.page === undefined ? 1 : Number(req.query.page)
  const limit = req.query.limit === undefined ? 4 : Number(req.query.limit)

  // const startIndex = (page - 1) * limit
  // const endIndex = startIndex + limit

  const skip = (page - 1) * limit

  // const paginatedItems = watchItems.slice(startIndex, endIndex)

   const [items, totalItems] = await Promise.all([
    prisma.watchItem.findMany({
      skip,
      take: limit,
      orderBy: { id: 'asc' },
       include: {
    genre: true,
    type: true,
    status: true,
  },
    }),
    prisma.watchItem.count(),
  ])

  res.json({
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
    data: items,
  })
}


export async function getAllItemsNoPagination(req, res) {
  const items = await prisma.watchItem.findMany({
    orderBy: { id: 'asc' },
    include: {
    genre: true,
    type: true,
    status: true,
  },
  })

  res.json({
    totalItems: items.length,
    data: items,
  })
}


export async function getItemById(req, res){
    const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

  const id = Number(req.params.id)

   const item = await prisma.watchItem.findUnique({
    where: { id },
    include: {
    genre: true,
    type: true,
    status: true,
  },
  })


  if (!item) {
    return res.status(404).json({ message: 'Item not found' })
  }

  res.json(item)
}

export async function createItem(req,res){
  const existingItems = await prisma.watchItem.findMany({
  include: {
    type: true,
    status: true,
    genre: true,
  },
})
  const validationError = validateCreateItem(req.body, existingItems)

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

     const newItem = await prisma.watchItem.create({
   data: {
      title: String(title).trim(),
      type: {
  connectOrCreate: {
    where: { name: String(type).trim() },
    create: { name: String(type).trim() },
  },
},
status: {
  connectOrCreate: {
    where: { name: String(status).trim() },
    create: { name: String(status).trim() },
  },
},
      rating: rating || 'Not Rated',
      genre: genre
  ? {
      connectOrCreate: {
        where: { name: String(genre).trim() },
        create: { name: String(genre).trim() },
      },
    }
  : undefined,
      description: description ? String(description).trim() : '',
      seasons:
        type === 'Series' && seasons !== undefined && seasons !== null && seasons !== ''
          ? Number(seasons)
          : null,
       duration:
        type === 'Movie' && duration !== undefined && duration !== null && duration !== ''
          ? Number(duration)
          : null,
    },

      include: { genre: true, type: true,status: true,},

  })

  io.emit('watchItemCreated', newItem)

  res.status(201).json(newItem)
}

export async function updateItem(req, res) {
  const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

  const id = Number(req.params.id)

  // const index = watchItems.findIndex((entry) => entry.id === id)

  // if (index === -1) {
  //   return res.status(404).json({ message: 'Item not found' })
  // }

  // const currentItem = watchItems[index]

   const currentItem = await prisma.watchItem.findUnique({
    where: { id },
    include: {
    type: true,
    status: true,
    genre: true,
  },
  })

  if (!currentItem) {
    return res.status(404).json({ message: 'Item not found' })
  }

  const existingItems = await prisma.watchItem.findMany({
  include: {
    type: true,
    status: true,
    genre: true,
  },
})

  const validationError = validateUpdateItem(req.body, currentItem, existingItems, id)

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

  const finalType = type || currentItem.type?.name

  const updatedItem = await prisma.watchItem.update({
    where: { id },
    data: {
      ...(title !== undefined && { title: String(title).trim() }),
      ...(type !== undefined && {
  type: {
    connectOrCreate: {
      where: { name: String(type).trim() },
      create: { name: String(type).trim() },
    },
  },
}),

...(status !== undefined && {
  status: {
    connectOrCreate: {
      where: { name: String(status).trim() },
      create: { name: String(status).trim() },
    },
  },
}),
      ...(rating !== undefined && { rating: rating || 'Not Rated' }),
      ...(genre !== undefined &&
  genre !== '' && {
    genre: {
      connectOrCreate: {
        where: { name: String(genre).trim() },
        create: { name: String(genre).trim() },
      },
    },
  }),
      ...(description !== undefined && {
        description: String(description).trim(),
  }),

    seasons:
        finalType === 'Series'
          ? seasons !== undefined
            ? seasons === '' || seasons === null
              ? null
              : Number(seasons)
            : currentItem.seasons
          : null,
     duration:
        finalType === 'Movie'
          ? duration !== undefined
            ? duration === '' || duration === null
              ? null
              : Number(duration)
            : currentItem.duration
          : null,
    },
      include: { genre: true, type: true,
  status: true,
 },

  })

  io.emit('watchItemUpdated', updatedItem)

  res.json(updatedItem)

}

export async function deleteItem(req,res){
     const idError = validateId(req.params.id)

  if (idError) {
    return res.status(400).json({ message: idError })
  }

  const id = Number(req.params.id)

   const item = await prisma.watchItem.findUnique({
    where: { id },
    include: {
    type: true,
    status: true,
    genre: true,
  },
  })

  if (!item) {
    return res.status(404).json({ message: 'Item not found' })
  }

  const deletedItem = await prisma.watchItem.delete({
    where: { id },
    include: {
    genre: true,
    type: true,
    status: true,
  },
  })

  io.emit('watchItemDeleted', deletedItem)

  res.json({
    message: 'Item deleted successfully',
    deletedItem,
  })

}


export async function filterItems(req, res) {
  const { type, status, genre } = req.query

  const items = await prisma.watchItem.findMany({
    where: {
      ...(type && {
  type: {
    name: {
      contains: type,
    },
  },
}),
...(status && {
  status: {
    name: {
      contains: status,
    },
  },
}),
      ...(genre && {
        genre: {
          name: {
            contains: genre,
          },
        },
      }),
    },
    include: {
      genre: true,
  type: true,
  status: true,
    },
    orderBy: {
      id: 'asc',
    },
  })

  res.json({
    totalItems: items.length,
    data: items,
  })
}

