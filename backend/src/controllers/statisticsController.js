// import watchItems from '../data/watchItems.js'



// function ratingToNumber(rating) {
//   if (!rating || rating === 'Not Rated') return null
//   return rating.length
// }

// export function getStatistics(req, res) {
//   const totalItems = watchItems.length
//   const totalMovies = watchItems.filter((item) => item.type === 'Movie').length
//   const totalSeries = watchItems.filter((item) => item.type === 'Series').length

//   const watched = watchItems.filter((item) => item.status === 'Watched').length
//   const watching = watchItems.filter((item) => item.status === 'Watching').length
//   const notWatched = watchItems.filter((item) => item.status === 'Not Watched').length

//   const numericRatings = watchItems
//     .map((item) => ratingToNumber(item.rating))
//     .filter((value) => value !== null)

//   const averageRating =
//     numericRatings.length > 0
//       ? (
//           numericRatings.reduce((sum, value) => sum + value, 0) /
//           numericRatings.length
//         ).toFixed(2)
//       : 0

//   res.json({
//     totalItems,
//     totalMovies,
//     totalSeries,
//     watched,
//     watching,
//     notWatched,
//     averageRating,
//   })
// }


import prisma from '../lib/prisma.js'

function ratingToNumber(rating) {
  if (!rating || rating === 'Not Rated') return null
  return rating.length
}

export async function getStatistics(req, res) {
  const items = await prisma.watchItem.findMany()

  const totalItems = items.length
  const totalMovies = items.filter((item) => item.type === 'Movie').length
  const totalSeries = items.filter((item) => item.type === 'Series').length

  const watched = items.filter((item) => item.status === 'Watched').length
  const watching = items.filter((item) => item.status === 'Watching').length
  const notWatched = items.filter((item) => item.status === 'Not Watched').length

  const numericRatings = items
    .map((item) => ratingToNumber(item.rating))
    .filter((value) => value !== null)

  const averageRating =
    numericRatings.length > 0
      ? (
          numericRatings.reduce((sum, value) => sum + value, 0) /
          numericRatings.length
        ).toFixed(2)
      : 0

  res.json({
    totalItems,
    totalMovies,
    totalSeries,
    watched,
    watching,
    notWatched,
    averageRating,
  })
}