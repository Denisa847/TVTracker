// import { useEffect } from 'react'
// import { useNavigate, useSearchParams } from 'react-router-dom'
// import { useWatch } from '../context/WatchContext'
// import './WatchlistPage.css'
// import heroImg from '../assets/hero.png'
// import { getPreferenceCookie, setPreferenceCookie } from '../utils/cookies'

// function WatchListPage() {
//   const navigate = useNavigate()
//   const [searchParams, setSearchParams] = useSearchParams()
//   const watchContext = useWatch()
//   const watchItems = watchContext?.watchItems || []

//   const itemsPerPage = 4
//   const currentPage = Number(searchParams.get('page')) || 1
//   const totalPages = Math.ceil(watchItems.length / itemsPerPage)

//   useEffect(() => {
//     setPreferenceCookie('lastVisitedPage', `/watchlist?page=${currentPage}`)

//     const visits = getPreferenceCookie('watchlistVisits') || 0
//     setPreferenceCookie('watchlistVisits', visits + 1)
//   }, [currentPage])

//   useEffect(() => {
//     if (totalPages > 0 && currentPage > totalPages) {
//       setSearchParams({ page: String(totalPages) })
//     }

//     if (totalPages === 0 && currentPage !== 1) {
//       setSearchParams({ page: '1' })
//     }
//   }, [currentPage, totalPages, setSearchParams])

//   const startIndex = (currentPage - 1) * itemsPerPage
//   const endIndex = startIndex + itemsPerPage
//   const currentItems = watchItems.slice(startIndex, endIndex)

//   const goToPreviousPage = () => {
//     if (currentPage > 1) {
//       setSearchParams({ page: String(currentPage - 1) })
//     }
//   }

//   const goToNextPage = () => {
//     if (currentPage < totalPages) {
//       setSearchParams({ page: String(currentPage + 1) })
//     }
//   }

//   return (
//     <div
//       className="watchlist-page"
//       style={{ backgroundImage: `url(${heroImg})` }}
//     >

//       <div className="watchlist-overlay">
//     <div className="watchlist-container">
//       <div className="watchlist-header">
//       <h1 className="watchlist-title">My WatchList  </h1>
//         {/* <button className="stats-top-btn" onClick={() => navigate('/statistics')}>
//         STATISTICS
//       </button> */}

//       <button className="stats-top-btn" onClick={() => navigate('/live-demo')}>
//          LIVE DEMO
//          </button>
//       </div>

//       <div className="table-wrapper">
//       <table className="watchlist-table">
//         <thead>
//           <tr>
//             <th>Title</th>
//             <th>Type</th>
//             <th>Status</th>
//             <th>Rating</th>
//             <th>Details</th>
//           </tr>
//         </thead>

//         <tbody>
//           {currentItems.length > 0 ? (
//             currentItems.map((item) => (
//               <tr key={item.id}>
//                 <td>{item.title}</td>
//                 <td>{item.type}</td>
//                 <td>{item.status}</td>
//                 <td>{item.rating || 'Not Rated'}</td>
//                 <td>
//                   <button
//                     onClick={() => {
//                       setPreferenceCookie('lastViewedItem', item.title)
//                       navigate(`/watch/${item.id}?page=${currentPage}`)
//                     }}
//                   >
//                     View
//                   </button>
//                 </td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan="5">No items found</td>
//             </tr>
//           )}
//         </tbody>
//       </table>

//       </div>

//       <div className="watchlist-footer">
//         <div className="page-controls">
//           <button onClick={goToPreviousPage} disabled={currentPage === 1}>
//             &lt;
//           </button>

//           <span>
//             Page {totalPages === 0 ? 0 : currentPage}/{totalPages}
//           </span>

//           <button
//             onClick={goToNextPage}
//             disabled={currentPage === totalPages || totalPages === 0}
//           >
//             &gt;
//           </button>
//         </div>

//         <button
//           className="add-btn"
//           onClick={() => {
//             setPreferenceCookie('lastAction', 'Opened Add Form')
//             navigate(`/add?page=${currentPage}`)
//           }}
//         >
//           ADD
//         </button>
//       </div>
//     </div>
//     </div>
//     </div>
//   )
// }

// export default WatchListPage



import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'
import './WatchlistPage.css'
import heroImg from '../assets/hero.png'
import { getPreferenceCookie, setPreferenceCookie } from '../utils/cookies'

function WatchListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const {
    watchItems,
    totalPages,
    loading,
    error,
    isOnline,
    fetchWatchItems,
  } = useWatch()

   const currentPage = Number(searchParams.get('page')) || 1
  
  // const watchContext = useWatch()
  // const watchItems = watchContext?.watchItems || []

  // const itemsPerPage = 4
 
  // const totalPages = Math.ceil(watchItems.length / itemsPerPage)

  useEffect(() => {
    fetchWatchItems(currentPage)
  }, [currentPage, fetchWatchItems])


  useEffect(() => {
    setPreferenceCookie('lastVisitedPage', `/watchlist?page=${currentPage}`)

    const visits = Number(getPreferenceCookie('watchlistVisits')) || 0
    setPreferenceCookie('watchlistVisits', visits + 1)
  }, [currentPage])

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setSearchParams({ page: String(totalPages) })
    }

    if (totalPages === 0 && currentPage !== 1) {
      setSearchParams({ page: '1' })
    }
  }, [currentPage, totalPages, setSearchParams])

  // const startIndex = (currentPage - 1) * itemsPerPage
  // const endIndex = startIndex + itemsPerPage
  // const currentItems = watchItems.slice(startIndex, endIndex)

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setSearchParams({ page: String(currentPage - 1) })
    }
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setSearchParams({ page: String(currentPage + 1) })
    }
  }

  return (
    <div
      className="watchlist-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >

      <div className="watchlist-overlay">
    <div className="watchlist-container">
      <div className="watchlist-header">
      <h1 className="watchlist-title">My WatchList  </h1>
        {/* <button className="stats-top-btn" onClick={() => navigate('/statistics')}>
        STATISTICS
      </button> */}

      <button className="stats-top-btn" onClick={() => navigate('/live-demo')}>
         LIVE DEMO
         </button>

        <button className="stats-top-btn" onClick={() => navigate('/realtime-demo')}>
      REALTIME DEMO
    </button>
      </div>

      {!isOnline && (
  <p style={{ color: 'white', textAlign: 'center', marginBottom: '10px' }}>
    Showing offline data
  </p>
)}

      <div className="table-wrapper">
      <table className="watchlist-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Status</th>
            <th>Rating</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
  {loading ? (
    <tr>
      <td colSpan="5">Loading watch items...</td>
    </tr>
  ) : watchItems.length > 0 ? (
    watchItems.map((item) => (
      <tr key={item.id}>
        <td>{item.title} {item.offline && '(offline)'}</td>
        <td>{item.type}</td>
        <td>{item.status}</td>
        <td>{item.rating || 'Not Rated'}</td>
        <td>
          <button
            onClick={() => {
              setPreferenceCookie('lastViewedItem', item.title)
              navigate(`/watch/${item.id}?page=${currentPage}`)
            }}
          >
            View
          </button>
        </td>
      </tr>
    ))
  ) : error ? (
    <tr>
      <td colSpan="5">{error}</td>
    </tr>
  ) : (
    <tr>
      <td colSpan="5">No items found</td>
    </tr>
  )}
</tbody>


        {/* <tbody>
  {loading ? (
    <tr>
      <td colSpan="5">Loading watch items...</td>
    </tr>
  ) : error ? (
    <tr>
      <td colSpan="5">{error}</td>
    </tr>
  ) : watchItems.length > 0 ? (
    watchItems.map((item) => (
      <tr key={item.id}>
        <td>{item.title}</td>
        <td>{item.type}</td>
        <td>{item.status}</td>
        <td>{item.rating || 'Not Rated'}</td>
        <td>
          <button
            onClick={() => {
              setPreferenceCookie('lastViewedItem', item.title)
              navigate(`/watch/${item.id}?page=${currentPage}`)
            }}
          >
            View
          </button>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="5">No items found</td>
    </tr>
  )}
</tbody> */}
      </table>

      </div>

      <div className="watchlist-footer">
        <div className="page-controls">
          <button onClick={goToPreviousPage} disabled={currentPage === 1}>
            &lt;
          </button>

          <span>
            Page {totalPages === 0 ? 0 : currentPage}/{totalPages}
          </span>

          <button
            onClick={goToNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            &gt;
          </button>
        </div>

        <button
          className="add-btn"
          onClick={() => {
            setPreferenceCookie('lastAction', 'Opened Add Form')
            navigate(`/add?page=${currentPage}`)
          }}
        >
          ADD
        </button>
      </div>
    </div>
    </div>
    </div>
  )
}

export default WatchListPage