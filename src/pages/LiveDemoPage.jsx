// import { useEffect, useMemo, useRef, useState} from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useWatch } from '../context/WatchContext'
// import {
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   Tooltip,
//   Legend,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
// } from 'recharts'
// import './LiveDemoPage.css'
// import heroImg from '../assets/hero.png'

// const COLORS = ['#8884d8', '#7ed2e0', '#dfdc1a', '#ff8042', '#8dd1e1']

// function LiveDemoPage() {
//   const navigate = useNavigate()
//   const { watchItems, deleteItem, addItem } = useWatch()

//   const [isAutoAdding, setIsAutoAdding] = useState(false)
//   const intervalRef = useRef(null)

//   const [currentPage, setCurrentPage] = useState(1)
// const itemsPerPage = 4

//   const statusData = useMemo(() => {
//     const counts = {
//       Watched: 0,
//       Watching: 0,
//       'Not Watched': 0,
//     }

//     watchItems.forEach((item) => {
//       if (counts[item.status] !== undefined) {
//         counts[item.status] += 1
//       }
//     })



//     return Object.entries(counts).map(([name, value]) => ({
//       name,
//       value,
//     }))
//   }, [watchItems])

//   const genreData = useMemo(() => {
//     const counts = {}

//     watchItems.forEach((item) => {
//       if (!item.genre) return

//       item.genre
//         .split(/[\/,]/)
//         .map((genre) => genre.trim())
//         .filter(Boolean)
//         .forEach((genre) => {
//           counts[genre] = (counts[genre] || 0) + 1
//         })
//     })

//     return Object.entries(counts).map(([name, value]) => ({
//       name,
//       value,
//     }))
//   }, [watchItems])

//   const totalPages = Math.ceil(watchItems.length / itemsPerPage)

// const paginatedItems = watchItems.slice(
//   (currentPage - 1) * itemsPerPage,
//   currentPage * itemsPerPage
// )

//   const handleAddRandomItem = () => {
//   const titles = [
//     'Breaking Bad',
//     'Friends',
//     'Interstellar',
//     'The Office',
//     'Dark',
//     'The Matrix',
//   ]

//   const types = ['Movie', 'Series']
//   const statuses = ['Watched', 'Watching', 'Not Watched']
//   const ratings = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐']
//   const genres = [
//     'Drama',
//     'Comedy',
//     'Sci-Fi',
//     'Crime / Drama',
//     'Thriller',
//     'Mystery',
//     'Action',
//   ]

//   const randomItem = {
//     id: Date.now(),
//     title: titles[Math.floor(Math.random() * titles.length)],
//     type: types[Math.floor(Math.random() * types.length)],
//     status: statuses[Math.floor(Math.random() * statuses.length)],
//     rating: ratings[Math.floor(Math.random() * ratings.length)],
//     genre: genres[Math.floor(Math.random() * genres.length)],
//   }

//   addItem(randomItem)
// }

// const handleToggleAutoAdd = () => {
//     if (isAutoAdding) {
//       clearInterval(intervalRef.current)
//       intervalRef.current = null
//       setIsAutoAdding(false)
//     } else {
//       handleAddRandomItem()
//       intervalRef.current = setInterval(() => {
//         handleAddRandomItem()
//       }, 1500) // adds every 2 seconds
//       setIsAutoAdding(true)
//     }
//   }

//     useEffect(() => {
//     return () => {
//       if (intervalRef.current) {
//         clearInterval(intervalRef.current)
//       }
//     }
//   }, [])

//  return (
//   <div
//     className="live-demo-page"
//     style={{ backgroundImage: `url(${heroImg})` }}
//   >
//     <h1 className="live-demo-title">Master Table + Live Statistics</h1>

//     <div className="live-demo-layout">
//       <div className="live-demo-card">
//         <div className="live-demo-header-row">
//           <h2>Master Table</h2>
//           <button
//               onClick={handleToggleAutoAdd}
//             >
//               {isAutoAdding ? 'Stop Adding' : 'Start Adding'}
//           </button>
//         </div>


//         <div className="table-wrapper">
//         <table className="master-table">
//           <thead>
//             <tr>
//               <th>Title</th>
//               <th>Type</th>
//               <th>Status</th>
//               <th>Rating</th>
//               <th>Genre</th>
//               <th>Actions</th>
//             </tr>
//           </thead>

//           <tbody>
//             {watchItems.length > 0 ? (
//               paginatedItems.map((item) => (
//                 <tr key={item.id}>
//                   <td>{item.title}</td>
//                   <td>{item.type}</td>
//                   <td>{item.status}</td>
//                   <td>{item.rating || 'Not Rated'}</td>
//                   <td>{item.genre || '-'}</td>
//                   <td>
//                     <div className="action-buttons">
//                       <button
//                         type="button"
//                         onClick={() =>
//                           navigate(`/edit/${item.id}?returnTo=/live-demo`)
//                         }
//                       >
//                         Edit
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => deleteItem(item.id)}
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="6">No items found</td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//         </div>

//        <div className="table-footer">
//   <div className="table-pagination">
//     <button
//       className="page-btn"
//       onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//       disabled={currentPage === 1}
//     >
//       &lt;
//     </button>

//     <span className="page-indicator">
//       Page {totalPages === 0 ? 0 : currentPage}/{totalPages}
//     </span>

//     <button
//       className="page-btn"
//       onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
//       disabled={currentPage === totalPages || totalPages === 0}
//     >
//       &gt;
//     </button>
//   </div>
// </div>



//       </div>

//       <div className="live-demo-right">
//         <div className="live-demo-card">
//           <h2>Status Distribution</h2>

//           <div className="stats-pair">
//             <div className="chart-box">
//               <ResponsiveContainer width="100%" height={300}>
//                 <PieChart>
//                   <Pie
//                     data={statusData}
//                     dataKey="value"
//                     nameKey="name"
//                     cx="50%"
//                     cy="50%"
//                     outerRadius={100}
//                     label
//                   >
//                     {statusData.map((entry, index) => (
//                       <Cell
//                         key={entry.name}
//                         fill={COLORS[index % COLORS.length]}
//                       />
//                     ))}
//                   </Pie>
//                   <Tooltip />
//                   <Legend />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>

//             <table className="stats-table">
//               <tbody>
//                 {statusData.map((item) => (
//                   <tr key={item.name}>
//                     <td>{item.name}</td>
//                     <td>{item.value}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>

//     {/* MOVE THIS HERE */}
//     <div className="live-demo-card genre-card">
//       <h2>Genre Distribution</h2>

//       <div className="genre-layout">
//         <div className="genre-chart-box">
//           <ResponsiveContainer width="100%" height={350}>
//             <BarChart data={genreData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis
//                 dataKey="name"
//                 angle={-20}
//                 textAnchor="end"
//                 interval={0}
//                 height={70}
//               />
//               <YAxis allowDecimals={false} />
//               <Tooltip />
//               <Bar dataKey="value" fill="#8884d8" />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>

//         <table className="stats-table">
//           <tbody>
//             {genreData.length > 0 ? (
//               genreData.map((item) => (
//                 <tr key={item.name}>
//                   <td>{item.name}</td>
//                   <td>{item.value}</td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="2">No genre data yet</td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>

//     <div className="live-demo-actions">
//       <button onClick={() => navigate('/watchlist')}>
//         Back to WatchList
//       </button>
//     </div>
//   </div>
// )
// }

// export default LiveDemoPage
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWatch } from '../context/WatchContext'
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
import './LiveDemoPage.css'
import heroImg from '../assets/hero.png'

const COLORS = ['#8884d8', '#7ed2e0', '#dfdc1a', '#ff8042', '#8dd1e1']

function LiveDemoPage() {
  const navigate = useNavigate()

  const {
    watchItems,
    currentPage,
    totalPages,
    loading,
    error,
    fetchWatchItems,
    fetchAllWatchItems,
    deleteItem,
    addItem,
  } = useWatch()

  const [allItems, setAllItems] = useState([])
  const [chartsLoading, setChartsLoading] = useState(false)
  const [chartsError, setChartsError] = useState('')
  const [isAutoAdding, setIsAutoAdding] = useState(false)

  const intervalRef = useRef(null)

  useEffect(() => {
    fetchWatchItems(currentPage)
  }, [currentPage, fetchWatchItems])

  useEffect(() => {
    async function loadAllItems() {
      try {
        setChartsLoading(true)
        setChartsError('')
        const data = await fetchAllWatchItems()
        setAllItems(data)
      } catch (err) {
        setChartsError(err.message || 'Failed to load chart data')
      } finally {
        setChartsLoading(false)
      }
    }

    loadAllItems()
  }, [fetchAllWatchItems])

  const reloadAllItems = async () => {
    try {
      setChartsError('')
      const data = await fetchAllWatchItems()
      setAllItems(data)
    } catch (err) {
      setChartsError(err.message || 'Failed to load chart data')
    }
  }

  const statusData = useMemo(() => {
    const counts = {
      Watched: 0,
      Watching: 0,
      'Not Watched': 0,
    }

    allItems.forEach((item) => {
      if (counts[item.status] !== undefined) {
        counts[item.status] += 1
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

      item.genre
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

  const handleAddRandomItem = async () => {
    const titles = [
      'Breaking Bad',
      'Friends',
      'Interstellar',
      'The Office',
      'Dark',
      'The Matrix',
    ]

    const types = ['Movie', 'Series']
    const statuses = ['Watched', 'Watching', 'Not Watched']
    const ratings = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐']
    const genres = [
      'Drama',
      'Comedy',
      'Sci-Fi',
      'Crime / Drama',
      'Thriller',
      'Mystery',
      'Action',
    ]

    const randomType = types[Math.floor(Math.random() * types.length)]

    const randomItem = {
      title: titles[Math.floor(Math.random() * titles.length)],
      type: randomType,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      rating: ratings[Math.floor(Math.random() * ratings.length)],
      genre: genres[Math.floor(Math.random() * genres.length)],
      description: 'Randomly added item',
      ...(randomType === 'Series' ? { seasons: 1 } : { duration: 120 }),
    }

    try {
      await addItem(randomItem)
      await reloadAllItems()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteItem(id)
      await reloadAllItems()
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggleAutoAdd = () => {
    if (isAutoAdding) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
      setIsAutoAdding(false)
    } else {
      handleAddRandomItem()
      intervalRef.current = setInterval(() => {
        handleAddRandomItem()
      }, 1500)
      setIsAutoAdding(true)
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      fetchWatchItems(currentPage - 1)
    }
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      fetchWatchItems(currentPage + 1)
    }
  }

  return (
    <div
      className="live-demo-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <h1 className="live-demo-title">Master Table + Live Statistics</h1>

      <div className="live-demo-layout">
        <div className="live-demo-card">
          <div className="live-demo-header-row">
            <h2>Master Table</h2>
            <button onClick={handleToggleAutoAdd}>
              {isAutoAdding ? 'Stop Adding' : 'Start Adding'}
            </button>
          </div>

          <div className="table-wrapper">
            <table className="master-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Genre</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading items...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="6">{error}</td>
                  </tr>
                ) : watchItems.length > 0 ? (
                  watchItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>{item.type}</td>
                      <td>{item.status}</td>
                      <td>{item.rating || 'Not Rated'}</td>
                      <td>{item.genre || '-'}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/edit/${item.id}?returnTo=/live-demo`)
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">No items found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            <div className="table-pagination">
              <button
                className="page-btn"
                onClick={goToPreviousPage}
                disabled={currentPage === 1 || loading}
              >
                &lt;
              </button>

              <span className="page-indicator">
                Page {totalPages === 0 ? 0 : currentPage}/{totalPages}
              </span>

              <button
                className="page-btn"
                onClick={goToNextPage}
                disabled={currentPage === totalPages || totalPages === 0 || loading}
              >
                &gt;
              </button>
            </div>
          </div>
        </div>

        <div className="live-demo-right">
          <div className="live-demo-card">
            <h2>Status Distribution</h2>

            {chartsLoading ? (
              <p>Loading chart data...</p>
            ) : chartsError ? (
              <p>{chartsError}</p>
            ) : (
              <div className="stats-pair">
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <table className="stats-table">
                  <tbody>
                    {statusData.map((item) => (
                      <tr key={item.name}>
                        <td>{item.name}</td>
                        <td>{item.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="live-demo-card genre-card">
        <h2>Genre Distribution</h2>

        {chartsLoading ? (
          <p>Loading chart data...</p>
        ) : chartsError ? (
          <p>{chartsError}</p>
        ) : (
          <div className="genre-layout">
            <div className="genre-chart-box">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={genreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                    height={70}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table className="stats-table">
              <tbody>
                {genreData.length > 0 ? (
                  genreData.map((item) => (
                    <tr key={item.name}>
                      <td>{item.name}</td>
                      <td>{item.value}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2">No genre data yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="live-demo-actions">
        <button onClick={() => navigate('/watchlist')}>
          Back to WatchList
        </button>
      </div>
    </div>
  )
}

export default LiveDemoPage