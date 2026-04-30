// import './WatchDetailPage.css'
// import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
// import { useWatch } from '../context/WatchContext'
// import { useState } from 'react'

// function WatchDetailPage() {
//   const navigate = useNavigate()
//   const { id } = useParams()
//   const [searchParams] = useSearchParams()
//   const returnPage = searchParams.get('page') || '1'
//   const { getItemById, deleteItem } = useWatch()
//   const [showConfirm, setShowConfirm] = useState(false)

//   const item = getItemById(id)

//   if (!item) {
//     return (
//       <div className="detail-page">
//         <div className="detail-overlay">
//           <div className="detail-content">
//             <h1>Item not found</h1>
//             <button
//               className="secondary-btn"
//               onClick={() => navigate(`/watchlist?page=${returnPage}`)}
//             >
//               Back
//             </button>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   const handleDelete = () => {
//     deleteItem(id)
//     navigate(`/watchlist?page=${returnPage}`)
//   }

//   return (
//     <div className="detail-page">
//       <div className="detail-overlay">
//         <div className="detail-content">
//           <div className="detail-header">
//             <h1>{item.title}</h1>
//           </div>

//           <div className="detail-card">
//             <div className="detail-info">
//               <p><strong>Type:</strong> <span>{item.type || 'N/A'}</span></p>
//               <p><strong>Status:</strong> <span>{item.status || 'N/A'}</span></p>
//               <p><strong>Rating:</strong> <span>{item.rating || 'Not Rated'}</span></p>
//               <p><strong>Genre:</strong> <span>{item.genre || 'N/A'}</span></p>

//               {item.type === 'Series' && (
//                 <p><strong>Seasons:</strong> <span>{item.seasons || 'N/A'}</span></p>
//               )}

//               {item.type === 'Movie' && (
//                 <p>
//                   <strong>Duration:</strong>{' '}
//                   <span>{item.duration ? `${item.duration} min` : 'N/A'}</span>
//                 </p>
//               )}
//             </div>

//             <div className="detail-description">
//               <h3>Description</h3>
//               <p>{item.description || 'No description available.'}</p>
//             </div>

//             <div className="detail-buttons">
//               <button
//                 className="secondary-btn"
//                 onClick={() => navigate(`/watchlist?page=${returnPage}`)}
//               >
//                 Back
//               </button>

//               <button
//                 className="secondary-btn"
//                 //onClick={() => navigate(`/edit/${item.id}?page=${returnPage}`)}
//                  // onClick={() => navigate(`/edit/${item.id}?page=${returnPage}&from=detail`)}
//                   onClick={() =>navigate( `/edit/${item.id}?page=${returnPage}&returnTo=${encodeURIComponent(`/watch/${item.id}?page=${returnPage}`)}`)
// }
//               >
//                 Edit
//               </button>

//               <button className="danger-btn" onClick={() => setShowConfirm(true)}>
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {showConfirm && (
//         <div className="confirm-overlay">
//           <div className="delete-confirm-box">
//             <p>Are you sure you want to delete this item?</p>
//             <div className="confirm-buttons">
//               <button className="danger-btn" onClick={handleDelete}>
//                 Yes, Delete
//               </button>
//               <button
//                 className="secondary-btn"
//                 onClick={() => setShowConfirm(false)}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default WatchDetailPage


import './WatchDetailPage.css'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'
import { useState,useEffect } from 'react'

function WatchDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const returnPage = searchParams.get('page') || '1'
  const { getItemById, deleteItem } = useWatch()

   const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)

  // const item = getItemById(id)

  // if (!item) {
  //   return (
  //     <div className="detail-page">
  //       <div className="detail-overlay">
  //         <div className="detail-content">
  //           <h1>Item not found</h1>
  //           <button
  //             className="secondary-btn"
  //             onClick={() => navigate(`/watchlist?page=${returnPage}`)}
  //           >
  //             Back
  //           </button>
  //         </div>
  //       </div>
  //     </div>
  //   )
  // }

   useEffect(() => {
    async function loadItem() {
      try {
        setLoading(true)
        setError('')

        const data = await getItemById(id)
        setItem(data)
      } catch (err) {
        setError(err.message || 'Failed to load item')
      } finally {
        setLoading(false)
      }
    }
   loadItem()
  }, [id, getItemById])

  const handleDelete = async () => {
    // deleteItem(id)
    // navigate(`/watchlist?page=${returnPage}`)
    try {
      await deleteItem(id)
      navigate(`/watchlist?page=${returnPage}`)
    } catch (err) {
      setError(err.message || 'Failed to delete item')
      setShowConfirm(false)
    }
  }


  if (loading) {
    return (
      <div className="detail-page">
        <div className="detail-overlay">
          <div className="detail-content">
            <h1>Loading...</h1>
          </div>
        </div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="detail-page">
        <div className="detail-overlay">
          <div className="detail-content">
            <h1>{error || 'Item not found'}</h1>
            <button
              className="secondary-btn"
              onClick={() => navigate(`/watchlist?page=${returnPage}`)}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="detail-page">
      <div className="detail-overlay">
        <div className="detail-content">
          <div className="detail-header">
            <h1>{item.title}</h1>
          </div>

          <div className="detail-card">
            <div className="detail-info">
              <p><strong>Type:</strong> <span>{item.type || 'N/A'}</span></p>
              <p><strong>Status:</strong> <span>{item.status || 'N/A'}</span></p>
              <p><strong>Rating:</strong> <span>{item.rating || 'Not Rated'}</span></p>
              <p><strong>Genre:</strong> <span>{item.genre || 'N/A'}</span></p>

              {item.type === 'Series' && (
                <p><strong>Seasons:</strong> <span>{item.seasons || 'N/A'}</span></p>
              )}

              {item.type === 'Movie' && (
                <p>
                  <strong>Duration:</strong>{' '}
                  <span>{item.duration ? `${item.duration} min` : 'N/A'}</span>
                </p>
              )}
            </div>

            <div className="detail-description">
              <h3>Description</h3>
              <p>{item.description || 'No description available.'}</p>
            </div>

            <div className="detail-buttons">
              <button
                className="secondary-btn"
                onClick={() => navigate(`/watchlist?page=${returnPage}`)}
              >
                Back
              </button>

              <button
                className="secondary-btn"
                //onClick={() => navigate(`/edit/${item.id}?page=${returnPage}`)}
                 // onClick={() => navigate(`/edit/${item.id}?page=${returnPage}&from=detail`)}
                  onClick={() =>navigate( `/edit/${item.id}?page=${returnPage}&returnTo=${encodeURIComponent(`/watch/${item.id}?page=${returnPage}`)}`)
}
              >
                Edit
              </button>

              <button className="danger-btn" onClick={() => setShowConfirm(true)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="confirm-overlay">
          <div className="delete-confirm-box">
            <p>Are you sure you want to delete this item?</p>
            <div className="confirm-buttons">
              <button className="danger-btn" onClick={handleDelete}>
                Yes, Delete
              </button>
              <button
                className="secondary-btn"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WatchDetailPage




