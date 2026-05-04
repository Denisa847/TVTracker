import { useEffect, useMemo, useState } from 'react'
import './RealtimeDemoPage.css'
import heroImg from '../assets/hero.png'
import { useNavigate } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'
import { useAuth } from '../context/AuthContext'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1']

const getName = (field) =>
  typeof field === 'string' ? field : field?.name

function RealtimeDemoPage() {
  const navigate = useNavigate()
  const { hasPermission } = useAuth()
 
  const API_URL =import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:${import.meta.env.VITE_API_PORT}/api`
  const {
    watchItems,
    isOnline,
    pendingOperations,
    loading,
    error,
    fetchWatchItems,
    fetchAllWatchItems,
    deleteItem,
  } = useWatch()

  const [allItems, setAllItems] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const [generatorRunning, setGeneratorRunning] = useState(false)
  const [tablePage, setTablePage] = useState(1)
const itemsPerPage = 5

const reversedItems = [...allItems].reverse()
const tableTotalPages = Math.max(1, Math.ceil(reversedItems.length / itemsPerPage))

const paginatedItems = reversedItems.slice(
  (tablePage - 1) * itemsPerPage,
  tablePage * itemsPerPage
)

useEffect(() => {
  if (tablePage > tableTotalPages) {
    setTablePage(tableTotalPages)
  }
}, [tablePage, tableTotalPages])

  useEffect(() => {
    fetchWatchItems(1)
  }, [fetchWatchItems])

  useEffect(() => {
  loadGeneratorStatus()
}, [])

  useEffect(() => {
  async function loadAllItems() {
    try {
      const data = await fetchAllWatchItems()
      setAllItems(data)

      if (data.length > 0) {
        setSelectedItem((prev) => prev || data[data.length - 1])
      }
    } catch (err) {
      console.error(err)
    }
  }

  loadAllItems()
}, [fetchAllWatchItems])

useEffect(() => {
  async function reloadAll() {
    try {
      const data = await fetchAllWatchItems()
      setAllItems(data)

      setSelectedItem((prevSelected) => {
        if (!prevSelected) {
          return data.length > 0 ? data[data.length - 1] : null
        }

        const refreshedSelectedItem = data.find(
          (item) => String(item.id) === String(prevSelected.id)
        )

        return refreshedSelectedItem || (data.length > 0 ? data[data.length - 1] : null)
      })
    } catch (err) {
      console.error(err)
    }
  }

  reloadAll()
}, [watchItems, fetchAllWatchItems])

  const statusData = useMemo(() => {
    const counts = {
      Watched: 0,
      Watching: 0,
      'Not Watched': 0,
    }

    allItems.forEach((item) => {
      const statusName = getName(item.status)

if (counts[statusName] !== undefined) {
  counts[statusName] += 1
}
    })

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }))
  }, [allItems])

  const genreData = useMemo(() => {
  const counts = {}

  allItems.forEach((item) => {
    if (!item.genre) return

    const genreName = getName(item.genre)
    if (!genreName) return
    
    genreName
  .split(/[\/,]/)
      .map((genre) => genre.trim())
      .filter(Boolean)
      .forEach((genre) => {
        counts[genre] = (counts[genre] || 0) + 1
      })
  })

  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
  }))
}, [allItems])

const loadGeneratorStatus = async () => {
  try {
    const response = await fetch(`${API_URL}/realtime-generator/status`)
    const data = await response.json()
    setGeneratorRunning(data.running)
  } catch (err) {
    console.error(err)
  }
}

const handleStartGenerator = async () => {
  // try {
  //   const response = await fetch(`${API_URL}/realtime-generator/start`, {
  //     method: 'POST',
  //   })

  //   if (!response.ok) {
  //     throw new Error('Failed to start generator')
  //   }

  //   //setGeneratorRunning(true)
  //   await loadGeneratorStatus()
  // } catch (err) {
  //   console.error(err)
  // }

   try {
    const response = await fetch(`${API_URL}/realtime-generator/start`, {
      method: 'POST',
    })

    if (!response.ok) {
      throw new Error('Failed to start generator')
    }

    setGeneratorRunning(true)
  } catch (err) {
    console.error(err)
  }
}

const handleStopGenerator = async () => {
  // try {
  //   const response = await fetch(`${API_URL}/realtime-generator/stop`, {
  //     method: 'POST',
  //   })

  //   if (!response.ok) {
  //     throw new Error('Failed to stop generator')
  //   }

  //   // setGeneratorRunning(false)
  //   await loadGeneratorStatus()
  // } catch (err) {
  //   console.error(err)
  // }

  try {
    setGeneratorRunning(false)

    const response = await fetch(`${API_URL}/realtime-generator/stop`, {
      method: 'POST',
    })

    if (!response.ok) {
      await loadGeneratorStatus()
      throw new Error('Failed to stop generator')
    }
  } catch (err) {
    console.error(err)
  }
}
  

  const handleSelectItem = (item) => {
    setSelectedItem(item)
  }

  const handleDelete = async (id) => {
    try {
      await deleteItem(id)

      const updated = await fetchAllWatchItems()
      setAllItems(updated)

      if (updated.length > 0) {
          setSelectedItem(updated[updated.length - 1])
      } else {
        setSelectedItem(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

 return (
  <div
    className="realtime-demo-page"
    style={{ backgroundImage: `url(${heroImg})` }}
  >
    <div className="realtime-demo-overlay">
      <h1 className="realtime-demo-title">Statistics Demo</h1>

      <div className="realtime-demo-status">
        <strong>Status:</strong> {isOnline ? 'Online' : 'Offline'}
        {' | '}
        <strong>Generator:</strong> {generatorRunning ? 'Running' : 'Stopped'}
      </div>

      
      <div className="realtime-demo-controls">
        {hasPermission('generator') && (
        <>
        <button onClick={handleStartGenerator} disabled={generatorRunning}>
          Start Fake Generator
        </button>

        <button onClick={handleStopGenerator} disabled={!generatorRunning}>
          Stop Fake Generator
        </button>
        </>)}

        <button onClick={() => navigate('/watchlist')}>
    Back to Home
  </button>
      </div>

      {error && <p className="realtime-message">{error}</p>}
      {loading && <p className="realtime-message">Loading...</p>}

      <div className="realtime-top-layout">
        <div className="realtime-card">
          <h2>Master Table</h2>

          <div className="realtime-table-wrapper">
            <table className="realtime-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allItems.length > 0 ? (
                  paginatedItems.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className={selectedItem?.id === item.id ? 'selected-row' : ''}
                    >
                      <td>{item.title}</td>
                      <td>{getName(item.type)}</td>
                      <td>{getName(item.status)}</td>
                      <td>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/edit/${item.id}?returnTo=/realtime-demo`)
                          }}
                        >
                          Edit
                        </button>{' '}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(item.id)
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="realtime-empty">
                      No items found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="realtime-pagination">
            <button
              onClick={() => setTablePage((prev) => Math.max(prev - 1, 1))}
              disabled={tablePage === 1}
            >
              Prev
            </button>

            <span>
              Page {tablePage} / {tableTotalPages}
            </span>

            <button
              onClick={() =>
                setTablePage((prev) => Math.min(prev + 1, tableTotalPages))
              }
              disabled={tablePage === tableTotalPages}
            >
              Next
            </button>
          </div>

          <div className="realtime-add-wrapper">
            <button
              className="realtime-add-btn"
              onClick={() => navigate('/add?returnTo=/realtime-demo')}
            >
              Add Item
            </button>
          </div>
        </div>

        <div className="realtime-card">
          <h2>Detail View</h2>

          {selectedItem ? (
            <div className="realtime-detail">
              <p><strong>Title:</strong> {selectedItem.title}</p>
              <p><strong>Type:</strong> {getName(selectedItem.type)}</p>
              <p><strong>Status:</strong> {getName(selectedItem.status)}</p>
              <p><strong>Rating:</strong> {selectedItem.rating || 'Not Rated'}</p>
              <p><strong>Genre:</strong> {getName(selectedItem.genre) || 'N/A'}</p>

              {getName(selectedItem.type) === 'Series' && (
                <p><strong>Seasons:</strong> {selectedItem.seasons || 'N/A'}</p>
              )}

              {getName(selectedItem.type) === 'Movie' && (
                <p><strong>Duration:</strong> {selectedItem.duration || 'N/A'} min</p>
              )}

              <p><strong>Description:</strong> {selectedItem.description || 'No description'}</p>
            </div>
          ) : (
            <p className="realtime-empty">Select an item from the table.</p>
          )}
        </div>
      </div>

      <div className="realtime-charts-layout">
        <div className="realtime-card">
          <h2>Status Chart</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={100} label>
                {statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="realtime-card">
          <h2>Genre Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={genreData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" interval={0} height={70} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
)
}

export default RealtimeDemoPage