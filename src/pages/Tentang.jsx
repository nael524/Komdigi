import { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Tentang.css'
import logoUstb from '../Logos/ST Bhinneka.png'
import logoYpsim from '../Logos/Yayasan.png'
import komdigiLogo from '../Logos/KOMDIGI LOGO.png'
import fotobareng from '../Foto/kerja.png'
import dini from '../Foto/Dini Dayana.png'
import leoni from '../Foto/Leony Jessica.png'
import natan from '../Foto/FOTO NATAN.png'
import yoga from '../Foto/Yoga Tri.png'
import munes from '../Foto/Raj Munesh.png'
import fatwa from '../Foto/Fatwa Widodo.png'
import vince from '../Foto/vince.png'
import irfan from '../Foto/irfan.png'

const HERO_CURVED_CARDS = [
  {
    id: 'card-1',
    type: 'metric',
    eyebrow: 'KONSISTENSI JENAMA',
    value: '100%',
    caption: 'Standar visual resmi YPSIM & ST Bhinneka',
    theme: 'light',
  },
  {
    id: 'card-2',
    type: 'profile',
    name: 'Raka Pratama',
    role: 'Desainer Visual Utama',
    tag: 'Siniar',
    isVideo: true,
    avatar:
      'https://www.youtube.com/embed/o3bIeF7sMYc?autoplay=1&mute=1&loop=1&playlist=o3bIeF7sMYc&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1',
    youtubeWatchUrl: 'https://www.youtube.com/watch?v=o3bIeF7sMYc',
    theme: 'coral',
  },
  {
    id: 'card-3',
    type: 'chart',
    eyebrow: 'KECEPATAN KREATIF',
    title: 'Publikasi Lintas Platform',
    bars: [42, 68, 54, 86, 74, 96],
    theme: 'light',
  },
  {
    id: 'card-4',
    type: 'dark-manifesto',
    eyebrow: 'INTI KOMDIGI',
    headline: 'Strategi Komunikasi, Desain Visual, dan Produksi Digital Terpadu.',
    theme: 'dark',
  },
  {
    id: 'card-5',
    type: 'accent-hub',
    eyebrow: 'PUSAT KREATIF',
    title: '6 Layanan Kreatif',
    subtitle: 'Dari konsep hingga publikasi resmi',
    theme: 'indigo',
  },
  {
    id: 'card-6',
    type: 'profile',
    name: 'Siniar',
    role: 'Ersya Kartika dan Tarra Budiman',
    tag: 'Siniar',
    isVideo: true,
    avatar:
      'https://www.youtube.com/embed/bFE-zQhrE8k?autoplay=1&mute=1&loop=1&playlist=bFE-zQhrE8k&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1',
    youtubeWatchUrl: 'https://youtu.be/bFE-zQhrE8k?si=Gq2-IThG02Y4XTen',
    theme: 'coral',
  },
  {
    id: 'card-7',
    type: 'metric',
    eyebrow: 'ASET TERKELOLA',
    value: '2.4k+',
    caption: 'Materi desain, foto & video institusi',
    theme: 'light',
  },
]

const ECOSYSTEM_MARQUEE = [
  { name: 'Yayasan Perguruan Sultan Iskandar Muda', badge: 'YPSIM' },
  { name: 'Universitas Satya Terra Bhinneka', badge: 'ST BHINNEKA' },
  { name: 'PG - TK Sultan Iskandar Muda', badge: 'PGTK' },
  { name: 'SD & SD Bilingual YPSIM', badge: 'SD' },
  { name: 'SMP Sultan Iskandar Muda', badge: 'SMP' },
  { name: 'SMA & SMK Sultan Iskandar Muda', badge: 'SMA/SMK' },
  { name: 'Fakultas & Program Studi Kampus', badge: 'AKADEMIK' },
]

const TEAM_MEMBERS = [
  {
    id: 'tm-1',
    name: 'Finche Kosmanto, S.P., M.Psi.',
    role: 'Ketua Yayasan Perguruan Sultan Iskandar Muda',
    division: 'PIMPINAN',
    bio: 'Bertanggung jawab mengoordinasikan, mengarahkan, dan mengawasi seluruh kegiatan komunikasi dan digital serta memastikan pelaksanaan strategi publikasi berjalan dengan baik.',
    avatar: vince,
    accent: '#4F46E5',
    linkedinUrl: 'https://id.linkedin.com/in/finche-kosmanto-83a23a333',
  },
  {
    id: 'tm-2',
    name: 'Irfan L Sarhindi',
    role: 'Pimpinan Komunikasi Digital',
    division: 'PIMPINAN',
    bio: 'Bertanggung jawab memimpin dan mengarahkan strategi komunikasi digital, mengoordinasikan pengelolaan berbagai platform digital, serta memastikan efektivitas penyampaian informasi, publikasi, dan penguatan citra YPSIM maupun Universitas Satya Terra Bhinneka.',
    avatar: irfan,
    accent: '#4F46E5',
    linkedinUrl: 'https://www.linkedin.com/in/irfan-l-sarhindi-0640359b/',
  },
  {
    id: 'tm-3',
    name: 'Dini Dayana',
    role: 'Kepala Komunikasi Digital',
    division: 'PIMPINAN',
    bio: 'Bertanggung jawab mengoordinasikan, mengarahkan, dan mengawasi seluruh kegiatan komunikasi dan digital serta memastikan pelaksanaan strategi publikasi berjalan dengan baik.',
    avatar: dini,
    accent: '#4F46E5',
    linkedinUrl: 'https://www.linkedin.com/in/dini-dayana-s-kom-6731a0112/',
  },
  {
    id: 'tm-4',
    name: 'Yoga Tri Haditya',
    role: 'Spesialis Media Sosial Yayasan Perguruan Sultan Iskandar Muda',
    division: 'JARINGAN YPSIM',
    bio: 'Bertanggung jawab mengelola media sosial YPSIM, mulai dari perencanaan konten, publikasi, hingga pengelolaan interaksi dengan audiens.',
    avatar: yoga,
    accent: '#0D9488',
    linkedinUrl: 'https://www.linkedin.com/in/yogatrihaditya/',
  },
  {
    id: 'tm-5',
    name: 'Leony Jessica',
    role: 'Spesialis Media Sosial Universitas Satya Terra Bhinneka',
    division: 'UNIVERSITAS',
    bio: 'Bertanggung jawab mengelola media sosial Universitas Satya Terra Bhinneka serta merencanakan dan memproduksi konten yang informatif dan kreatif.',
    avatar: leoni,
    accent: '#E11D48',
    linkedinUrl: 'https://www.linkedin.com/search/results/all/?keywords=Leony%20Jessica',
  },
  {
    id: 'tm-6',
    name: 'R Raj Munesh Pramujaya',
    role: 'Fotografer & Videografer Profesional',
    division: 'PRODUKSI',
    bio: 'Bertanggung jawab mendokumentasikan berbagai kegiatan melalui foto dan video serta mengolah hasil dokumentasi untuk kebutuhan publikasi dan arsip.',
    avatar: munes,
    accent: '#0284C7',
    linkedinUrl: 'https://www.linkedin.com/in/r-raj-munesh-pramujaya-b99a7833b/',
  },
  {
    id: 'tm-7',
    name: 'Fatwa Widodo Rahmadana',
    role: 'Desainer Grafis',
    division: 'DESAIN VISUAL',
    bio: 'Bertanggung jawab merancang dan memproduksi berbagai materi desain grafis untuk kebutuhan publikasi, penguatan identitas jenama, dan komunikasi visual YPSIM maupun ST Bhinneka.',
    avatar: fatwa,
    accent: '#7C3AED',
    linkedinUrl: 'https://www.linkedin.com/search/results/all/?keywords=Fatwa%20Widodo%20Rahmadana',
  },
  {
    id: 'tm-8',
    name: 'Natanael H Sibagariang',
    role: 'Desainer Grafis dan Teknologi Informasi',
    division: 'DESAIN & TI',
    bio: 'Bertanggung jawab membuat materi desain grafis untuk berbagai kebutuhan publikasi dan media komunikasi serta memastikan kesesuaian visual dengan arahan dan identitas YPSIM maupun ST Bhinneka.',
    avatar: natan,
    accent: '#D97706',
    linkedinUrl: 'https://www.linkedin.com/in/natanael-h-sibagariang-0455283a3?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
  },
]

const PILLARS = [
  {
    num: '01',
    title: 'Identitas Visual Terstandar',
    desc: 'Menjaga keselarasan warna, tipografi, dan tata letak resmi di seluruh unit sekolah maupun fakultas universitas.',
  },
  {
    num: '02',
    title: 'Produksi Kreatif Menyeluruh',
    desc: 'Satu alur kerja terintegrasi mulai dari penerimaan ringkasan kebutuhan, perancangan konsep, asistensi revisi, hingga distribusi akhir.',
  },
  {
    num: '03',
    title: 'Penceritaan Berdampak',
    desc: 'Mengubah setiap momentum akademik, prestasi siswa dan mahasiswa, serta kegiatan institusi menjadi cerita visual yang berkesan.',
  },
]

function LinkedInIcon({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  )
}

function Tentang({ onNavigatePortal, onBackToDashboard }) {
  const [selectedCardId, setSelectedCardId] = useState('card-4')
  const [activeMemberTooltip, setActiveMemberTooltip] = useState(TEAM_MEMBERS[0].id)

  const handleGoPortal = (path) => {
    if (onNavigatePortal) {
      onNavigatePortal(path)
      return
    }
    window.history.pushState({ fromInternal: true }, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleGoDashboard = () => {
    if (onBackToDashboard) {
      onBackToDashboard()
      return
    }
    window.history.pushState({ fromInternal: true }, '', '/Dashboard')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className="ttg-page">
      <Header onOpenOrderModal={() => handleGoPortal('/orderypsim')} />

      {/* =========================================================
          1. SOROTAN UTAMA MELENGKUNG 3D
         ========================================================= */}
      <section className="ttg-hero-wrapper" aria-labelledby="ttg-hero-title">
        <div className="ttg-hero-canvas">
          <div className="ttg-hero-aurora-1" aria-hidden="true" />
          <div className="ttg-hero-aurora-2" aria-hidden="true" />
          <div className="ttg-hero-aurora-3" aria-hidden="true" />
          <div className="ttg-hero-grid-overlay" aria-hidden="true" />

          <div className="ttg-hero-header">
            <span className="ttg-hero-badge">
              <img src={komdigiLogo} alt="" aria-hidden="true" />
              <span>TENTANG KOMDIGI</span>
            </span>

            <h1 id="ttg-hero-title" className="ttg-hero-title">
              Merancang masa depan
              <span>komunikasi dan kreativitas</span>
            </h1>

            <p className="ttg-hero-subtitle">
              Komdigi merupakan proses penyampaian dan pertukaran informasi, pesan, atau ide melalui
              media dan teknologi digital, seperti internet, situs web, media sosial, surel, dan aplikasi pesan.
            </p>

            <div className="ttg-hero-cta-row">
              <button
                type="button"
                className="ttg-btn-glass-secondary"
                onClick={handleGoDashboard}
              >
                JELAJAHI RUANG KERJA
              </button>

              <button
                type="button"
                className="ttg-btn-coral-primary"
                onClick={() => handleGoPortal('/orderypsim')}
              >
                <span>MULAI PENGAJUAN</span>
                <span className="ttg-btn-circle-icon" aria-hidden="true">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          <div className="ttg-curved-stage" role="list" aria-label="Sorotan Kapabilitas Komdigi">
            {HERO_CURVED_CARDS.map((card, index) => {
              const offset = index - 3
              const isSelected = selectedCardId === card.id
              return (
                <article
                  key={card.id}
                  role="listitem"
                  tabIndex={0}
                  onClick={() => setSelectedCardId(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedCardId(card.id)
                    }
                  }}
                  style={{ '--offset': offset }}
                  className={`ttg-3d-card is-${card.theme} ${isSelected ? 'is-selected' : ''}`}
                >
                  {card.type === 'metric' && (
                    <div className="ttg-3d-inner">
                      <span className="ttg-3d-eyebrow">{card.eyebrow}</span>
                      <strong className="ttg-3d-big-num">{card.value}</strong>
                      <p className="ttg-3d-caption">{card.caption}</p>
                    </div>
                  )}

                  {card.type === 'profile' && (
                    <div className={`ttg-3d-profile-card ${card.isVideo ? 'is-video-card' : ''}`}>
                      {card.isVideo ? (
                        <div className="ttg-3d-video-viewport" aria-hidden="true">
                          <iframe
                            src={card.avatar}
                            title={`${card.name} — ${card.role}`}
                            className="ttg-3d-youtube-embed"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            referrerPolicy="strict-origin-when-cross-origin"
                            tabIndex={-1}
                          />
                          <div className="ttg-3d-video-glass-sheen" />
                        </div>
                      ) : (
                        <img src={card.avatar} alt={card.name} className="ttg-3d-photo" />
                      )}

                      <div className="ttg-3d-photo-overlay">
                        <div className="ttg-3d-top-badges">
                          <span className="ttg-3d-role-pill">{card.tag}</span>
                          {card.isVideo && (
                            <a
                              href={card.youtubeWatchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ttg-3d-live-badge"
                              onClick={(e) => e.stopPropagation()}
                              title="Tonton penuh di YouTube"
                            >
                              <i />
                              <span>VIDEO</span>
                            </a>
                          )}
                        </div>

                        <div className="ttg-3d-profile-meta">
                          <strong>{card.name}</strong>
                          <span>{card.role}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {card.type === 'chart' && (
                    <div className="ttg-3d-inner">
                      <span className="ttg-3d-eyebrow">{card.eyebrow}</span>
                      <strong className="ttg-3d-card-heading">{card.title}</strong>
                      <div className="ttg-3d-mini-bars" aria-hidden="true">
                        {card.bars.map((h, i) => (
                          <span key={i} style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                  )}

                  {card.type === 'dark-manifesto' && (
                    <div className="ttg-3d-inner">
                      <span className="ttg-3d-eyebrow is-gold">{card.eyebrow}</span>
                      <p className="ttg-3d-manifesto-text">{card.headline}</p>
                      <div className="ttg-3d-mini-logos">
                        <img src={logoYpsim} alt="YPSIM" />
                        <img src={logoUstb} alt="ST Bhinneka" />
                      </div>
                    </div>
                  )}

                  {card.type === 'accent-hub' && (
                    <div className="ttg-3d-inner is-centered">
                      <span className="ttg-3d-plus-orb" aria-hidden="true">
                        ✦
                      </span>
                      <strong className="ttg-3d-card-heading">{card.title}</strong>
                      <p className="ttg-3d-caption">{card.subtitle}</p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          <div className="ttg-hero-trust-strip">
            <p>Dipercaya oleh 15+ unit pendidikan, fakultas &amp; organisasi mahasiswa</p>
            <div className="ttg-trust-stars" aria-label="Standar kualitas terverifikasi">
              <span>★</span>
              <span>★</span>
              <span>★</span>
              <span>★</span>
              <span>★</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. PITA BERJALAN EKOSISTEM
         ========================================================= */}
      <div className="ttg-marquee-bar" aria-label="Jaringan Institusi Terhubung">
        <div className="ttg-marquee-track">
          {[...ECOSYSTEM_MARQUEE, ...ECOSYSTEM_MARQUEE].map((item, idx) => (
            <div key={`${item.name}-${idx}`} className="ttg-marquee-item">
              <span className="ttg-marquee-dot" aria-hidden="true" />
              <span className="ttg-marquee-badge">{item.badge}</span>
              <span className="ttg-marquee-name">{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================
          3. DIREKTORI TIM KREATIF (LOGO KOMDIGI SAJA)
         ========================================================= */}
      <section className="ttg-squad-section" aria-labelledby="ttg-squad-heading">
        <div className="ttg-container">
          <div className="ttg-squad-head">
            <div>
              <span className="ttg-section-dot-kicker">• TIM KREATIF KOMDIGI</span>
              <h2
                id="ttg-squad-heading"
                className="ttg-squad-title"
                style={{ display: 'flex', alignItems: 'center', margin: '10px 0 0' }}
              >
                <img
                  src={komdigiLogo}
                  alt="KOMDIGI CreativeHub"
                  style={{
                    height: '150px',
                    marginTop: '15px',
                    position: 'absolute',
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    mixBlendMode: 'multiply',
                  }}
                />
              </h2>
            </div>
            <p className="ttg-squad-desc">
              Tim multidisiplin yang menggabungkan keahlian desain grafis, videografi,
              strategi media sosial, dan penyiaran digital. Klik foto anggota untuk terhubung di LinkedIn.
            </p>
          </div>

          <div className="ttg-squad-grid">
            {TEAM_MEMBERS.map((member) => (
              <a
                key={member.id}
                href={member.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ttg-squad-card ttg-squad-linkedin-link"
                style={{ '--member-accent': member.accent }}
                aria-label={`Kunjungi profil LinkedIn ${member.name} — ${member.role}`}
              >
                <div className="ttg-squad-photo-frame">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="ttg-squad-photo"
                    loading="lazy"
                  />
                  <span className="ttg-squad-div-badge">{member.division}</span>

                  {/* Overlay interaktif LinkedIn saat foto di-hover */}
                  <div className="ttg-squad-linkedin-hover" aria-hidden="true">
                    <span className="ttg-linkedin-cta-pill">
                      <LinkedInIcon size={15} />
                      <span>Lihat Profil LinkedIn</span>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="ttg-squad-body">
                  <div className="ttg-squad-name-row">
                    <h3 className="ttg-squad-name">{member.name}</h3>
                    <span className="ttg-squad-in-icon" title="Profil LinkedIn">
                      <LinkedInIcon size={15} />
                    </span>
                  </div>
                  <span className="ttg-squad-role">{member.role}</span>
                  <p className="ttg-squad-bio">{member.bio}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. KISI BENTO STATISTIK & PROFIL TIM
         ========================================================= */}
      <section className="ttg-bento-section" aria-labelledby="ttg-editorial-heading">
        <div className="ttg-container">
          <div className="ttg-bento-grid">
            {/* KOLOM 1 */}
            <article className="ttg-bento-card ttg-bento-portrait-card">
              <div className="ttg-portrait-bg-wrap">
                <img
                  src={fotobareng}
                  alt="Kolaborasi Tim Kreatif KOMDIGI"
                  className="ttg-portrait-bg-img"
                />
                <div className="ttg-portrait-gradient-mask" />
              </div>

              <div className="ttg-portrait-top">
                <div className="ttg-portrait-brand-chip">
                  <img src={komdigiLogo} alt="KOMDIGI" />
                  <span>PUSAT KOMDIGI</span>
                </div>
                <span className="ttg-portrait-icon-box" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20V10" />
                    <path d="M18 20V4" />
                    <path d="M6 20v-4" />
                  </svg>
                </span>
              </div>

              <div className="ttg-portrait-floating-box">
                <strong className="ttg-bento-big-stat">15+</strong>
                <p className="ttg-bento-stat-desc">
                  Unit sekolah, fakultas, dan lembaga resmi yang terintegrasi dalam satu pusat layanan kreatif.
                </p>
              </div>
            </article>

            {/* KOLOM 2: Tumpukan Foto Profil Interaktif + Tautan LinkedIn */}
            <article className="ttg-bento-card ttg-bento-team-card">
              <div>
                <span className="ttg-bento-label">Komitmen pada standar kualitas</span>
                <strong className="ttg-bento-hero-num">100%</strong>
              </div>

              <div className="ttg-team-stack-block">
                <div className="ttg-avatar-stack-row" role="group" aria-label="Tim Inti KOMDIGI">
                  {TEAM_MEMBERS.map((member) => {
                    const isFocused = activeMemberTooltip === member.id
                    return (
                      <a
                        key={member.id}
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`ttg-stack-avatar-btn ${isFocused ? 'is-focused' : ''}`}
                        onMouseEnter={() => setActiveMemberTooltip(member.id)}
                        onFocus={() => setActiveMemberTooltip(member.id)}
                        aria-label={`Buka profil LinkedIn ${member.name}`}
                        title={`Lihat LinkedIn ${member.name}`}
                      >
                        <img src={member.avatar} alt={member.name} />
                      </a>
                    )
                  })}
                  <span className="ttg-avatar-more-pill">+12</span>
                </div>

                {(() => {
                  const activeMember =
                    TEAM_MEMBERS.find((m) => m.id === activeMemberTooltip) || TEAM_MEMBERS[0]
                  return (
                    <div className="ttg-active-member-caption">
                      <div className="ttg-active-member-header">
                        <span className="ttg-member-name-tag">{activeMember.name}</span>
                        <a
                          href={activeMember.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ttg-mini-linkedin-pill"
                        >
                          <LinkedInIcon size={12} />
                          <span>LinkedIn ↗</span>
                        </a>
                      </div>
                      <span className="ttg-member-role-sub">{activeMember.role}</span>
                    </div>
                  )
                })()}

                <blockquote className="ttg-bento-quote">
                  &ldquo;Setiap materi visual bukan sekadar estetika, melainkan representasi karakter,
                  integritas, dan semangat inovasi institusi pendidikan kita.&rdquo;
                </blockquote>
              </div>
            </article>

            {/* KOLOM 3 */}
            <div className="ttg-bento-right-stack">
              <article className="ttg-bento-card ttg-bento-accent-card">
                <div>
                  <span className="ttg-bento-label is-dark">Karya &amp; Publikasi</span>
                  <strong className="ttg-bento-hero-num">3.436+</strong>
                </div>
                <p className="ttg-bento-accent-desc">
                  Diproduksi dan dipublikasikan secara terukur untuk mendukung kampanye akademik,
                  kegiatan siswa dan mahasiswa, serta penguatan citra institusi.
                </p>
              </article>

              <article className="ttg-bento-card ttg-bento-dark-card">
                <div className="ttg-dark-card-row">
                  <span className="ttg-dark-card-label">Ekosistem Terpadu</span>
                  <strong className="ttg-dark-card-num">02 Portal</strong>
                </div>
                <p className="ttg-dark-card-sub">
                  Jaringan Sekolah (YPSIM) &amp; Jaringan Universitas (ST Bhinneka)
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. PILAR KERJA & AJAKAN PORTAL
         ========================================================= */}
      <section className="ttg-pillars-section" aria-labelledby="ttg-pillars-heading">
        <div className="ttg-container">
          <div className="ttg-pillars-box">
            <div className="ttg-pillars-header">
              <span className="ttg-section-dot-kicker is-light">• PRINSIP KERJA KAMI</span>
              <h2 id="ttg-pillars-heading" className="ttg-pillars-title">
                Standar kolaborasi yang terstruktur dan transparan.
              </h2>
            </div>

            <div className="ttg-pillars-grid">
              {PILLARS.map((item) => (
                <div key={item.num} className="ttg-pillar-item">
                  <span className="ttg-pillar-num">{item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="ttg-pillars-cta-bar">
              <div className="ttg-pillars-cta-text">
                <strong>Siap berkolaborasi dengan tim KOMDIGI?</strong>
                <span>Pilih portal institusi Anda untuk mengajukan kebutuhan desain atau liputan.</span>
              </div>

              <div className="ttg-pillars-cta-buttons">
                <button
                  type="button"
                  className="ttg-portal-pill-btn is-ypsim"
                  onClick={() => handleGoPortal('/orderypsim')}
                >
                  Portal Sekolah (YPSIM) →
                </button>
                <button
                  type="button"
                  className="ttg-portal-pill-btn is-ustb"
                  onClick={() => handleGoPortal('/orderuniv')}
                >
                  Portal Kampus (ST Bhinneka) →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Tentang