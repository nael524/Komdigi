import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import komdigiLogo from '../Logos/KOMDIGI LOGO.png'
import logoYpsim from '../logos/yayasan.png'
import logoUstb from '../logos/ST BHINNEKA.png'
import '../styles/Header.css'

const NAV_ITEMS = [
  { label: 'Tentang', href: '/Tentang', id: 'tentang', isRoute: true },
  { label: 'Podcast', href: '/Podcast', id: 'podcast', isRoute: true },
  { label: 'Layanan', href: '#layanan', id: 'layanan' },
  { label: 'Digital Channels', href: '#channels', id: 'digital-channels' },
  { label: 'Media Center', href: '#media-center', id: 'media-center' },
  { label: 'Orderan', href: '/Order', id: 'lacak-order',isRoute : true },
  { label: 'Admin', href: '/Admin', id: 'admin', isRoute: true },
]

function Header({
  activeMenu = '',
  onSelectMenu,
  onNavigateAdmin,
  onNavigateTentang,
  ypsimPortalUrl = '/OrderYpsim',
  ustbPortalUrl = '/OrderUniv',
}) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [orderPickerOpen, setOrderPickerOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const isAnyOverlayOpen = mobileOpen || orderPickerOpen
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOrderPickerOpen(false)
        setMobileOpen(false)
      }
    }

    document.documentElement.style.overflow = isAnyOverlayOpen ? 'hidden' : ''
    document.body.style.overflow = isAnyOverlayOpen ? 'hidden' : ''

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen, orderPickerOpen])

  const navigateToRoute = (path, menuKey) => {
    if (onSelectMenu && menuKey) onSelectMenu(menuKey)
    if (window.location.pathname.toLowerCase() !== path.toLowerCase()) {
      window.history.pushState({ fromInternal: true }, '', path)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleGoDashboard = (e) => {
    e.preventDefault()
    setMobileOpen(false)
    setOrderPickerOpen(false)
    navigateToRoute('/Dashboard', 'beranda')
  }

  const handleNavClick = (e, item) => {
    setMobileOpen(false)

    if (item.id === 'tentang') {
      e.preventDefault()
      if (onNavigateTentang) return onNavigateTentang()
      return navigateToRoute('/Tentang', 'tentang')
    }
    if (item.id === 'lacak-order') {
      e.preventDefault()
      if (onNavigateTentang) return onNavigateTentang()
      return navigateToRoute('/Order', 'lacak-order')
    }
    if (item.id === 'podcast') {
      e.preventDefault()
      if (onNavigateTentang) return onNavigateTentang()
      return navigateToRoute('/Podcast', 'tentang')
    }

    if (item.id === 'admin') {
      e.preventDefault()
      if (onNavigateAdmin) return onNavigateAdmin()
      return navigateToRoute('/Admin', 'admin')
    }

    if (onSelectMenu) {
      e.preventDefault()
      return onSelectMenu(item.id)
    }

    const currentPath = window.location.pathname.toLowerCase()
    if (currentPath !== '/dashboard' && currentPath !== '/') {
      e.preventDefault()
      window.history.pushState({ fromInternal: true }, '', '/Dashboard')
      window.dispatchEvent(new PopStateEvent('popstate'))
      setTimeout(() => {
        document.querySelector(item.href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 150)
      return
    }

    const targetEl = document.querySelector(item.href)
    if (targetEl) {
      e.preventDefault()
      setTimeout(() => {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    }
  }

  const handleOrderClick = (e) => {
    e.preventDefault()
    setMobileOpen(false)
    setOrderPickerOpen(true)
  }

  // Masuk langsung ke /OrderYpsim atau /OrderUniv sesuai institusi yang dipilih
  const handleSelectInstitution = (institutionKey) => {
    setOrderPickerOpen(false)
    const targetPath = institutionKey === 'ypsim' ? ypsimPortalUrl : ustbPortalUrl
    navigateToRoute(targetPath, institutionKey)
  }

  const checkIsItemActive = (item) => {
    if (activeMenu === item.id) return true
    if (typeof window === 'undefined') return false
    const path = window.location.pathname.toLowerCase()
    return (item.id === 'admin' && path === '/admin') || (item.id === 'tentang' && path === '/tentang')
  }

  const mobilePopup = (
    <div className={`kd-mobile-portal ${mobileOpen ? 'is-open' : ''}`} aria-hidden={!mobileOpen}>
      <div className="kd-mobile-backdrop" onClick={() => setMobileOpen(false)} />

      <div className="kd-mobile-sheet" role="dialog" aria-modal="true" aria-label="Navigasi Mobile">
        <div className="kd-sheet-spectrum-bar" aria-hidden="true" />
        <div className="kd-sheet-ambient-orb" aria-hidden="true" />

        <div className="kd-sheet-head">
          <a href="/Dashboard" className="kd-sheet-brand" onClick={handleGoDashboard}>
            <img src={komdigiLogo} alt="KOMDIGI CreativeHub" className="kd-sheet-logo" />
          </a>

          <button
            type="button"
            className="kd-sheet-close"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <nav className="kd-sheet-body" aria-label="Menu Utama">
          <ul className="kd-sheet-list">
            {NAV_ITEMS.map((item, idx) => (
              <li key={item.id} className="kd-sheet-item" style={{ '--stagger-idx': idx }}>
                <a
                  href={item.href}
                  className={`kd-sheet-link ${checkIsItemActive(item) ? 'is-active' : ''}`}
                  onClick={(e) => handleNavClick(e, item)}
                >
                  <span>{item.label}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>

          <div className="kd-sheet-cta-wrap">
            <button type="button" className="kd-cta-btn kd-cta-btn-mobile" onClick={handleOrderClick}>
              <span>Ajukan Order</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  )

  const orderPickerModal = orderPickerOpen ? (
    <div
      className="kd-order-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kd-order-modal-title"
      onClick={() => setOrderPickerOpen(false)}
    >
      <div className="kd-order-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="kd-order-modal-spectrum" aria-hidden="true" />
        <div className="kd-order-modal-sheen" aria-hidden="true" />
        <div className="kd-order-modal-orb-1" aria-hidden="true" />
        <div className="kd-order-modal-orb-2" aria-hidden="true" />

        <div className="kd-order-modal-head">
          <div>
            <span className="kd-order-modal-kicker">CREATIVE PORTAL</span>
            <h2 id="kd-order-modal-title" className="kd-order-modal-title">
              Pilih Institusi
            </h2>
          </div>

          <button
            type="button"
            className="kd-order-modal-close"
            aria-label="Tutup"
            onClick={() => setOrderPickerOpen(false)}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="kd-order-choices-grid">
          {/* Pilihan 1 -> Masuk ke /OrderYpsim */}
          <button
            type="button"
            className="kd-order-choice-btn is-ypsim"
            onClick={() => handleSelectInstitution('ypsim')}
          >
            <div className="kd-choice-top">
              <div className="kd-choice-logo-box">
                <img src={logoYpsim} alt="Logo YPSIM" />
              </div>
            </div>

            <div className="kd-choice-body">
              <span className="kd-choice-tag">SCHOOL</span>
              <h3 className="kd-choice-title">Perguruan Sultan Iskandar Muda</h3>
            </div>

            <div className="kd-choice-footer">
              <span>Masuk Portal</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          </button>

          {/* Pilihan 2 -> Masuk ke /OrderUniv */}
          <button
            type="button"
            className="kd-order-choice-btn is-ustb"
            onClick={() => handleSelectInstitution('ustb')}
          >
            <div className="kd-choice-top">
              <div className="kd-choice-logo-box">
                <img src={logoUstb} alt="Logo Universitas Satya Terra Bhinneka" />
              </div>
            </div>

            <div className="kd-choice-body">
              <span className="kd-choice-tag">UNIVERSITY</span>
              <h3 className="kd-choice-title">Universitas Satya Terra Bhinneka</h3>
            </div>

            <div className="kd-choice-footer">
              <span>Masuk Portal</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>
    </div>
  ) : null

  return (
    <>
      <header className={`kd-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="kd-header-glass-layer" aria-hidden="true" />

        <div className="kd-header-inner">
          <a href="/Dashboard" className="kd-header-brand" aria-label="KOMDIGI CreativeHub" onClick={handleGoDashboard}>
            <img src={komdigiLogo} alt="KOMDIGI CreativeHub" className="kd-header-logo" />
          </a>

          <div className="kd-header-right">
            <nav className="kd-nav" aria-label="Navigasi Utama">
              <ul className="kd-nav-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id} className="kd-nav-item">
                    <a
                      href={item.href}
                      className={`kd-nav-link ${checkIsItemActive(item) ? 'is-active' : ''}`}
                      onClick={(e) => handleNavClick(e, item)}
                    >
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <button type="button" className="kd-cta-btn kd-desktop-cta" onClick={handleOrderClick}>
              <span>Ajukan Order</span>
            </button>

            <button
              type="button"
              className={`kd-mobile-toggle ${mobileOpen ? 'is-open' : ''}`}
              aria-label="Menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <span className="kd-toggle-lines" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>

        <div className="kd-header-spectrum-bar" aria-hidden="true" />
      </header>

      {typeof document !== 'undefined' ? createPortal(mobilePopup, document.body) : null}
      {typeof document !== 'undefined' ? createPortal(orderPickerModal, document.body) : null}
    </>
  )
}

export default Header