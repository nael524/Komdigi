import { useMemo, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import { kirimNotifGmailOrder } from '../lib/emailNotifier'
import logoUstb from '../logos/ST Bhinneka.png'
import logoYpsim from '../logos/Yayasan.png'
import logoKomdigi from '../logos/KOMDIGI LOGO.png'
import '../styles/PengajuanPodcast.css'

const FORMAT_SESI_OPTIONS = [
  { id: 'talkshow', label: 'Talkshow (2–3 Mic)', desc: 'Multi-Cam Studio', disabled: false },
  { id: 'panel', label: 'Diskusi Panel (4 Mic)', desc: 'Segera Hadir', disabled: true },
  { id: 'solo', label: 'Solo Monolog (1 Mic)', desc: 'Segera Hadir', disabled: true },
  { id: 'reels', label: 'Short Reels (9:16)', desc: 'Segera Hadir', disabled: true },
]

const HOST_PRESETS = [
  'Host Tim Komdigi',
  'Host dari Unit Pengaju',
]

function generatePodcastCode(portalType) {
  const prefix = portalType === 'UNIV' ? 'POD-UNV' : 'POD-SCH'
  const randomDigits = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${randomDigits}`
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return 'Belum dipilih'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

export default function PengajuanPodcast({ onNavigatePortal }) {
  const [portalType, setPortalType] = useState('UNIV')
  const [nama, setNama] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [unit, setUnit] = useState('')
  const [topikPodcast, setTopikPodcast] = useState('')
  const [hostType, setHostType] = useState(HOST_PRESETS[0])
  const [hostName, setHostName] = useState('')
  const [guestNames, setGuestNames] = useState('')
  const [formatSesi, setFormatSesi] = useState(FORMAT_SESI_OPTIONS[0].label)
  const [tanggalRekaman, setTanggalRekaman] = useState('')
  const [jamSesi, setJamSesi] = useState('')
  const [materiUrl, setMateriUrl] = useState('')
  const [catatan, setCatatan] = useState('')

  const [submitOverlay, setSubmitOverlay] = useState({
    phase: 'idle',
    title: '',
    subtitle: '',
    code: '',
  })

  const [errorMsg, setErrorMsg] = useState('')
  const [submittedOrder, setSubmittedOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  const todayMinDate = useMemo(() => new Date().toISOString().split('T')[0], [])

  const hostDisplay = useMemo(() => {
    if (hostName.trim()) return `${hostName.trim()} (${hostType})`
    return hostType
  }, [hostName, hostType])

  const handleGoPortal = (path) => {
    if (onNavigatePortal) {
      onNavigatePortal(path)
      return
    }
    window.history.pushState({ fromInternal: true }, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSwitchPortal = (nextType) => {
    setPortalType(nextType)
    setUnit('')
    setErrorMsg('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitOverlay.phase !== 'idle') return
    setErrorMsg('')

    if (
      !nama.trim() ||
      !whatsapp.trim() ||
      !unit.trim() ||
      !topikPodcast.trim() ||
      !tanggalRekaman ||
      !jamSesi.trim()
    ) {
      setErrorMsg('Lengkapi seluruh kolom wajib bertanda (*) terlebih dahulu.')
      return
    }

    if (whatsapp.replace(/\D/g, '').length < 9) {
      setErrorMsg('Masukkan nomor WhatsApp aktif yang valid.')
      return
    }

    if (materiUrl.trim() && !/^https?:\/\//i.test(materiUrl.trim())) {
      setErrorMsg('Link rundown harus diawali https:// atau http://')
      return
    }

    const orderCode = generatePodcastCode(portalType)
    const picDefault = portalType === 'UNIV' ? 'Leoni' : 'Yoga'
    const divisiLabel = portalType === 'UNIV' ? 'Universitas (PIC Leoni)' : 'Yayasan (PIC Yoga)'

    setSubmitOverlay({
      phase: 'saving',
      title: 'Mengirim Jadwal...',
      subtitle: `Meneruskan ke Admin ${divisiLabel}.`,
      code: orderCode,
    })

    try {
      const detailBrief = [
        `Format: ${formatSesi}`,
        `Host: ${hostDisplay}`,
        `Narasumber: ${guestNames.trim() || '-'}`,
        `Jadwal: ${formatTanggalIndo(tanggalRekaman)} (${jamSesi.trim()})`,
        materiUrl.trim() ? `Link Rundown: ${materiUrl.trim()}` : '',
        catatan.trim() ? `Catatan: ${catatan.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' • ')

      const payload = {
        order_code: orderCode,
        portal_type: portalType,
        nama: nama.trim(),
        whatsapp: whatsapp.trim(),
        unit: unit.trim(),
        headline: `[PODCAST] ${topikPodcast.trim()}`,
        jenis_order: ['Podcast / Rekaman Studio'],
        deadline: tanggalRekaman,
        lokasi: `Studio Podcast KOMDIGI (${jamSesi.trim()})`,
        catatan: detailBrief,
        status: 'Menunggu Persetujuan',
        pic_name: picDefault,
        admin_note: `Pengajuan jadwal podcast diterima & menunggu persetujuan Admin ${divisiLabel}.`,
      }

      const { data, error } = await supabase
        .from('creative_orders')
        .insert([payload])
        .select()
        .single()

      if (error) throw error

      // Kirim notifikasi langsung ke Gmail PIC
      await kirimNotifGmailOrder(payload)

      setSubmitOverlay({
        phase: 'success',
        title: 'Booking Berhasil!',
        subtitle: `Tersimpan (${orderCode}) & notifikasi terkirim ke Gmail Admin.`,
        code: orderCode,
      })

      setTimeout(() => {
        setSubmitOverlay({ phase: 'idle', title: '', subtitle: '', code: '' })
        setSubmittedOrder(data || payload)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 1350)
    } catch (err) {
      setSubmitOverlay({ phase: 'idle', title: '', subtitle: '', code: '' })
      setErrorMsg(err?.message || 'Gagal menyimpan booking podcast.')
    }
  }

  const handleCopyCode = () => {
    if (!submittedOrder?.order_code) return
    navigator.clipboard?.writeText(submittedOrder.order_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="ppod-page">
      <Header onOpenOrderModal={() => handleGoPortal('/orderypsim')} />

      <section className="ppod-hero">
        <div className="ppod-hero-glow ppod-glow-1" aria-hidden="true" />
        <div className="ppod-hero-glow ppod-glow-2" aria-hidden="true" />

        <div className="ppod-container">
          <div className="ppod-hero-top">
            <button
              type="button"
              className="ppod-back-btn"
              onClick={() => handleGoPortal('/podcast')}
            >
              ← Kembali
            </button>

            <span className="ppod-studio-pill">
              <img src={logoKomdigi} alt="" />
              <span>STUDIO RESERVATION</span>
            </span>
          </div>

          <h1 className="ppod-hero-title">Ajukan Sesi Rekaman</h1>
          <p className="ppod-hero-sub">
            Reservasi jadwal studio podcast untuk Universitas maupun Yayasan.
          </p>
        </div>
      </section>

      <main className="ppod-main">
        <div className="ppod-container">
          {submittedOrder ? (
            <section className="ppod-receipt-card" aria-live="polite">
              <div className="ppod-spectrum-bar" aria-hidden="true" />
              <div className="ppod-receipt-check">✓</div>

              <span className="ppod-receipt-route-badge">
                TERKIRIM KE ADMIN{' '}
                {submittedOrder.portal_type === 'UNIV'
                  ? 'UNIVERSITAS (LEONI)'
                  : 'YAYASAN (YOGA)'}
              </span>

              <h2>Booking Podcast Terdaftar</h2>
              <p>Simpan kode di bawah untuk melacak konfirmasi jadwal rekaman.</p>

              <div className="ppod-code-ticket">
                <div>
                  <small>KODE BOOKING</small>
                  <strong>{submittedOrder.order_code}</strong>
                </div>
                <button type="button" onClick={handleCopyCode}>
                  {copied ? 'Tersalin ✓' : 'Salin'}
                </button>
              </div>

              <div className="ppod-receipt-summary">
                <div>
                  <span>Unit Pengaju</span>
                  <strong>{submittedOrder.unit}</strong>
                </div>
                <div>
                  <span>Topik Episode</span>
                  <strong>{submittedOrder.headline}</strong>
                </div>
                <div>
                  <span>Host &amp; Narasumber</span>
                  <strong>
                    {hostDisplay} • {guestNames.trim() || '-'}
                  </strong>
                </div>
                <div>
                  <span>Jadwal Sesi</span>
                  <strong>
                    {formatTanggalIndo(submittedOrder.deadline)} ({jamSesi.trim()})
                  </strong>
                </div>
              </div>

              <div className="ppod-receipt-actions">
                <button
                  type="button"
                  className="ppod-btn-primary"
                  onClick={() => handleGoPortal('/order')}
                >
                  Cek Status Order →
                </button>
                <button
                  type="button"
                  className="ppod-btn-outline"
                  onClick={() => {
                    setSubmittedOrder(null)
                    setTopikPodcast('')
                    setHostName('')
                    setGuestNames('')
                    setJamSesi('')
                    setCatatan('')
                  }}
                >
                  Buat Jadwal Baru
                </button>
              </div>
            </section>
          ) : (
            <div className="ppod-layout-grid">
              <form className="ppod-form-card" onSubmit={handleSubmit} noValidate>
                <div className="ppod-spectrum-bar" aria-hidden="true" />

                {/* 01. DIVISI */}
                <div className="ppod-step-block">
                  <div className="ppod-step-head">
                    <span className="ppod-step-num">01</span>
                    <div>
                      <h2>Asal Institusi *</h2>
                    </div>
                  </div>

                  <div className="ppod-portal-cards">
                    <button
                      type="button"
                      className={`ppod-portal-card ${portalType === 'UNIV' ? 'is-active' : ''}`}
                      onClick={() => handleSwitchPortal('UNIV')}
                    >
                      <img src={logoUstb} alt="Universitas" />
                      <div className="ppod-portal-card-text">
                        <strong>Universitas</strong>
                        <span>ST Bhinneka</span>
                      </div>
                      <span className="ppod-radio-dot" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      className={`ppod-portal-card ${portalType === 'YPSIM' ? 'is-active' : ''}`}
                      onClick={() => handleSwitchPortal('YPSIM')}
                    >
                      <img src={logoYpsim} alt="Yayasan" />
                      <div className="ppod-portal-card-text">
                        <strong>Yayasan / Sekolah</strong>
                        <span>YPSIM</span>
                      </div>
                      <span className="ppod-radio-dot" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* 02. IDENTITAS */}
                <div className="ppod-step-block">
                  <div className="ppod-step-head">
                    <span className="ppod-step-num">02</span>
                    <div>
                      <h2>Identitas Pemohon</h2>
                    </div>
                  </div>

                  <div className="ppod-row-2">
                    <div className="ppod-field">
                      <label htmlFor="ppod-nama">Nama Pemohon *</label>
                      <input
                        id="ppod-nama"
                        type="text"
                        required
                        placeholder="Nama lengkap"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                      />
                    </div>

                    <div className="ppod-field">
                      <label htmlFor="ppod-wa">WhatsApp Aktif *</label>
                      <input
                        id="ppod-wa"
                        type="tel"
                        inputMode="tel"
                        required
                        placeholder="0812xxxxxxxx"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ppod-field">
                    <label htmlFor="ppod-unit">Unit / Fakultas *</label>
                    <input
                      id="ppod-unit"
                      type="text"
                      required
                      placeholder={
                        portalType === 'UNIV'
                          ? 'Contoh: Fakultas Teknik & Ilmu Komputer / Humas'
                          : 'Contoh: SMA YPSIM / Sekretariat Yayasan'
                      }
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                    />
                  </div>
                </div>

                {/* 03. EPISODE, HOST & NARASUMBER */}
                <div className="ppod-step-block">
                  <div className="ppod-step-head">
                    <span className="ppod-step-num">03</span>
                    <div>
                      <h2>Episode, Host &amp; Narasumber</h2>
                    </div>
                  </div>

                  <div className="ppod-field">
                    <label htmlFor="ppod-topik">Judul / Topik Podcast *</label>
                    <input
                      id="ppod-topik"
                      type="text"
                      required
                      placeholder="Contoh: Bincang Prestasi & Inovasi 2026"
                      value={topikPodcast}
                      onChange={(e) => setTopikPodcast(e.target.value)}
                    />
                  </div>

                  {/* PILIHAN & INPUT HOST */}
                  <div className="ppod-field">
                    <label>Host / Moderator Podcast *</label>
                    <div className="ppod-host-pills">
                      {HOST_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={`ppod-host-pill ${hostType === preset ? 'is-active' : ''}`}
                          onClick={() => setHostType(preset)}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      id="ppod-host"
                      type="text"
                      placeholder={
                        hostType === 'Host Tim Komdigi'
                          ? 'Opsional: tulis nama host spesifik atau biarkan tim Komdigi'
                          : 'Tulis nama lengkap Host / Moderator'
                      }
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                    />
                  </div>

                  <div className="ppod-field">
                    <label htmlFor="ppod-guest">Narasumber / Bintang Tamu</label>
                    <input
                      id="ppod-guest"
                      type="text"
                      placeholder="Nama & jabatan narasumber"
                      value={guestNames}
                      onChange={(e) => setGuestNames(e.target.value)}
                    />
                  </div>

                  <div className="ppod-field">
                    <label>Format Studio *</label>
                    <div className="ppod-format-grid">
                      {FORMAT_SESI_OPTIONS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={item.disabled}
                          aria-disabled={item.disabled}
                          title={item.disabled ? 'Format ini akan segera hadir' : undefined}
                          className={`ppod-format-chip ${
                            formatSesi === item.label ? 'is-active' : ''
                          }`}
                          style={
                            item.disabled
                              ? {
                                  opacity: 0.48,
                                  cursor: 'not-allowed',
                                  pointerEvents: 'none',
                                }
                              : undefined
                          }
                          onClick={() => {
                            if (!item.disabled) setFormatSesi(item.label)
                          }}
                        >
                          <strong>{item.label}</strong>
                          <span>{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 04. JADWAL REKAMAN */}
                <div className="ppod-step-block is-last">
                  <div className="ppod-step-head">
                    <span className="ppod-step-num">04</span>
                    <div>
                      <h2>Jadwal Studio</h2>
                    </div>
                  </div>

                  <div className="ppod-row-2">
                    <div className="ppod-field">
                      <label htmlFor="ppod-tanggal">Tanggal Rekaman *</label>
                      <input
                        id="ppod-tanggal"
                        type="date"
                        min={todayMinDate}
                        required
                        value={tanggalRekaman}
                        onChange={(e) => setTanggalRekaman(e.target.value)}
                      />
                    </div>

                    <div className="ppod-field">
                      <label htmlFor="ppod-jam">Slot Waktu *</label>
                      <input
                        id="ppod-jam"
                        type="text"
                        required
                        placeholder="Contoh: 09:00 – 10:30 WIB"
                        value={jamSesi}
                        onChange={(e) => setJamSesi(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ppod-row-2">
                    <div className="ppod-field">
                      <label htmlFor="ppod-materi">Link Rundown (Drive)</label>
                      <input
                        id="ppod-materi"
                        type="url"
                        placeholder="https://drive.google.com/..."
                        value={materiUrl}
                        onChange={(e) => setMateriUrl(e.target.value)}
                      />
                    </div>

                    <div className="ppod-field">
                      <label htmlFor="ppod-catatan">Catatan Tambahan</label>
                      <input
                        id="ppod-catatan"
                        type="text"
                        placeholder="Properti / slide / bumper..."
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="ppod-error-alert" role="alert">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="ppod-submit-btn"
                  disabled={submitOverlay.phase !== 'idle'}
                >
                  {submitOverlay.phase !== 'idle'
                    ? 'Memproses...'
                    : `Booking Studio (${portalType === 'UNIV' ? 'Universitas' : 'Yayasan'}) →`}
                </button>
              </form>

              {/* LIVE SUMMARY */}
              <aside className="ppod-summary-aside" aria-label="Ringkasan Reservasi">
                <div className="ppod-summary-card">
                  <span className="ppod-summary-kicker">LIVE PREVIEW</span>
                  <h3>Ringkasan Sesi</h3>

                  <div className="ppod-summary-list">
                    <div className="ppod-summary-item">
                      <span>Divisi</span>
                      <strong>
                        {portalType === 'UNIV' ? 'Universitas' : 'Yayasan / YPSIM'}
                      </strong>
                    </div>

                    <div className="ppod-summary-item">
                      <span>Unit</span>
                      <strong>{unit.trim() || 'Belum diisi'}</strong>
                    </div>

                    <div className="ppod-summary-item">
                      <span>Topik</span>
                      <strong>{topikPodcast.trim() || '—'}</strong>
                    </div>

                    <div className="ppod-summary-item">
                      <span>Host Podcast</span>
                      <strong>{hostDisplay}</strong>
                    </div>

                    <div className="ppod-summary-item">
                      <span>Narasumber</span>
                      <strong>{guestNames.trim() || '—'}</strong>
                    </div>

                    <div className="ppod-summary-item">
                      <span>Jadwal</span>
                      <strong>
                        {formatTanggalIndo(tanggalRekaman)}
                        <br />
                        <small>{jamSesi.trim() || 'Belum diisi'}</small>
                      </strong>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* POP-UP LOADER & SUKSES */}
      {submitOverlay.phase !== 'idle' && (
        <div className="ppod-loader-backdrop" role="status" aria-live="polite">
          <div className="ppod-loader-card">
            <div className="ppod-spectrum-bar" aria-hidden="true" />

            {submitOverlay.phase === 'saving' ? (
              <div className="ppod-loader-visual">
                <div className="ppod-orbit-ring" aria-hidden="true" />
                <div className="ppod-orbit-core" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" x2="12" y1="19" y2="22" />
                  </svg>
                </div>
              </div>
            ) : (
              <div className="ppod-success-burst" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}

            {submitOverlay.code && (
              <span className="ppod-loader-code">{submitOverlay.code}</span>
            )}

            <h3>{submitOverlay.title}</h3>
            <p>{submitOverlay.subtitle}</p>

            <div className="ppod-loader-track" aria-hidden="true">
              <div
                className={`ppod-loader-fill ${
                  submitOverlay.phase === 'success' ? 'is-complete' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}