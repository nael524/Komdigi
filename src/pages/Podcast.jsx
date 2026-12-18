import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Podcast.css'

import fotoDprKomisiX from '../Foto/DPR RI Komisi X.jpg'
import fotoFauzanAdziman from '../Foto/Dr. Mohammad Fauzan Adziman, S.T., M.Eng..JPG'
import fotoLordJuju from '../Foto/Lord Juju (Penulis Buku).jpg'
import fotoFincheKosmanto from '../Foto/Finche Kosmanto, S.E., M.Psi.jpg'
import fotoPakElkana from '../Foto/Pak Elkana Polygon.jpg'
import fotoYcist from '../Foto/YCIST.jpg'
import fotoRektorUstb from '../Foto/Rektor Universitas Satya Terra Bhinneka.jpg'
import fotoPakSutarto from '../Foto/Pak Sutarto DPRD.jpg'
import fotoBimoKusumo from '../Foto/Bimo Kusumo Voice People.jpg'
import fotoAshokaFellow from '../Foto/Ashoka Fellow.jpg'
import fotoManajemenHutan from '../Foto/Manajemen Hutan.jpg'

const PODCAST_EPISODES = [
  {
    id: 'ep-1',
    videoId: 'G26DExD1478',
    navLabel: 'SERI KAMPUS',
    tag: 'EPISODE 01 • PROFIL KAMPUS',
    title: 'Universitas Satya Terra Bhinneka',
    subtitle: 'Ekosistem Pendidikan Modern & Kebhinnekaan',
    youtubeUrl: 'https://youtu.be/G26DExD1478?si=d0neqg50NLsQ-ns6',
  },
  {
    id: 'ep-2',
    videoId: 'o3bIeF7sMYc',
    navLabel: 'RUANG KREATIF',
    tag: 'EPISODE 02 • BINCANG KREATIF',
    title: 'Podcast Kreatif Komdigi',
    subtitle: 'Strategi Komunikasi & Produksi Digital Terpadu',
    youtubeUrl: 'https://youtu.be/o3bIeF7sMYc?si=cgYt8ct3sljz1kj3',
  },
  {
    id: 'ep-3',
    videoId: 'bFE-zQhrE8k',
    navLabel: 'DIALOG SPESIAL',
    tag: 'EPISODE 03 • SESI SPESIAL',
    title: 'Ersya Kartika & Tarra Budiman',
    subtitle: 'Bincang Inspiratif & Industri Kreatif',
    youtubeUrl: 'https://youtu.be/bFE-zQhrE8k?si=rl7ICnam5FSXu5bO',
  },
  {
    id: 'ep-4',
    videoId: 'aUJC6si2eHc',
    navLabel: 'SERI WAWASAN',
    tag: 'EPISODE 04 • WAWASAN',
    title: 'Wawasan & Inovasi Pendidikan',
    subtitle: 'Transformasi Pembelajaran & Prestasi Siswa',
    youtubeUrl: 'https://youtu.be/aUJC6si2eHc?si=8ye3IC1i08MfxBHB',
  },
]

const BENTO_SHOWCASE = [
  {
    id: 'bs-1',
    span: 'normal',
    theme: 'is-indigo',
    kicker: 'Kunjungan Parlemen',
    title: 'DPR RI Komisi X',
    watermark: 'PARLEMEN',
    image: fotoDprKomisiX,
  },
  {
    id: 'bs-2',
    span: 'normal',
    theme: 'is-amber',
    kicker: 'Kemdiktisaintek',
    title: 'Dr. Mohammad Fauzan Adziman',
    watermark: 'RISET',
    image: fotoFauzanAdziman,
  },
  {
    id: 'bs-3',
    span: 'wide',
    theme: 'is-crimson',
    kicker: 'Pimpinan Kampus',
    title: 'Rektor Universitas Satya Terra Bhinneka',
    watermark: 'SIARAN',
    image: fotoRektorUstb,
  },
  {
    id: 'bs-4',
    span: 'wide',
    theme: 'is-platinum',
    kicker: 'Pemberdayaan Pemuda',
    title: 'Yayasan Cahaya Inspirasi — dr. Sofyan Tan',
    watermark: 'STUDIO',
    image: fotoYcist,
  },
  {
    id: 'bs-5',
    span: 'normal',
    theme: 'is-emerald',
    kicker: 'Literasi & Buku',
    title: 'Lord Juju',
    watermark: 'PENULIS',
    image: fotoLordJuju,
  },
  {
    id: 'bs-6',
    span: 'normal',
    theme: 'is-sapphire',
    kicker: 'Media dan Kreatif',
    title: 'Bimo Kusumo • Voice People',
    watermark: 'SUARA',
    image: fotoBimoKusumo,
  },
]

const GALLERY_ITEMS = [
  {
    id: 'g-1',
    category: 'Pemerintahan',
    title: 'Kunjungan Kerja DPR RI Komisi X',
    meta: 'Studio Podcast KOMDIGI',
    src: fotoDprKomisiX,
  },
  {
    id: 'g-2',
    category: 'Pemerintahan',
    title: 'Dr. Mohammad Fauzan Adziman, S.T., M.Eng.',
    meta: 'Dirjen Riset & Pengembangan Kemdiktisaintek',
    src: fotoFauzanAdziman,
  },
  {
    id: 'g-3',
    category: 'Akademik',
    title: 'Rektor Universitas Satya Terra Bhinneka',
    meta: 'Sesi Dialog Pimpinan Universitas',
    src: fotoRektorUstb,
  },
  {
    id: 'g-4',
    category: 'Tokoh & Industri',
    title: 'Lord Juju (Penulis Buku)',
    meta: 'Bincang Literasi & Karya',
    src: fotoLordJuju,
  },
  {
    id: 'g-5',
    category: 'Tokoh & Industri',
    title: 'Finche Kosmanto, S.E., M.Psi.',
    meta: 'Bincang Psikologi & Pengembangan Diri',
    src: fotoFincheKosmanto,
  },
  {
    id: 'g-6',
    category: 'Tokoh & Industri',
    title: 'Pak Elkana • Polygon',
    meta: 'Kolaborasi & Industri Nasional',
    src: fotoPakElkana,
  },
  {
    id: 'g-7',
    category: 'Kolaborasi',
    title: 'Delegasi & Tamu YCIST',
    meta: 'Kunjungan Studio KOMDIGI',
    src: fotoYcist,
  },
  {
    id: 'g-8',
    category: 'Pemerintahan',
    title: 'Pak Sutarto • DPRD',
    meta: 'Dialog Kebijakan & Pendidikan',
    src: fotoPakSutarto,
  },
  {
    id: 'g-9',
    category: 'Tokoh & Industri',
    title: 'Bimo Kusumo • Voice People',
    meta: 'Bincang Kreatif & Komunikasi Publik',
    src: fotoBimoKusumo,
  },
  {
    id: 'g-10',
    category: 'Kolaborasi',
    title: 'Ashoka Fellow',
    meta: 'Inovasi Sosial & Pemberdayaan',
    src: fotoAshokaFellow,
  },
  {
    id: 'g-11',
    category: 'Akademik',
    title: 'Program Studi Manajemen Hutan',
    meta: 'Universitas Satya Terra Bhinneka',
    src: fotoManajemenHutan,
  },
]

const GALLERY_FILTERS = [
  'Semua',
  'Pemerintahan',
  'Akademik',
  'Tokoh & Industri',
  'Kolaborasi',
]

const AUTO_SWIPE_MS = 5000

function Podcast({ onNavigatePortal }) {
  const sliderRef = useRef(null)
  const galleryTrackRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isStageHovered, setIsStageHovered] = useState(false)

  const [activeFilter, setActiveFilter] = useState('Semua')
  const [galActiveIdx, setGalActiveIdx] = useState(0)
  const [lightboxItem, setLightboxItem] = useState(null)

  const handleGoPortal = (path) => {
    if (onNavigatePortal) {
      onNavigatePortal(path)
      return
    }
    window.history.pushState({ fromInternal: true }, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToEpisode = useCallback((idx) => {
    const container = sliderRef.current
    if (!container) return
    const total = PODCAST_EPISODES.length
    const clampedIdx = ((idx % total) + total) % total
    setActiveIndex(clampedIdx)

    const targetSlide = container.querySelectorAll('.pod-peek-card')[clampedIdx]
    if (!targetSlide) return
    const targetLeft =
      targetSlide.offsetLeft - (container.clientWidth - targetSlide.offsetWidth) / 2
    container.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    })
  }, [])

  // Geser otomatis video setiap 5 detik ke kanan
  useEffect(() => {
    if (!isAutoPlaying || isStageHovered || lightboxItem) return undefined

    const timer = setInterval(() => {
      scrollToEpisode(activeIndex + 1)
    }, AUTO_SWIPE_MS)

    return () => clearInterval(timer)
  }, [activeIndex, isAutoPlaying, isStageHovered, lightboxItem, scrollToEpisode])

  const handleSliderScroll = () => {
    const container = sliderRef.current
    if (!container) return
    const center = container.scrollLeft + container.clientWidth / 2
    const slides = container.querySelectorAll('.pod-peek-card')
    let closest = activeIndex
    let minDist = Infinity

    slides.forEach((slide, idx) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
      const dist = Math.abs(center - slideCenter)
      if (dist < minDist) {
        minDist = dist
        closest = idx
      }
    })

    if (closest !== activeIndex) {
      setActiveIndex(closest)
    }
  }

  // Navigasi geser Galeri Studio & Talkshow
  const scrollGalleryBy = (direction) => {
    const track = galleryTrackRef.current
    if (!track) return
    const firstCard = track.querySelector('.pod-gal-swipe-card')
    const cardStep = firstCard ? firstCard.offsetWidth + 20 : 380
    track.scrollBy({
      left: direction * cardStep,
      behavior: 'smooth',
    })
  }

  const scrollGalleryToIndex = (idx) => {
    const track = galleryTrackRef.current
    if (!track) return
    const cards = track.querySelectorAll('.pod-gal-swipe-card')
    const target = cards[idx]
    if (!target) return
    setGalActiveIdx(idx)
    track.scrollTo({
      left: target.offsetLeft - 16,
      behavior: 'smooth',
    })
  }

  const handleGalleryScroll = () => {
    const track = galleryTrackRef.current
    if (!track) return
    const cards = track.querySelectorAll('.pod-gal-swipe-card')
    if (!cards.length) return

    let closest = 0
    let minDist = Infinity
    cards.forEach((card, idx) => {
      const dist = Math.abs(card.offsetLeft - track.scrollLeft)
      if (dist < minDist) {
        minDist = dist
        closest = idx
      }
    })
    if (closest !== galActiveIdx) {
      setGalActiveIdx(closest)
    }
  }

  const handleChangeFilter = (tab) => {
    setActiveFilter(tab)
    setGalActiveIdx(0)
    if (galleryTrackRef.current) {
      galleryTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
    }
  }

  useEffect(() => {
    const onKeyDown = (e) => {
      if (lightboxItem) {
        if (e.key === 'Escape') setLightboxItem(null)
        return
      }
      if (e.key === 'ArrowRight') scrollToEpisode(activeIndex + 1)
      if (e.key === 'ArrowLeft') scrollToEpisode(activeIndex - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, lightboxItem, scrollToEpisode])

  const filteredGallery =
    activeFilter === 'Semua'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeFilter)

  const currentEp = PODCAST_EPISODES[activeIndex] || PODCAST_EPISODES[0]

  return (
    <div className="pod-page">
      <Header onOpenOrderModal={() => handleGoPortal('/orderypsim')} />

      {/* =========================================================
          1. BANNER PEMESANAN STUDIO ATAS
         ========================================================= */}
      <section className="pod-top-booking-bar" aria-label="Pemesanan Studio Podcast">
        <div className="pod-wide-container">
          <div className="pod-top-booking-card">
            <div className="pod-top-booking-left">
              <span className="pod-onair-pill">
                <span className="pod-onair-dot" />
                <span>SIARAN</span>
              </span>
              <div className="pod-top-booking-copy">
                <h2>Ajukan Sesi Rekaman Podcast</h2>
                <p>Reservasi jadwal studio &amp; kru produksi untuk Universitas maupun Yayasan.</p>
              </div>
            </div>

            <div className="pod-top-booking-actions">
              <button
                type="button"
                className="pod-booking-primary-btn"
                onClick={() => handleGoPortal('/pengajuanpodcast')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
                <span>Pesan Studio →</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. PANGGUNG VIDEO UTAMA (PUTAR & GESER OTOMATIS 5 DETIK)
         ========================================================= */}
      <section
        className="pod-hero-section"
        aria-labelledby="pod-main-title"
        onMouseEnter={() => setIsStageHovered(true)}
        onMouseLeave={() => setIsStageHovered(false)}
      >
        <div className="pod-stage-wrapper">
          <div className="pod-stage-header">
            <nav className="pod-stage-nav-pills" aria-label="Pilih Episode Podcast">
              {PODCAST_EPISODES.map((ep, idx) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => scrollToEpisode(idx)}
                  className={`pod-nav-pill ${idx === activeIndex ? 'is-active' : ''}`}
                >
                  <span className="pod-nav-num">0{idx + 1}</span>
                  <span>{ep.navLabel}</span>
                </button>
              ))}
            </nav>

            <div className="pod-stage-arrows">
              <button
                type="button"
                className={`pod-autoplay-toggle ${isAutoPlaying ? 'is-running' : ''}`}
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                title={isAutoPlaying ? 'Jeda geser otomatis 5 detik' : 'Aktifkan geser otomatis 5 detik'}
              >
                <span className="pod-auto-pulse" />
                <span>{isAutoPlaying ? 'OTOMATIS 5D' : 'DIJEDA'}</span>
              </button>

              <button
                type="button"
                className="pod-arrow-btn"
                onClick={() => scrollToEpisode(activeIndex - 1)}
                aria-label="Episode sebelumnya"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                className="pod-arrow-btn"
                onClick={() => scrollToEpisode(activeIndex + 1)}
                aria-label="Episode berikutnya"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="pod-peek-viewport">
            <div
              ref={sliderRef}
              className="pod-peek-track"
              onScroll={handleSliderScroll}
              role="region"
              aria-label="Daftar Putar Video Podcast"
            >
              {PODCAST_EPISODES.map((ep, idx) => {
                const isActive = idx === activeIndex
                return (
                  <article
                    key={ep.id}
                    onClick={() => {
                      if (!isActive) scrollToEpisode(idx)
                    }}
                    className={`pod-peek-card ${isActive ? 'is-active' : 'is-peek'}`}
                  >
                    <div className="pod-video-box-16x9">
                      {isActive ? (
                        <>
                          <iframe
                            key={ep.videoId}
                            className="pod-yt-frame"
                            src={`https://www.youtube.com/embed/${ep.videoId}?autoplay=1&mute=1&loop=1&playlist=${ep.videoId}&controls=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`}
                            title={ep.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                          />
                          {isAutoPlaying && !isStageHovered && !lightboxItem && (
                            <div
                              key={`progress-${activeIndex}`}
                              className="pod-autoswipe-progress"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      ) : (
                        <div className="pod-standby-card">
                          <img
                            src={`https://i.ytimg.com/vi/${ep.videoId}/maxresdefault.jpg`}
                            onError={(e) => {
                              e.currentTarget.src = `https://i.ytimg.com/vi/${ep.videoId}/hqdefault.jpg`
                            }}
                            alt={ep.title}
                            loading="lazy"
                          />
                          <div className="pod-standby-glass-veil" />
                          <div className="pod-standby-chip">
                            <span className="pod-standby-dot" />
                            <span>SIAGA • KLIK / GESER</span>
                          </div>
                          <div className="pod-standby-caption">
                            <small>{ep.tag}</small>
                            <strong>{ep.title}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          <div className="pod-stage-footer">
            <div className="pod-stage-info">
              <span className="pod-stage-tag">{currentEp.tag}</span>
              <h1 id="pod-main-title" className="pod-stage-title">
                {currentEp.title}
              </h1>
              <p className="pod-stage-sub">{currentEp.subtitle}</p>
            </div>

            <div className="pod-stage-actions">
              <div className="pod-dots-group" role="tablist" aria-label="Indikator Episode">
                {PODCAST_EPISODES.map((ep, idx) => (
                  <button
                    key={ep.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Episode ${idx + 1}: ${ep.title}`}
                    className={`pod-dot ${idx === activeIndex ? 'is-active' : ''}`}
                    onClick={() => scrollToEpisode(idx)}
                  />
                ))}
              </div>

              <a
                href={currentEp.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pod-yt-external-btn"
              >
                <span>Buka di YouTube</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. TENTANG PODCAST
         ========================================================= */}
      <section className="pod-about-strip-section" aria-label="Mengenai Podcast KOMDIGI">
        <div className="pod-wide-container">
          <div className="pod-about-card">
            <div className="pod-about-lead">
              <span className="pod-kicker-dot">• SERI PODCAST</span>
              <h2>Ruang dialog kreatif YPSIM &amp; Universitas Satya Terra Bhinneka.</h2>
            </div>

            <div className="pod-about-metrics">
              <div className="pod-metric-box">
                <strong>4K</strong>
                <span>Multi-Kamera</span>
              </div>
              <div className="pod-metric-box">
                <strong>Studio</strong>
                <span>Audio Profesional</span>
              </div>
              <div className="pod-metric-box">
                <strong>2 Unit</strong>
                <span>Sekolah &amp; Kampus</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. SOROTAN VISUAL STUDIO (BENTO)
         ========================================================= */}
      <section className="pod-bento-section" aria-label="Sorotan Visual Studio">
        <div className="pod-wide-container">
          <div className="pod-bento-grid">
            {BENTO_SHOWCASE.map((item) => (
              <article
                key={item.id}
                className={`pod-bento-card ${item.theme} ${item.span === 'wide' ? 'is-wide' : ''}`}
                onClick={() =>
                  setLightboxItem({
                    src: item.image,
                    title: item.title,
                    category: item.kicker,
                    meta: 'Studio Podcast KOMDIGI',
                  })
                }
              >
                <span className="pod-bento-watermark" aria-hidden="true">
                  {item.watermark}
                </span>

                <div className="pod-bento-text">
                  <span>{item.kicker}</span>
                  <h3>{item.title}</h3>
                  <em className="pod-bento-btn">Lihat</em>
                </div>

                <div className="pod-bento-thumb">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. GALERI STUDIO & TALKSHOW (GESER HORIZONTAL)
         ========================================================= */}
      <section className="pod-gallery-section" aria-labelledby="pod-gal-heading">
        <div className="pod-wide-container">
          <div className="pod-gal-head">
            <div>
              <span className="pod-kicker-dot">• DOKUMENTASI STUDIO</span>
              <h2 id="pod-gal-heading">Galeri Studio &amp; Bincang Tamu</h2>
              <p className="pod-gal-subtitle">
                Geser ke kanan atau kiri untuk menelusuri dokumentasi tamu kehormatan &amp; produksi studio.
              </p>
            </div>

            <div className="pod-gal-controls-wrap">
              <div className="pod-gal-filters" role="tablist" aria-label="Saring Galeri">
                {GALLERY_FILTERS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === tab}
                    className={`pod-filter-btn ${activeFilter === tab ? 'is-active' : ''}`}
                    onClick={() => handleChangeFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="pod-gal-nav-arrows">
                <button
                  type="button"
                  className="pod-gal-arrow"
                  onClick={() => scrollGalleryBy(-1)}
                  aria-label="Geser galeri ke kiri"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="pod-gal-arrow"
                  onClick={() => scrollGalleryBy(1)}
                  aria-label="Geser galeri ke kanan"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Jalur Geser Horizontal */}
        <div className="pod-gal-swipe-viewport">
          <div
            ref={galleryTrackRef}
            className="pod-gal-swipe-track"
            onScroll={handleGalleryScroll}
            role="region"
            aria-label="Galeri Foto Geser"
          >
            {filteredGallery.map((photo, index) => (
              <figure
                key={photo.id}
                className={`pod-gal-swipe-card ${index === galActiveIdx ? 'is-focused' : ''}`}
                onClick={() => setLightboxItem(photo)}
              >
                <img src={photo.src} alt={photo.title} loading="lazy" />

                <div className="pod-gal-top-bar">
                  <span className="pod-gal-cat">{photo.category}</span>
                  <span className="pod-gal-expand-badge" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" y1="3" x2="14" y2="10" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </span>
                </div>

                <figcaption className="pod-gal-overlay">
                  <strong>{photo.title}</strong>
                  <small>{photo.meta}</small>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Indikator Titik & Penghitung di Bawah Galeri */}
        <div className="pod-wide-container">
          <div className="pod-gal-footer-bar">
            <div className="pod-gal-dots" role="tablist" aria-label="Posisi foto galeri">
              {filteredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Foto ${idx + 1}: ${item.title}`}
                  className={`pod-gal-dot ${idx === galActiveIdx ? 'is-active' : ''}`}
                  onClick={() => scrollGalleryToIndex(idx)}
                />
              ))}
            </div>

            <span className="pod-gal-counter">
              {String(Math.min(galActiveIdx + 1, filteredGallery.length)).padStart(2, '0')} /{' '}
              {String(filteredGallery.length).padStart(2, '0')} • GESER UNTUK MELIHAT
            </span>
          </div>
        </div>
      </section>

      {/* Jendela Pratinjau Foto */}
      {lightboxItem && (
        <div
          className="pod-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div className="pod-lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="pod-lightbox-close"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup foto"
            >
              ✕
            </button>
            <img src={lightboxItem.src} alt={lightboxItem.title} />
            <div className="pod-lightbox-info">
              <span>{lightboxItem.category}</span>
              <strong>{lightboxItem.title}</strong>
              <small>{lightboxItem.meta}</small>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default Podcast