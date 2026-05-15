import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'
import './WatchlistPage.css'
import heroImg from '../assets/hero.png'
import { getPreferenceCookie, setPreferenceCookie } from '../utils/cookies'
import { useAuth } from '../context/AuthContext'

const API_URL =
  import.meta.env.VITE_API_URL ||
  `https://${window.location.hostname}:${import.meta.env.VITE_API_PORT}/api`

function WatchListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filterType, setFilterType] = useState('')
const [filterStatus, setFilterStatus] = useState('')
const [filteredItems, setFilteredItems] = useState(null)
const [filterGenre, setFilterGenre] = useState('')
const { user,hasPermission, logout } = useAuth()

  const {
    watchItems,
    totalPages,
    loading,
    error,
    isOnline,
    fetchWatchItems,
  } = useWatch()

   const currentPage = Number(searchParams.get('page')) || 1

   const itemsPerPage = 4
const displayItems = filteredItems || watchItems
const filteredTotalPages = Math.ceil(displayItems.length / itemsPerPage) || 1
const pageTotal = filteredItems ? filteredTotalPages : totalPages

const visibleItems = filteredItems
  ? displayItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  : displayItems
  
  useEffect(() => {
    fetchWatchItems(currentPage)
  }, [currentPage, fetchWatchItems])


  useEffect(() => {
    setPreferenceCookie('lastVisitedPage', `/watchlist?page=${currentPage}`)

    const visits = Number(getPreferenceCookie('watchlistVisits')) || 0
    setPreferenceCookie('watchlistVisits', visits + 1)
  }, [currentPage])

  useEffect(() => {
    if (pageTotal > 0 && currentPage > pageTotal) {
      setSearchParams({ page: String(pageTotal) })
    }

    if (pageTotal === 0 && currentPage !== 1) {
      setSearchParams({ page: '1' })
    }
  }, [currentPage, pageTotal, setSearchParams])

  // const startIndex = (currentPage - 1) * itemsPerPage
  // const endIndex = startIndex + itemsPerPage
  // const currentItems = watchItems.slice(startIndex, endIndex)

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setSearchParams({ page: String(currentPage - 1) })
    }
  }

  const goToNextPage = () => {
    if (currentPage < pageTotal) {
      setSearchParams({ page: String(currentPage + 1) })
    }
  }

  const handleLogout = () => {
  logout()
  navigate('/login')
}

  const handleFilter = async () => {
  const params = new URLSearchParams()

  if (filterType) params.append('type', filterType)
  if (filterStatus) params.append('status', filterStatus)
  if (filterGenre) params.append('genre', filterGenre)

  const response = await fetch(
  `${API_URL}/watch-items/filter/search?${params.toString()}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    }
  }
)
  if (!response.ok) {
  const errorData = await response.json().catch(() => ({}))
  setFilteredItems([])
  return
}

const data = await response.json()
setFilteredItems(data.data)
setSearchParams({ page: '1' })
}

const handleClearFilter = () => {
  setFilterType('')
  setFilterStatus('')
  setFilterGenre('')
  setFilteredItems(null)
}

  return (
    <div
      className="watchlist-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >

      <div className="watchlist-overlay">
    <div className="watchlist-container">
      <div className="watchlist-header">
        <div className="top-user-actions">
    <div className="user-badge">
      <span className="user-avatar">
        {user?.username?.charAt(0).toUpperCase()}
      </span>

      <div className="user-info">
        <span className="user-name">{user?.username}</span>
        <span className="user-role">{user?.role || 'User'}</span>
      </div>
    </div>

    <button className="logout-btn" onClick={handleLogout}>
      LOGOUT
    </button>
  </div>

      <h1 className="watchlist-title">My WatchList  </h1>
      {/* <button className="stats-top-btn" onClick={() => navigate('/live-demo')}>
         LIVE DEMO
         </button> */}

      <button className="stats-top-btn" onClick={() => navigate('/chat')}>
        CHAT
      </button>


        <button className="stats-top-btn" onClick={() => navigate('/realtime-demo')}>
      STATISTICS DEMO
    </button>
      </div>

      {!isOnline && (
  <p style={{ color: 'white', textAlign: 'center', marginBottom: '10px' }}>
    Showing offline data
  </p>
)}
      <div className="filter-bar">
  <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
  <option value="">All Types</option>
  <option value="Movie">Movie</option>
  <option value="Series">Series</option>
</select>

<select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
  <option value="">All Statuses</option>
  <option value="Not Watched">Not Watched</option>
  <option value="Watching">Watching</option>
  <option value="Watched">Watched</option>
</select>

<input
  type="text"
  placeholder="Genre"
  value={filterGenre}
  onChange={(e) => setFilterGenre(e.target.value)}
/>

<button onClick={handleFilter}>Filter</button>
<button onClick={handleClearFilter}>Clear</button>

</div>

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
  ) :visibleItems.length > 0 ? (
  visibleItems.map((item) =>  (
      <tr key={item.id}>
        <td>{item.title} {item.offline && '(offline)'}</td>
        <td>{typeof item.type === 'string' ? item.type : item.type?.name}</td>
<td>{typeof item.status === 'string' ? item.status : item.status?.name}</td>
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
            Page {pageTotal === 0 ? 0 : currentPage}/{pageTotal}
          </span>

          <button
            onClick={goToNextPage}
            disabled={currentPage === pageTotal || pageTotal=== 0}
          >
            &gt;
          </button>
        </div>

        {hasPermission('create') && (
        <button
          className="add-btn"
          onClick={() => {
            setPreferenceCookie('lastAction', 'Opened Add Form')
            navigate(`/add?page=${currentPage}`)
          }}
        >
          ADD
        </button>
        )}
      </div>
    </div>
        
    </div>
    </div>
  )
}

export default WatchListPage