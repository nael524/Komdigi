import { useState, useEffect, useRef } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import { kirimNotifGmailOrder } from '../lib/emailNotifier'
import '../styles/OrderUniv.css'

const STORAGE_FORM_KEY = 'kd_ustb_order_draft_v1'
const STORAGE_STEP_KEY = 'kd_ustb_order_step_v1'

const STEPS = [
  { num: 1, short: 'Pemohon', label: '1. Informasi pemohon' },
  { num: 2, short: 'Kebutuhan', label: '2. Jenis kebutuhan' },
  { num: 3, short: 'Kegiatan', label: '3. Informasi kegiatan' },
  { num: 4, short: 'Materi', label: '4. Materi & jadwal' },
  { num: 5, short: 'Konfirmasi', label: '5. Konfirmasi' },
]

const UNIV_UNITS = [
  'Rektorat & Pimpinan Universitas',
  'Admisi, Promosi & PMB',
  'Fakultas Teknologi & Ilmu Komputer (FTIK)',
  'Fakultas Ekonomi & Bisnis (FEB)',
  'Fakultas Pertanian & Kehutanan (FPK)',
  'Fakultas Ilmu Pendidikan (FIP)',
  'LPPM & Lembaga Penjaminan Mutu',
  'Biro Akademik, Kemahasiswaan & Alumni',
  'BEM / ORMAWA / UKM Mahasiswa',
  'Unit Kerja / Bagian Lainnya',
]

const ORDER_TYPES = [
  'Flyer',
  'Sertifikat',
  'Lowongan kerja',
  'FGD',
  'Backdrop',
  'Seminar',
  'Banner / Spanduk',
  'Konten media sosial',
  'Video / Dokumentasi',
  'Lainnya',
]

const INITIAL_FORM = {
  nama: '',
  unit: '',
  whatsapp: '',
  email: '',
  jenisOrder: [],
  ukuran: '',
  kebutuhanKhusus: '',
  headline: '',
  tanggalKegiatan: '',
  jamKegiatan: '',
  metode: 'Offline',
  lokasi: '',
  narasumber: '',
  peserta: '',
  deadline: '',
  tanggalPosting: '',
  caption: '',
  driveLink: '',
  catatan: '',
  setuju: false,
}

const SUBMIT_STAGES = [
  'Memverifikasi kelengkapan data civitas akademika...',
  'Menyusun spesifikasi materi kreatif kampus...',
  'Menerbitkan kode antrean Komdigi Universitas...',
]

function OrderUniv({ onBackToDashboard }) {
  const [step, setStep] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_STEP_KEY))
      return saved >= 1 && saved <= 5 ? saved : 1
    } catch {
      return 1
    }
  })

  const [form, setForm] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FORM_KEY)
      if (!raw) return INITIAL_FORM
      return { ...INITIAL_FORM, ...JSON.parse(raw), setuju: false }
    } catch {
      return INITIAL_FORM
    }
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStage, setSubmitStage] = useState(0)
  const [submitError, setSubmitError] = useState('')
  const [orderCode, setOrderCode] = useState('')
  const [copied, setCopied] = useState(false)
  const formTopRef = useRef(null)

  useEffect(() => {
    if (orderCode) return
    try {
      localStorage.setItem(STORAGE_FORM_KEY, JSON.stringify(form))
    } catch {
      // Abaikan jika storage penuh
    }
  }, [form, orderCode])

  useEffect(() => {
    if (orderCode) return
    try {
      localStorage.setItem(STORAGE_STEP_KEY, String(step))
    } catch {
      // Abaikan
    }
  }, [step, orderCode])

  useEffect(() => {
    document.body.style.overflow = isSubmitting ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isSubmitting])

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const toggleJenis = (item) => {
    setForm((prev) => ({
      ...prev,
      jenisOrder: prev.jenisOrder.includes(item)
        ? prev.jenisOrder.filter((x) => x !== item)
        : [...prev.jenisOrder, item],
    }))
  }

  const clearDraftStorage = () => {
    try {
      localStorage.removeItem(STORAGE_FORM_KEY)
      localStorage.removeItem(STORAGE_STEP_KEY)
    } catch {
      // Abaikan
    }
  }

  const handleResetDraft = () => {
    clearDraftStorage()
    setForm(INITIAL_FORM)
    setSubmitError('')
    setStep(1)
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const goStep = (targetStep) => {
    setSubmitError('')
    setStep(targetStep)
    if (formTopRef.current) {
      const y = formTopRef.current.getBoundingClientRect().top + window.scrollY - 84
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const generateUniqueOrderCode = async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const randomNum = Math.floor(1000 + Math.random() * 9000)
      const candidate = `UNV-${randomNum}`
      const { data } = await supabase
        .from('creative_orders')
        .select('order_code')
        .eq('order_code', candidate)
        .maybeSingle()

      if (!data) return candidate
    }
    return `UNV-${Date.now().toString().slice(-4)}`
  }

  const handleNext = async (e) => {
    e.preventDefault()

    if (step < 5) {
      goStep(step + 1)
      return
    }

    if (isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')
    setSubmitStage(0)

    const timer1 = setTimeout(() => setSubmitStage(1), 700)
    const timer2 = setTimeout(() => setSubmitStage(2), 1450)

    try {
      const generatedCode = await generateUniqueOrderCode()

      const payload = {
        order_code: generatedCode,
        portal_type: 'UNIV',
        status: 'Order baru',
        pic_name: 'Leoni',
        nama: form.nama.trim(),
        unit: form.unit,
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim() || null,
        jenis_order: form.jenisOrder,
        ukuran: form.ukuran.trim() || null,
        kebutuhan_khusus: form.kebutuhanKhusus.trim() || null,
        headline: form.headline.trim(),
        tanggal_kegiatan: form.tanggalKegiatan || null,
        jam_kegiatan: form.jamKegiatan.trim() || null,
        metode: form.metode || 'Offline',
        lokasi: form.lokasi.trim() || null,
        narasumber: form.narasumber.trim() || null,
        peserta: form.peserta.trim() || null,
        deadline: form.deadline,
        tanggal_posting: form.tanggalPosting || null,
        caption: form.caption.trim() || null,
        drive_link: form.driveLink.trim() || null,
        catatan: form.catatan.trim() || null,
        setuju: Boolean(form.setuju),
      }

      const { error } = await supabase
        .from('creative_orders')
        .insert([payload])

      if (error) {
        throw error
      }

      // Kirim notifikasi langsung ke Gmail PIC Universitas (Leoni)
      await kirimNotifGmailOrder(payload)

      await new Promise((resolve) => setTimeout(resolve, 650))

      clearTimeout(timer1)
      clearTimeout(timer2)
      clearDraftStorage()
      setForm(INITIAL_FORM)
      setStep(1)
      setIsSubmitting(false)
      setOrderCode(generatedCode)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      clearTimeout(timer1)
      clearTimeout(timer2)
      setIsSubmitting(false)
      setSubmitError(
        err?.message || 'Gagal mengirim pengajuan ke database. Silakan coba kembali.'
      )
    }
  }

  const handleCopyCode = () => {
    if (!orderCode) return
    navigator.clipboard?.writeText(orderCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const goDashboard = () => {
    if (onBackToDashboard) return onBackToDashboard()
    window.history.pushState({ fromInternal: true }, '', '/Dashboard')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const hasSavedDraft =
    Boolean(form.nama || form.unit || form.whatsapp || form.headline) ||
    form.jenisOrder.length > 0

  return (
    <div className={`ou-page ${!orderCode ? 'has-mobile-dock' : ''}`}>
      <Header />

      {/* =========================================================
          LOADER PENGIRIMAN KOMPLEKS (EMERALD EDITION)
         ========================================================= */}
      {isSubmitting && (
        <div className="ou-submit-overlay" role="status" aria-live="polite">
          <div className="ou-submit-modal">
            <div className="ou-submit-orb-1" aria-hidden="true" />
            <div className="ou-submit-orb-2" aria-hidden="true" />

            <div className="ou-spinner-complex" aria-hidden="true">
              <span className="ou-ring-outer" />
              <span className="ou-ring-inner" />
              <span className="ou-ring-core">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </span>
            </div>

            <span className="ou-submit-kicker">UNIVERSITY PORTAL • PROCESSING</span>
            <h3 className="ou-submit-title">Mengirim Kebutuhan Kreatif</h3>
            <p className="ou-submit-stage">{SUBMIT_STAGES[submitStage]}</p>

            <div className="ou-submit-track">
              <div
                className="ou-submit-fill"
                style={{ width: `${((submitStage + 1) / SUBMIT_STAGES.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          HERO BANNER GRADASI DEEP FOREST — EMERALD
         ========================================================= */}
      <section className="ou-hero">
        <div className="ou-hero-glow-1" aria-hidden="true" />
        <div className="ou-hero-glow-2" aria-hidden="true" />
        <div className="ou-container">
          <span className="ou-kicker">UNIVERSITAS SATYA TERRA BHINNEKA</span>
          <h1 className="ou-title">Pengajuan kebutuhan kreatif</h1>
          <p className="ou-subtitle">Universitas Satya Terra Bhinneka</p>
        </div>
      </section>

      {/* =========================================================
          MAIN WORKSPACE
         ========================================================= */}
      <main className="ou-main" ref={formTopRef}>
        <div className="ou-container">
          {orderCode ? (
            /* KARTU SUKSES NOMOR ORDER UNIVERSITAS */
            <div className="ou-success-card">
              <div className="ou-success-check-wrap" aria-hidden="true">
                <svg className="ou-success-checkmark" viewBox="0 0 52 52">
                  <circle className="ou-check-circle" cx="26" cy="26" r="24" fill="none" />
                  <path className="ou-check-path" fill="none" d="M14.5 27.2l7.5 7.3 15.5-16" />
                </svg>
              </div>

              <span className="ou-success-badge">✓ PENGAJUAN KAMPUS TERSIMPAN</span>
              <h2>Terima kasih!</h2>
              <p className="ou-success-label">Nomor order Anda:</p>

              <div className="ou-code-box">
                <span className="ou-order-code">{orderCode}</span>
                <button
                  type="button"
                  className={`ou-copy-btn ${copied ? 'is-copied' : ''}`}
                  onClick={handleCopyCode}
                >
                  {copied ? 'Tersalin ✓' : 'Salin kode'}
                </button>
              </div>

              <p className="ou-success-note">
                Simpan nomor untuk melihat status, notifikasi dan hasil desain.
              </p>

              <div className="ou-success-actions">
                <button type="button" className="ou-btn-primary" onClick={goDashboard}>
                  Lacak order
                </button>
                <button type="button" className="ou-btn-dark" onClick={goDashboard}>
                  Homepage
                </button>
              </div>
            </div>
          ) : (
            /* GRID WORKSPACE RESPONSIVE */
            <div className="ou-layout">
              {/* SIDEBAR / MOBILE STEPPER */}
              <aside className="ou-sidebar">
                <div className="ou-mobile-topbar">
                  <span className="ou-mobile-badge">
                    Tahap {step}/5 • {STEPS[step - 1].short}
                  </span>
                  <div className="ou-mobile-top-actions">
                    {hasSavedDraft && (
                      <button type="button" className="ou-mini-reset" onClick={handleResetDraft}>
                        Reset
                      </button>
                    )}
                    <button type="button" className="ou-mini-track" onClick={goDashboard}>
                      Lacak →
                    </button>
                  </div>
                </div>

                {/* 5 Step Pills Grid untuk Mobile agar 100% muat di layar */}
                <div className="ou-mobile-step-grid" role="tablist" aria-label="Tahapan Pengajuan">
                  {STEPS.map((item) => (
                    <button
                      key={item.num}
                      type="button"
                      disabled={item.num > step}
                      className={`ou-m-pill ${step === item.num ? 'is-active' : ''} ${step > item.num ? 'is-done' : ''}`}
                      onClick={() => item.num <= step && goStep(item.num)}
                    >
                      <span className="ou-m-num">{step > item.num ? '✓' : item.num}</span>
                      <span className="ou-m-label">{item.short}</span>
                    </button>
                  ))}
                </div>

                {/* Desktop Vertical Stepper */}
                <ul className="ou-step-list">
                  {STEPS.map((item) => (
                    <li key={item.num}>
                      <button
                        type="button"
                        className={`ou-step-item ${step === item.num ? 'is-active' : ''} ${step > item.num ? 'is-done' : ''}`}
                        onClick={() => item.num <= step && goStep(item.num)}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="ou-sidebar-footer">
                  <button type="button" className="ou-track-link" onClick={goDashboard}>
                    Lacak pesanan →
                  </button>

                  {hasSavedDraft && (
                    <button type="button" className="ou-reset-link" onClick={handleResetDraft}>
                      Reset formulir
                    </button>
                  )}
                </div>
              </aside>

              {/* FORM CARD */}
              <form id="ou-order-form" className="ou-form-card" onSubmit={handleNext}>
                <div className="ou-progress-bars">
                  {STEPS.map((item) => (
                    <span
                      key={item.num}
                      className={`ou-bar ${item.num <= step ? 'is-filled' : ''}`}
                    />
                  ))}
                </div>

                <div className="ou-form-header-row">
                  <span className="ou-step-kicker">LANGKAH {step} DARI 5</span>
                  {hasSavedDraft && (
                    <span className="ou-autosave-tag">
                      <i /> Draft tersimpan
                    </span>
                  )}
                </div>

                {/* LANGKAH 1: INFORMASI PEMOHON */}
                {step === 1 && (
                  <div className="ou-step-pane" key="step-1">
                    <h2 className="ou-form-title">Informasi pemohon</h2>
                    <p className="ou-form-desc">
                      Lengkapi informasi civitas akademika pemohon. Field bertanda * wajib diisi.
                    </p>

                    <div className="ou-field">
                      <label>Nama lengkap Bapak/Ibu/Mahasiswa *</label>
                      <input
                        type="text"
                        required
                        placeholder="Nama lengkap Pemohon"
                        value={form.nama}
                        onChange={(e) => updateField('nama', e.target.value)}
                      />
                    </div>

                    <div className="ou-field">
                      <label>Fakultas / Program Studi / Unit *</label>
                      <select
                        required
                        value={form.unit}
                        onChange={(e) => updateField('unit', e.target.value)}
                      >
                        <option value="">Pilih fakultas / unit kampus</option>
                        {UNIV_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="ou-grid-2">
                      <div className="ou-field">
                        <label>Nomor WhatsApp *</label>
                        <input
                          type="tel"
                          inputMode="tel"
                          required
                          placeholder="08xxxxxxxxxx"
                          value={form.whatsapp}
                          onChange={(e) => updateField('whatsapp', e.target.value)}
                        />
                      </div>
                      <div className="ou-field">
                        <label>Email institusi</label>
                        <input
                          type="email"
                          inputMode="email"
                          placeholder="nama@satyaterrabhinneka.ac.id"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* LANGKAH 2: JENIS KEBUTUHAN */}
                {step === 2 && (
                  <div className="ou-step-pane" key="step-2">
                    <h2 className="ou-form-title">Jenis kebutuhan</h2>
                    <p className="ou-form-desc">
                      Pilih satu atau lebih jenis desain yang dibutuhkan (* wajib).
                    </p>

                    <div className="ou-field">
                      <label>Jenis order (dapat memilih lebih dari satu) *</label>
                      <div className="ou-check-grid">
                        {ORDER_TYPES.map((type) => {
                          const checked = form.jenisOrder.includes(type)
                          return (
                            <label
                              key={type}
                              className={`ou-check-box ${checked ? 'is-checked' : ''}`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleJenis(type)}
                              />
                              <span>{type}</span>
                            </label>
                          )
                        })}
                      </div>
                    </div>

                    <div className="ou-field">
                      <label>Ukuran / format desain</label>
                      <input
                        type="text"
                        placeholder="Contoh: Instagram 1080×1350 px / Videotron / 4×3 m"
                        value={form.ukuran}
                        onChange={(e) => updateField('ukuran', e.target.value)}
                      />
                    </div>

                    <div className="ou-field">
                      <label>Kebutuhan khusus</label>
                      <textarea
                        rows="3"
                        placeholder="Contoh: detail sertifikat, loker, moderator, atau ukuran cetak"
                        value={form.kebutuhanKhusus}
                        onChange={(e) => updateField('kebutuhanKhusus', e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* LANGKAH 3: INFORMASI KEGIATAN */}
                {step === 3 && (
                  <div className="ou-step-pane" key="step-3">
                    <h2 className="ou-form-title">Informasi kegiatan</h2>
                    <p className="ou-form-desc">
                      Lengkapi detail acara akademik atau judul utama materi desain.
                    </p>

                    <div className="ou-field">
                      <label>Nama kegiatan / headline desain *</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Kuliah Umum & Seminar Nasional Teknologi"
                        value={form.headline}
                        onChange={(e) => updateField('headline', e.target.value)}
                      />
                    </div>

                    <div className="ou-grid-2">
                      <div className="ou-field">
                        <label>Tanggal kegiatan</label>
                        <input
                          type="date"
                          value={form.tanggalKegiatan}
                          onChange={(e) => updateField('tanggalKegiatan', e.target.value)}
                        />
                      </div>
                      <div className="ou-field">
                        <label>Jam kegiatan (WIB)</label>
                        <input
                          type="text"
                          placeholder="09.00–12.00 WIB"
                          value={form.jamKegiatan}
                          onChange={(e) => updateField('jamKegiatan', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="ou-grid-2">
                      <div className="ou-field">
                        <label>Metode kegiatan</label>
                        <select
                          value={form.metode}
                          onChange={(e) => updateField('metode', e.target.value)}
                        >
                          <option value="Offline">Offline</option>
                          <option value="Online">Online</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>
                      <div className="ou-field">
                        <label>Tempat / platform kegiatan</label>
                        <input
                          type="text"
                          placeholder="Auditorium Kampus / Zoom Meeting"
                          value={form.lokasi}
                          onChange={(e) => updateField('lokasi', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="ou-field">
                      <label>Nama lengkap tamu / narasumber dan jabatan</label>
                      <textarea
                        rows="2"
                        placeholder="Nama lengkap, gelar akademik, dan jabatan/instansi"
                        value={form.narasumber}
                        onChange={(e) => updateField('narasumber', e.target.value)}
                      />
                    </div>

                    <div className="ou-field">
                      <label>Yang hadir dalam kegiatan</label>
                      <textarea
                        rows="2"
                        placeholder="Mahasiswa, dosen, tamu undangan, atau publik"
                        value={form.peserta}
                        onChange={(e) => updateField('peserta', e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* LANGKAH 4: MATERI & JADWAL */}
                {step === 4 && (
                  <div className="ou-step-pane" key="step-4">
                    <h2 className="ou-form-title">Materi &amp; jadwal</h2>
                    <p className="ou-form-desc">
                      Tentukan batas waktu selesai desain dan lampirkan tautan materi pendukung.
                    </p>

                    <div className="ou-grid-2">
                      <div className="ou-field">
                        <label>Deadline hasil desain *</label>
                        <input
                          type="date"
                          required
                          value={form.deadline}
                          onChange={(e) => updateField('deadline', e.target.value)}
                        />
                      </div>
                      <div className="ou-field">
                        <label>Tanggal posting</label>
                        <input
                          type="date"
                          value={form.tanggalPosting}
                          onChange={(e) => updateField('tanggalPosting', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="ou-field">
                      <label>Caption untuk posting Instagram</label>
                      <textarea
                        rows="3"
                        placeholder="Tulis caption atau narasi kegiatan"
                        value={form.caption}
                        onChange={(e) => updateField('caption', e.target.value)}
                      />
                    </div>

                    <div className="ou-field">
                      <label>Link Google Drive foto, logo, dan narasi</label>
                      <input
                        type="url"
                        inputMode="url"
                        placeholder="https://drive.google.com/..."
                        value={form.driveLink}
                        onChange={(e) => updateField('driveLink', e.target.value)}
                      />
                      <small className="ou-hint">
                        Pastikan akses folder dibuka untuk tim Komdigi.
                      </small>
                    </div>

                    <div className="ou-field">
                      <label>Catatan tambahan / referensi desain</label>
                      <textarea
                        rows="3"
                        placeholder="Arahan warna, referensi, dan informasi lain."
                        value={form.catatan}
                        onChange={(e) => updateField('catatan', e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* LANGKAH 5: KONFIRMASI */}
                {step === 5 && (
                  <div className="ou-step-pane" key="step-5">
                    <h2 className="ou-form-title">Konfirmasi</h2>
                    <p className="ou-form-desc">
                      Periksa kembali seluruh detail pengajuan sebelum dikirim.
                    </p>

                    <div className="ou-summary-box">
                      <div>
                        <span>Pemohon</span>
                        <strong>{form.nama || '-'}</strong>
                      </div>
                      <div>
                        <span>Fakultas / Unit</span>
                        <strong>{form.unit || '-'}</strong>
                      </div>
                      <div>
                        <span>WhatsApp</span>
                        <strong>{form.whatsapp || '-'}</strong>
                      </div>
                      <div>
                        <span>Jenis order</span>
                        <strong>{form.jenisOrder.join(', ') || '-'}</strong>
                      </div>
                      <div>
                        <span>Headline</span>
                        <strong>{form.headline || '-'}</strong>
                      </div>
                      <div>
                        <span>Tanggal kegiatan</span>
                        <strong>{form.tanggalKegiatan || '-'}</strong>
                      </div>
                      <div>
                        <span>Jam</span>
                        <strong>{form.jamKegiatan || '-'}</strong>
                      </div>
                      <div>
                        <span>Metode</span>
                        <strong>{form.metode || '-'}</strong>
                      </div>
                      <div>
                        <span>Lokasi</span>
                        <strong>{form.lokasi || '-'}</strong>
                      </div>
                      <div>
                        <span>Tamu / narasumber</span>
                        <strong>{form.narasumber || '-'}</strong>
                      </div>
                      <div>
                        <span>Peserta</span>
                        <strong>{form.peserta || '-'}</strong>
                      </div>
                      <div>
                        <span>Deadline</span>
                        <strong>{form.deadline || '-'}</strong>
                      </div>
                      <div>
                        <span>Tanggal posting</span>
                        <strong>{form.tanggalPosting || '-'}</strong>
                      </div>
                      <div>
                        <span>Link materi</span>
                        <strong>{form.driveLink || '-'}</strong>
                      </div>
                      <div>
                        <span>Caption</span>
                        <strong>{form.caption || '-'}</strong>
                      </div>
                      <div>
                        <span>Catatan</span>
                        <strong>{form.catatan || '-'}</strong>
                      </div>
                    </div>

                    {submitError && (
                      <p role="alert" style={{ color: '#dc2626', fontSize: '0.85rem', marginBottom: '12px' }}>
                        {submitError}
                      </p>
                    )}

                    <label className="ou-agree-row">
                      <input
                        type="checkbox"
                        required
                        checked={form.setuju}
                        onChange={(e) => updateField('setuju', e.target.checked)}
                      />
                      <span>
                        Saya memastikan informasi yang diberikan sudah benar dan lengkap.
                      </span>
                    </label>
                  </div>
                )}

                {/* DESKTOP INLINE ACTIONS + MOBILE FIXED BOTTOM DOCK */}
                <div className={`ou-form-actions ${step === 1 ? 'is-end' : ''}`}>
                  {step > 1 && (
                    <button
                      type="button"
                      className="ou-btn-ghost"
                      onClick={() => goStep(step - 1)}
                    >
                      Kembali
                    </button>
                  )}

                  <button
                    type="submit"
                    className="ou-btn-primary"
                    disabled={(step === 2 && form.jenisOrder.length === 0) || isSubmitting}
                  >
                    {step === 5 ? 'Kirim pengajuan' : 'Lanjutkan'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default OrderUniv