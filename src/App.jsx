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
import { AuthProvider } from './context/AuthContext'
import ChatPage from './pages/ChatPage'
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import AuthenticatorSetupPage from './pages/AuthenticatorSetupPage'
// function App() {
//   return (
//      <AuthProvider>
//     <WatchProvider>
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<HomePage />} />
//         <Route path="/login" element={<LoginPage />} />
//         <Route path="/register" element={<RegisterPage />} />
//         <Route path="/watchlist" element={ <ProtectedRoute><WatchListPage /></ProtectedRoute>} />
//         <Route path="/watch/:id" element={<ProtectedRoute><WatchDetailPage /></ProtectedRoute>} />
//         <Route path="/add" element={<ProtectedRoute><WatchFormPage /></ProtectedRoute>} />
//         <Route path="/edit/:id" element={<ProtectedRoute><WatchFormPage /></ProtectedRoute>}/>
//         <Route path="/statistics" element={<ProtectedRoute><StatisticsPage /></ProtectedRoute>} />
//         <Route path="/live-demo" element={<ProtectedRoute><LiveDemoPage /></ProtectedRoute>} />
//         <Route path="/realtime-demo" element={<ProtectedRoute><RealtimeDemoPage /></ProtectedRoute>} />
//         <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
//       </Routes>
//     </BrowserRouter>
//     </WatchProvider>
//     </AuthProvider>
//   )
// }

function ProtectedWatchPage({ children }) {
  return (
    <ProtectedRoute>
      <WatchProvider>
        {children}
      </WatchProvider>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/watchlist"
            element={
              <ProtectedWatchPage>
                <WatchListPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/watch/:id"
            element={
              <ProtectedWatchPage>
                <WatchDetailPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/add"
            element={
              <ProtectedWatchPage>
                <WatchFormPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/edit/:id"
            element={
              <ProtectedWatchPage>
                <WatchFormPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/statistics"
            element={
              <ProtectedWatchPage>
                <StatisticsPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/live-demo"
            element={
              <ProtectedWatchPage>
                <LiveDemoPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/realtime-demo"
            element={
              <ProtectedWatchPage>
                <RealtimeDemoPage />
              </ProtectedWatchPage>
            }
          />

          <Route
            path="/chat"
            element={
              <ProtectedWatchPage>
                <ChatPage />
              </ProtectedWatchPage>
            }
          />

          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/authenticator-setup" element={<AuthenticatorSetupPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App