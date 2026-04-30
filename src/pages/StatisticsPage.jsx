import { useMemo } from 'react'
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
import './StatisticsPage.css'
import heroImg from '../assets/hero.png'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1']

function StatisticsPage() {
  const navigate = useNavigate()
  const { watchItems } = useWatch()

  const statusData = useMemo(() => {
    const counts = {
      Watched: 0,
      Watching: 0,
      'Not Watched': 0,
    }

    watchItems.forEach((item) => {
      if (counts[item.status] !== undefined) {
        counts[item.status] += 1
      }
    })

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }))
  }, [watchItems])

  const genreData = useMemo(() => {
  const counts = {}

  watchItems.forEach((item) => {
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
}, [watchItems])

  return (
    <div
      className="statistics-page"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <h1 className="statistics-title">Statistics</h1>

      <div className="statistics-layout">
        <div className="statistics-card">
          <h2>Status Distribution</h2>

          <div className="statistics-content">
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
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <table className="statistics-table">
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
        </div>

        <div className="statistics-card">
          <h2>Genre Distribution</h2>

          <div className="statistics-content">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={genreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table className="statistics-table">
              <tbody>
                {genreData.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="statistics-actions">
        <button onClick={() => navigate('/watchlist')}>Back to WatchList</button>
      </div>
    </div>
  )
}

export default StatisticsPage