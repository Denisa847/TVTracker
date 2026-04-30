import { useMemo } from 'react'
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
import './StatsPanel.css'

const STATUS_COLORS = ['#6c63ff', '#3aa6ff', '#b8b5ff']

function StatsPanel({ items }) {
  const statusData = useMemo(() => {
    const counts = {
      Watched: 0,
      Watching: 0,
      'Not Watched': 0,
    }

    items.forEach((item) => {
      const status = item.status || 'Not Watched'
      if (counts[status] !== undefined) {
        counts[status] += 1
      } else {
        counts[status] = 1
      }
    })

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)
  }, [items])

  const genreData = useMemo(() => {
    const counts = {}

    items.forEach((item) => {
      const rawGenre = item.genre?.trim()

      if (!rawGenre) return

      rawGenre
        .split(',')
        .map((genre) => genre.trim())
        .filter(Boolean)
        .forEach((genre) => {
          counts[genre] = (counts[genre] || 0) + 1
        })
    })

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [items])

  return (
    <aside className="stats-panel">
      <div className="stats-card">
        <h2>Status Distribution</h2>

        {statusData.length > 0 ? (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="stats-empty">No data available.</p>
        )}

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

      <div className="stats-card">
        <h2>Genre Distribution</h2>

        {genreData.length > 0 ? (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={genreData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="value" fill="#6c63ff" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="stats-empty">No data available.</p>
        )}

        <table className="stats-table">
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
    </aside>
  )
}

export default StatsPanel