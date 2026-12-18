import komdigiLogo from '../Logos/KOMDIGI LOGO.png'
import '../styles/Footer.css'

const PORTAL_LINKS = [
  { label: 'Tentang', href: '/Tentang', id: 'tentang', isRoute: true },
  { label: 'Podcast', href: '/Podcast', id: 'podcast', isRoute: true },
  { label: 'Layanan', href: '#layanan', id: 'layanan' },
  { label: 'Digital Channels', href: '#channels', id: 'digital-channels' },
  { label: 'Media Center', href: '#media-center', id: 'media-center' },
  { label: 'Orderan', href: '/Order', id: 'lacak-order', isRoute: true },
  { label: 'Admin', href: '/Admin', id: 'admin', isRoute: true },
]

const SERVICE_LINKS = [
  { label: 'Identitas Visual & Branding', href: '#layanan', id: 'layanan' },
  { label: 'Kampanye Media Sosial', href: '#layanan', id: 'layanan' },
  { label: 'Produksi Video & Motion', href: '#layanan', id: 'layanan' },
  { label: 'Infografis & Publikasi', href: '#layanan', id: 'layanan' },
  { label: 'Materi Event & Pameran', href: '#layanan', id: 'layanan' },
]

const CHANNEL_LINKS = [
  { label: 'Instagram YPSIM', href: 'https://www.instagram.com/perguruansultaniskandarmuda/', external: true },
  { label: 'Instagram ST Bhinneka', href: 'https://www.instagram.com/stbhinneka_uni/', external: true },
  { label: 'YouTube ST Bhinneka', href: 'https://www.youtube.com/@ST_Bhinneka', external: true },
  { label: 'YouTube YPSIM', href: 'https://www.youtube.com/@ypsim', external: true },
]

function Footer({
  onSelectMenu,
  onNavigateAdmin,
  onNavigateTentang,
  onNavigatePodcast,
  onNavigateOrder,
}) {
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
    navigateToRoute('/Dashboard', 'beranda')
  }

  const handleNavClick = (e, item) => {
    if (item.external) return

    if (item.id === 'tentang') {
      e.preventDefault()
      if (onNavigateTentang) return onNavigateTentang()
      return navigateToRoute('/Tentang', 'tentang')
    }

    if (item.id === 'podcast') {
      e.preventDefault()
      if (onNavigatePodcast) return onNavigatePodcast()
      return navigateToRoute('/Podcast', 'podcast')
    }

    if (item.id === 'lacak-order') {
      e.preventDefault()
      if (onNavigateOrder) return onNavigateOrder()
      return navigateToRoute('/Order', 'lacak-order')
    }

    if (item.id === 'admin') {
      e.preventDefault()
      if (onNavigateAdmin) return onNavigateAdmin()
      return navigateToRoute('/Admin', 'admin')
    }

    if (onSelectMenu && item.id) {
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

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="kd-footer" role="contentinfo">
      {/* Garis Spektrum 4 Warna Resmi Logo di Tepi Atas */}
      <div className="kd-footer-spectrum-top" aria-hidden="true" />

      {/* Tekstur Studio Grid & Dot Matrix Halus */}
      <div className="kd-footer-grid-bg" aria-hidden="true" />
      <div className="kd-footer-dots-bg" aria-hidden="true" />
      <div className="kd-footer-ambient" aria-hidden="true" />

      <div className="kd-footer-inner">
        <div className="kd-footer-main-grid">
          {/* Kolom 1: Identitas Brand */}
          <div className="kd-footer-brand-col">
            <a
              href="/Dashboard"
              className="kd-footer-brand-link"
              aria-label="KOMDIGI CreativeHub"
              onClick={handleGoDashboard}
            >
              <img
                src={komdigiLogo}
                alt="KOMDIGI CreativeHub"
                className="kd-footer-logo"
              />
            </a>

            <p className="kd-footer-brand-desc">
              Pusat kolaborasi kreatif, manajemen permintaan desain, dan distribusi konten digital yang terstandarisasi, cepat, serta akuntabel.
            </p>

            <div className="kd-footer-status-row">
              <span className="kd-status-indicator" aria-hidden="true" />
              <span className="kd-status-text">KOMUNIKASI DIGITAL • YPSIM</span>
            </div>
          </div>

          {/* Kolom 2: Navigasi Portal (Sinkron dengan Header) */}
          <div className="kd-footer-col">
            <h3 className="kd-footer-col-title">Navigasi Portal</h3>
            <ul className="kd-footer-links">
              {PORTAL_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="kd-footer-link"
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Lingkup Layanan */}
          <div className="kd-footer-col">
            <h3 className="kd-footer-col-title">Lingkup Layanan</h3>
            <ul className="kd-footer-links">
              {SERVICE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="kd-footer-link"
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Kanal & Operasional */}
          <div className="kd-footer-col">
            <h3 className="kd-footer-col-title">Kanal &amp; Informasi</h3>
            <ul className="kd-footer-links">
              {CHANNEL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="kd-footer-link"
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="kd-footer-hours">
              <span className="kd-hours-label">Jam Operasional Desk</span>
              <span className="kd-hours-value">Senin – Sabtu, 09.00 – 17.30 WIB</span>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back to Top Bar */}
        <div className="kd-footer-bottom">
          <p className="kd-footer-copyright">
            © 2026 <strong>KOMDIGI CreativeHub</strong>. Hak Cipta Dilindungi Undang-Undang.
          </p>

          <div className="kd-footer-bottom-right">
            <a
              href="/Tentang"
              className="kd-footer-legal-link"
              onClick={(e) => handleNavClick(e, { id: 'tentang', href: '/Tentang' })}
            >
              Standar Identitas Visual
            </a>
            <span className="kd-footer-dot-sep" aria-hidden="true">•</span>
            <a
              href="#media-center"
              className="kd-footer-legal-link"
              onClick={(e) => handleNavClick(e, { id: 'media-center', href: '#media-center' })}
            >
              Pedoman Media
            </a>
            <span className="kd-footer-dot-sep" aria-hidden="true">•</span>
            <button
              type="button"
              className="kd-footer-top-btn"
              onClick={handleScrollTop}
              aria-label="Kembali ke bagian atas halaman"
            >
              Kembali ke Atas
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer