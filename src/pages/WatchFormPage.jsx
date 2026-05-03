// import './WatchFormPage.css'
// import { useEffect, useState } from 'react'
// import { useNavigate, useParams,useSearchParams   } from 'react-router-dom'
// import { useWatch } from '../context/WatchContext'

// function WatchFormPage() {
//   const navigate = useNavigate()
//   const { id } = useParams()
//   const [searchParams] = useSearchParams()
//   const returnPage = searchParams.get('page') || '1'
//   const returnTo = searchParams.get('returnTo') || `/watchlist?page=${returnPage}`
//   const { addItem, updateItem, getItemById, watchItems } = useWatch()

//   const [formData, setFormData] = useState({
//     title: '',
//     type: '',
//     status: '',
//     rating: '',
//     genre: '',
//     seasons: '',
//     duration: '',
//     description: '',
//   })

//   const [error, setError] = useState('')

//   useEffect(() => {
//     if (id) {
//       const existingItem = getItemById(id)

//       if (existingItem) {
//         setFormData({
//           title: existingItem.title || '',
//           type: existingItem.type || '',
//           status: existingItem.status || '',
//           rating: existingItem.rating || '',
//           genre: existingItem.genre || '',
//           seasons: existingItem.seasons || '',
//           duration: existingItem.duration || '',
//           description: existingItem.description || '',
//         })
//       }
//     }
//   }, [id, getItemById])

//   const handleChange = (e) => {
//     const { name, value } = e.target
//     setError('')

//     if (name === 'type') {
//       setFormData((prev) => ({
//         ...prev,
//         type: value,
//         seasons: value === 'Series' ? prev.seasons : '',
//         duration: value === 'Movie' ? prev.duration : '',
//       }))
//       return
//     }

//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }))
//   }

//   const handleSubmit = (e) => {
//     e.preventDefault()

//     if (!formData.title.trim() || !formData.type || !formData.status) {
//       setError('Please fill in title, type, and status.')
//       return
//     }

//     if (formData.type === 'Series' && formData.seasons && Number(formData.seasons) < 1) {
//       setError('Seasons must be at least 1.')
//       return
//     }

//     if (formData.type === 'Movie' && formData.duration && Number(formData.duration) < 1) {
//       setError('Duration must be at least 1 minute.')
//       return
//     }

//     const normalizedTitle = formData.title.trim().toLowerCase()
// const normalizedType = formData.type.trim().toLowerCase()

// const duplicateItem = watchItems.find((item) => {
//   const sameTitle = item.title.trim().toLowerCase() === normalizedTitle
//   const sameType = item.type.trim().toLowerCase() === normalizedType
//   const differentId = id ? item.id !== Number(id) : true

//   return sameTitle && sameType && differentId
// })

// if (duplicateItem) {
//   setError('An item with the same title and type already exists.')
//   return
// }

// const cleanedData = {
//   ...formData,
//   title: formData.title.trim(),
//   genre: formData.genre.trim(),
//   description: formData.description.trim(),
//   seasons: formData.seasons ? Number(formData.seasons) : '',
//   duration: formData.duration ? Number(formData.duration) : '',
// }

//       if (id) {
//       updateItem({
//         id: Number(id),
//          ...cleanedData,
//       })
//     } else {
//         addItem(cleanedData)
//     }

//     //navigate('/watchlist')
//     //navigate(`/watchlist?page=${returnPage}`)
//     navigate(returnTo)


//   }

//   return (
//     <div className="form-page">
//       <div className="form-box">
//         <h1>{id ? 'Edit Item' : 'Add New Item'}</h1>

//         {error && <p className="error-message">{error}</p>}

//         <form className="watch-form" onSubmit={handleSubmit}>
//           <input
//             type="text"
//             name="title"
//             placeholder="Title"
//             value={formData.title}
//             onChange={handleChange}
//           />

//           <select name="type" value={formData.type} onChange={handleChange}>
//             <option value="">Select type</option>
//             <option value="Movie">Movie</option>
//             <option value="Series">Series</option>
//           </select>

//           <select name="status" value={formData.status} onChange={handleChange}>
//             <option value="">Select status</option>
//             <option value="Not Watched">Not Watched</option>
//             <option value="Watching">Watching</option>
//             <option value="Watched">Watched</option>
//           </select>

//           <select name="rating" value={formData.rating} onChange={handleChange}>
//             <option value="">Select rating</option>
//             <option value="⭐">⭐</option>
//             <option value="⭐⭐">⭐⭐</option>
//             <option value="⭐⭐⭐">⭐⭐⭐</option>
//             <option value="⭐⭐⭐⭐">⭐⭐⭐⭐</option>
//             <option value="⭐⭐⭐⭐⭐">⭐⭐⭐⭐⭐</option>
//             <option value="Not Rated">Not Rated</option>
//           </select>

//           <input
//             type="text"
//             name="genre"
//             placeholder="Genre"
//             value={formData.genre}
//             onChange={handleChange}
//           />

//           {formData.type === 'Series' && (
//             <input
//               type="number"
//               name="seasons"
//               placeholder="Seasons"
//               value={formData.seasons}
//               onChange={handleChange}
//             />
//           )}

//           {formData.type === 'Movie' && (
//             <input
//               type="number"
//               name="duration"
//               placeholder="Duration (minutes)"
//               value={formData.duration}
//               onChange={handleChange}
//             />
//           )}

//           <textarea
//             name="description"
//             placeholder="Description"
//             value={formData.description}
//             onChange={handleChange}
//           />

        
//           <div className="form-buttons">
//             <button type="submit">Save</button>
//             <button type="button" onClick={() => navigate(returnTo)}>
//               Cancel
//               </button>
//             </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default WatchFormPage

import './WatchFormPage.css'
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'

function WatchFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const returnPage = searchParams.get('page') || '1'
  const returnTo = searchParams.get('returnTo') || `/watchlist?page=${returnPage}`

  const { addItem, updateItem, getItemById } = useWatch()

  const [formData, setFormData] = useState({
    title: '',
    type: '',
    status: '',
    rating: '',
    genre: '',
    seasons: '',
    duration: '',
    description: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadItem() {
      if (!id) return

      try {
        setLoading(true)
        setError('')

        const existingItem = await getItemById(id)

        if (existingItem) {
          setFormData({
            title: existingItem.title || '',
            type:
  typeof existingItem.type === 'string'
    ? existingItem.type
    : existingItem.type?.name || '',

status:
  typeof existingItem.status === 'string'
    ? existingItem.status
    : existingItem.status?.name || '',

            rating: existingItem.rating || '',
            genre:
  typeof existingItem.genre === 'string'
    ? existingItem.genre
    : existingItem.genre?.name || '',
            seasons: existingItem.seasons || '',
            duration: existingItem.duration || '',
            description: existingItem.description || '',
          })
        }
      } catch (err) {
        setError(err.message || 'Failed to load item')
      } finally {
        setLoading(false)
      }
    }

    loadItem()
  }, [id, getItemById])

  const handleChange = (e) => {
    const { name, value } = e.target
    setError('')

    if (name === 'type') {
      setFormData((prev) => ({
        ...prev,
        type: value,
        seasons: value === 'Series' ? prev.seasons : '',
        duration: value === 'Movie' ? prev.duration : '',
      }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title.trim() || !formData.type || !formData.status) {
      setError('Please fill in title, type, and status.')
      return
    }

    if (formData.type === 'Series' && formData.seasons && Number(formData.seasons) < 1) {
      setError('Seasons must be at least 1.')
      return
    }

    if (formData.type === 'Movie' && formData.duration && Number(formData.duration) < 1) {
      setError('Duration must be at least 1 minute.')
      return
    }

    const cleanedData = {
      ...formData,
      title: formData.title.trim(),
      genre: formData.genre.trim(),
      description: formData.description.trim(),
      seasons: formData.type === 'Series' && formData.seasons ? Number(formData.seasons) : '',
      duration: formData.type === 'Movie' && formData.duration ? Number(formData.duration) : '',
    }

    try {
      setLoading(true)
      setError('')

      if (id) {
        await updateItem(id, cleanedData)
      } else {
        await addItem(cleanedData)
      }

      navigate(returnTo)
    } catch (err) {
      setError(err.message || 'Failed to save item')
    } finally {
      setLoading(false)
    }
  }

  if (loading && id) {
    return (
      <div className="form-page">
        <div className="form-box">
          <h1>Loading...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="form-page">
      <div className="form-box">
        <h1>{id ? 'Edit Item' : 'Add New Item'}</h1>

        {error && <p className="error-message">{error}</p>}

        <form className="watch-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleChange}
          />

          <select name="type" value={formData.type} onChange={handleChange}>
            <option value="">Select type</option>
            <option value="Movie">Movie</option>
            <option value="Series">Series</option>
          </select>

          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="">Select status</option>
            <option value="Not Watched">Not Watched</option>
            <option value="Watching">Watching</option>
            <option value="Watched">Watched</option>
          </select>

          <select name="rating" value={formData.rating} onChange={handleChange}>
            <option value="">Select rating</option>
            <option value="⭐">⭐</option>
            <option value="⭐⭐">⭐⭐</option>
            <option value="⭐⭐⭐">⭐⭐⭐</option>
            <option value="⭐⭐⭐⭐">⭐⭐⭐⭐</option>
            <option value="⭐⭐⭐⭐⭐">⭐⭐⭐⭐⭐</option>
            <option value="Not Rated">Not Rated</option>
          </select>

          <input
            type="text"
            name="genre"
            placeholder="Genre"
            value={formData.genre}
            onChange={handleChange}
          />

          {formData.type === 'Series' && (
            <input
              type="number"
              name="seasons"
              placeholder="Seasons"
              value={formData.seasons}
              onChange={handleChange}
            />
          )}

          {formData.type === 'Movie' && (
            <input
              type="number"
              name="duration"
              placeholder="Duration (minutes)"
              value={formData.duration}
              onChange={handleChange}
            />
          )}

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />

          <div className="form-buttons">
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>

            <button type="button" onClick={() => navigate(returnTo)} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default WatchFormPage