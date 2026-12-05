import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import PrivateRoute from './components/PrivateRoute'
import AppLayout from './layouts/AppLayout'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Cases from './pages/Cases'
import CaseDetail from './pages/CaseDetail'
import Hearings from './pages/Hearings'
import Documents from './pages/Documents'
import AISummary from './pages/AISummary'
import AuditTrail from './pages/AuditTrail'
import Users from './pages/Users'
import Profile from './pages/Profile'

function ThemedToaster() {
  const { isDark } = useTheme()
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: isDark ? {
          background: '#1e293b',
          color: '#e2e8f0',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          fontWeight: 500,
          fontSize: '13px',
          borderRadius: '12px',
        } : {
          background: '#ffffff',
          color: '#0f172a',
          border: '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          fontWeight: 500,
          fontSize: '13px',
          borderRadius: '12px',
        },
        success: {
          iconTheme: { primary: '#10b981', secondary: isDark ? '#1e293b' : '#ffffff' },
        },
        error: {
          iconTheme: { primary: '#f87171', secondary: isDark ? '#1e293b' : '#ffffff' },
        },
      }}
    />
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ThemedToaster />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/cases" element={<Cases />} />
              <Route path="/cases/:id" element={<CaseDetail />} />
              <Route path="/hearings" element={<Hearings />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/documents/:id/summary" element={<AISummary />} />
              <Route path="/audit-trail" element={<AuditTrail />} />
              <Route path="/users" element={<Users />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
