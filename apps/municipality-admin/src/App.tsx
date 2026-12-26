import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/useStore'
import { api } from './services/api'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import TrashBins from './pages/TrashBins'
import Locations from './pages/Locations'
import Map from './pages/Map'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Login from './pages/Login'
import FireAlert from './components/FireAlert'

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useStore()
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

// Normalize role from old to new format
const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
  if (role === 'admin' || role === 'superuser') return 'superuser'
  if (role === 'user' || role === 'normaluser') return 'normaluser'
  if (role === 'operator') return 'operator'
  return 'normaluser' // default
}

// Role-based Route Protection
const RoleProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode
  allowedRoles: ('superuser' | 'normaluser' | 'operator')[]
}) => {
  const { user } = useStore()
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  // Normalize user role for backward compatibility
  const normalizedRole = normalizeRole(user.role)
  
  if (!allowedRoles.includes(normalizedRole)) {
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

function App() {
  const { setLocations, setTrashBins, theme } = useStore()

  // Initialize theme on app start
  useEffect(() => {
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  // Load initial data from backend (only once on mount)
  useEffect(() => {
    const load = async () => {
      try {
        const [locations, bins] = await Promise.all([
          api.getLocations(),
          api.getTrashBins()
        ])
        // Convert date strings to Date objects
        const formattedBins = bins.map((bin: any) => ({
          ...bin,
          lastEmptied: bin.lastEmptied ? new Date(bin.lastEmptied) : new Date(),
          nextEmptyDate: bin.nextEmptyDate ? new Date(bin.nextEmptyDate) : new Date()
        }))
        // Replace all data instead of adding to prevent duplicates
        setLocations(locations)
        setTrashBins(formattedBins)
      } catch (err) {
        console.error('Failed to load initial data', err)
      }
    }
    load()
    // Empty dependency array - only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-persian">
      <FireAlert />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          {/* Trash bins: superuser and normaluser can access */}
          <Route path="trash-bins" element={<RoleProtectedRoute allowedRoles={['superuser', 'normaluser']}><TrashBins /></RoleProtectedRoute>} />
          {/* Locations: all roles can access */}
          <Route path="locations" element={<Locations />} />
          {/* Map: superuser and normaluser can access */}
          <Route path="map" element={<RoleProtectedRoute allowedRoles={['superuser', 'normaluser']}><Map /></RoleProtectedRoute>} />
          {/* Reports: superuser and normaluser can access */}
          <Route path="reports" element={<RoleProtectedRoute allowedRoles={['superuser', 'normaluser']}><Reports /></RoleProtectedRoute>} />
          {/* Settings: superuser and normaluser can access (but superuser sees more) */}
          <Route path="settings" element={<RoleProtectedRoute allowedRoles={['superuser', 'normaluser']}><Settings /></RoleProtectedRoute>} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
