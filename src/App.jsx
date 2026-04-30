import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import WatchListPage from './pages/WatchListPage'
import WatchDetailPage from './pages/WatchDetailPage'
import WatchFormPage from './pages/WatchFormPage'
import { WatchProvider } from './context/WatchContext'
import StatisticsPage from './pages/StatisticsPage'
import LiveDemoPage from './pages/LiveDemoPage'
import RealtimeDemoPage from './pages/RealtimeDemoPage'

function App() {
  return (
    <WatchProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/watchlist" element={<WatchListPage />} />
        <Route path="/watch/:id" element={<WatchDetailPage />} />
        <Route path="/add" element={<WatchFormPage />} />
        <Route path="/edit/:id" element={<WatchFormPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/live-demo" element={<LiveDemoPage />} />
        <Route path="/realtime-demo" element={<RealtimeDemoPage />} />
      </Routes>
    </BrowserRouter>
    </WatchProvider>
  )
}

export default App