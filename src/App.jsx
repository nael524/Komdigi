import { useState, useEffect, useCallback } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'
import OrderYpsim from './pages/OrderYpsim'
import OrderUniv from './pages/OrderUniv'
import Tentang from './pages/Tentang'
import Podcast from './pages/Podcast'
import Order from './pages/Order'
import PengajuanPodcast from './pages/PengajuanPodcast'
import komdigiLogo from './Logos/KOMDIGI LOGO.png'
import './App.css'
import './KomdigiLoader.css'

const LOADER_SESSION_KEY = 'kd_initial_loader_played'

function KomdigiLoader({ onFinish }) {
  const [isExiting, setIsExiting] = useState(false)
  const [progress, setProgress] = useState(0)

  const topWords = ['KREATIF', 'DIGITAL']

  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const duration = 3000
    const startTime = performance.now()
    let rafId

    const updateProgress = (now) => {
      const elapsed = now - startTime
      const rawRatio = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - rawRatio, 4)
      setProgress(Math.round(eased * 100))

      if (rawRatio < 1) {
        rafId = requestAnimationFrame(updateProgress)
      }
    }

    rafId = requestAnimationFrame(updateProgress)

    const exitTimer = setTimeout(() => {
      setIsExiting(true)
    }, 3150)

    const finishTimer = setTimeout(() => {
      document.body.style.overflow = originalOverflow
      if (onFinish) onFinish()
    }, 4100)

    return () => {
      document.body.style.overflow = originalOverflow
      cancelAnimationFrame(rafId)
      clearTimeout(exitTimer)
      clearTimeout(finishTimer)
    }
  }, [onFinish])

  return (
    <div
      className={`kd-loader-root ${isExiting ? 'is-exiting' : ''}`}
      role="status"
      aria-label="Memuat halaman KOMDIGI CreativeHub"
    >
      <div className="kd-curtain-top" />
      <div className="kd-curtain-bottom" />

      <div className="kd-grid-bg" />
      <div className="kd-noise-layer" />
      <div className="kd-geo-ring" aria-hidden="true" />
      <div className="kd-ambient-orb kd-orb-navy" />
      <div className="kd-ambient-orb kd-orb-spectrum" />

      <div className="kd-hud-frame" aria-hidden="true">
        <div className="kd-hud-row">
          <span className="kd-hud-badge">
            <i className="kd-hud-dot" />
            <span>PUSAT KREATIF</span>
          </span>
          <span className="kd-hud-meta">Indonesia — 2026</span>
        </div>

        <div className="kd-hud-crosshairs">
          <span className="kd-crosshair" />
          <span className="kd-crosshair" />
        </div>

        <div className="kd-hud-row">
          <span>YPSIM • ST BHINNEKA</span>
          <span className="kd-hud-spectrum-label">
            <i style={{ background: '#F21B1B' }} />
            <i style={{ background: '#F9A818' }} />
            <i style={{ background: '#0B8E36' }} />
            <i style={{ background: '#1D5BC0' }} />
          </span>
        </div>
      </div>

      <div className="kd-stage">
        <div className="kd-pill-tag">
          <span className="kd-pill-accent" />
          <span>KOMUNIKASI DIGITAL</span>
        </div>

        <div className="kd-mask">
          <p className="kd-sub-word">
            {topWords.map((word, wIdx) => (
              <span key={word} style={{ display: 'inline-flex' }}>
                {word.split('').map((char, cIdx) => {
                  const delay = 0.14 + (wIdx * 7 + cIdx) * 0.028
                  return (
                    <span
                      key={`${word}-${cIdx}`}
                      className="kd-sub-char"
                      style={{ animationDelay: `${delay}s` }}
                    >
                      {char}
                    </span>
                  )
                })}
              </span>
            ))}
          </p>
        </div>

        <div className="kd-divider-line" aria-hidden="true" />

        <div className="kd-logo-mask">
          <div className="kd-logo-stage">
            <img
              src={komdigiLogo}
              alt="KOMDIGI CreativeHub"
              className="kd-logo-img"
            />
            <div className="kd-logo-shimmer" aria-hidden="true" />
          </div>
        </div>

         
      </div>
    </div>
  )
}

/* Guard: Mencegah akses langsung dari address bar URL */
function InternalRouteGuard({ children }) {
  const location = useLocation()

  if (!location.state?.fromInternal) {
    return <Navigate to="/Tentang" replace />
  }

  return children
}

function DashboardRoutePage() {
  const navigate = useNavigate()

  const goToPortal = (path) => {
    navigate(path, { state: { fromInternal: true } })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <Dashboard
      onSelectYpsim={() => goToPortal('/OrderYpsim')}
      onSelectUstb={() => goToPortal('/OrderUniv')}
    />
  )
}

function AdminRoutePage() {
  const navigate = useNavigate()
  return (
    <Admin
      onBackToHome={() => {
        navigate('/Dashboard', { state: { fromInternal: true } })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    />
  )
}

function OrderYpsimRoutePage() {
  const navigate = useNavigate()
  return (
    <OrderYpsim
      onBackToDashboard={() => {
        navigate('/Dashboard', { state: { fromInternal: true } })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    />
  )
}

function OrderUnivRoutePage() {
  const navigate = useNavigate()
  return (
    <OrderUniv
      onBackToDashboard={() => {
        navigate('/Dashboard', { state: { fromInternal: true } })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    />
  )
}

function TentangRoutePage() {
  const navigate = useNavigate()
  return (
    <Tentang
      onBackToDashboard={() => {
        navigate('/Dashboard', { state: { fromInternal: true } })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    />
  )
}

/* Sinkronisasi navigasi manual (pushState dari Header/Footer) dengan React Router */
function RouterContent() {
  const navigate = useNavigate()

  useEffect(() => {
    const syncCustomNavigation = () => {
      const isInternal = Boolean(window.history.state?.fromInternal)
      navigate(window.location.pathname + window.location.search, {
        replace: true,
        state: { fromInternal: isInternal },
      })
    }
    window.addEventListener('popstate', syncCustomNavigation)
    return () => window.removeEventListener('popstate', syncCustomNavigation)
  }, [navigate])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/Dashboard" replace />} />
      <Route path="/Dashboard" element={<DashboardRoutePage />} />
      <Route path="/dashboard" element={<DashboardRoutePage />} />
      <Route path="/Podcast" element={<Podcast />} />
      <Route path="/PengajuanPodcast" element={<PengajuanPodcast />} />
      <Route path="/Order" element={<Order />} />

      {/* Portal Order Sekolah (YPSIM) */}
      <Route
        path="/OrderYpsim"
        element={
          <InternalRouteGuard>
            <OrderYpsimRoutePage />
          </InternalRouteGuard>
        }
      />
      <Route
        path="/orderypsim"
        element={
          <InternalRouteGuard>
            <OrderYpsimRoutePage />
          </InternalRouteGuard>
        }
      />

      {/* Portal Order Universitas (ST Bhinneka) */}
      <Route
        path="/OrderUniv"
        element={
          <InternalRouteGuard>
            <OrderUnivRoutePage />
          </InternalRouteGuard>
        }
      />
      <Route
        path="/orderuniv"
        element={
          <InternalRouteGuard>
            <OrderUnivRoutePage />
          </InternalRouteGuard>
        }
      />

      {/* Halaman Tentang */}
      <Route path="/Tentang" element={<TentangRoutePage />} />
      <Route path="/tentang" element={<TentangRoutePage />} />

      {/* Halaman Admin */}
      <Route
        path="/Admin"
        element={
          <InternalRouteGuard>
            <AdminRoutePage />
          </InternalRouteGuard>
        }
      />
      <Route
        path="/admin"
        element={
          <InternalRouteGuard>
            <AdminRoutePage />
          </InternalRouteGuard>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/Dashboard" replace />} />
    </Routes>
  )
}

function App() {
  // Hanya tampilkan loader 1 kali saat pertama kali membuka sesi browser
  const [loading, setLoading] = useState(() => {
    try {
      return sessionStorage.getItem(LOADER_SESSION_KEY) !== 'true'
    } catch {
      return true
    }
  })

  const handleFinishLoader = useCallback(() => {
    try {
      sessionStorage.setItem(LOADER_SESSION_KEY, 'true')
    } catch {
      // Abaikan jika storage dibatasi mode private
    }
    setLoading(false)
  }, [])

  return (
    <BrowserRouter>
      {loading && <KomdigiLoader onFinish={handleFinishLoader} />}
      <RouterContent />
    </BrowserRouter>
  )
}

export default App