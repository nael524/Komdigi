import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import '../styles/Order.css'

const PORTAL_TABS = [
  { id: 'ALL', label: 'Semua Order' },
  { id: 'UNIV', label: 'Universitas' },
  { id: 'YPSIM', label: 'Yayasan / Sekolah' },
  { id: 'PODCAST', label: 'Booking Podcast' },
  { id: 'READY', label: 'Hasil Siap Diperiksa' },
  { id: 'APPROVED', label: 'Sudah Disetujui / Terjadwal' },
]

function isPodcastOrder(order) {
  if (!order) return false
  if ((order.order_code || '').toUpperCase().startsWith('POD-')) return true
  if (Array.isArray(order.jenis_order)) {
    return order.jenis_order.some((j) =>
      String(j).toLowerCase().includes('podcast')
    )
  }
  return String(order.headline || '').toUpperCase().startsWith('[PODCAST]')
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

function getStatusTone(order) {
  if (order?.is_approved || order?.status === 'Disetujui' || order?.status === 'Akan Dilaksanakan') {
    return 'is-approved'
  }
  if (order?.status === 'Ditolak' || order?.status === 'Dibatalkan') {
    return 'is-revision'
  }
  if (isPodcastOrder(order)) {
    return 'is-pending'
  }
  if (order?.status === 'Revisi Diajukan') return 'is-revision'
  if (order?.design_result_url || order?.status === 'Selesai') return 'is-pending'
  return 'is-process'
}

function getDisplayStatusLabel(order) {
  const podcast = isPodcastOrder(order)

  if (podcast) {
    if (order?.is_approved || order?.status === 'Disetujui' || order?.status === 'Akan Dilaksanakan') {
      return 'Jadwal Disetujui • Akan Dilaksanakan'
    }
    if (order?.status === 'Ditolak' || order?.status === 'Dibatalkan') {
      return 'Jadwal Ditolak / Perlu Reschedule'
    }
    return 'Menunggu Persetujuan Jadwal Admin'
  }

  if (order?.is_approved || order?.status === 'Disetujui') {
    return 'Desain disetujui (Final)'
  }
  if (order?.status === 'Revisi Diajukan') {
    return 'Revisi diajukan'
  }
  if (order?.design_result_url || order?.status === 'Selesai') {
    return 'Hasil desain siap diperiksa'
  }
  if (order?.status === 'Dalam pengerjaan') {
    return 'Dalam pengerjaan'
  }
  return 'Order baru (Dalam antrean)'
}

function getCodeMatchScore(orderCode, query) {
  const code = (orderCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  const rawCode = (orderCode || '').toUpperCase()
  const qRaw = (query || '').trim().toUpperCase()
  const qClean = qRaw.replace(/[^A-Z0-9]/g, '')

  if (!qClean) return 999
  if (rawCode === qRaw || code === qClean) return 0
  if (rawCode.startsWith(qRaw) || code.startsWith(qClean)) return 1
  if (rawCode.includes(qRaw) || code.includes(qClean)) return 2

  const codeDigits = code.replace(/\D/g, '')
  const queryDigits = qClean.replace(/\D/g, '')
  if (codeDigits && queryDigits && codeDigits.length === queryDigits.length) {
    let diffChars = 0
    for (let i = 0; i < codeDigits.length; i += 1) {
      if (codeDigits[i] !== queryDigits[i]) diffChars += 1
    }
    if (diffChars <= 2) return 3 + diffChars
  }

  return 999
}

function Order({ onNavigatePortal }) {
  const [searchCode, setSearchCode] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [ordersList, setOrdersList] = useState([])
  const [portalFilter, setPortalFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('newest')

  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [showRevisionForm, setShowRevisionForm] = useState(false)
  const [revisionInput, setRevisionInput] = useState('')
  const detailCardRef = useRef(null)

  const handleGoPortal = (path) => {
    if (onNavigatePortal) {
      onNavigatePortal(path)
      return
    }
    window.history.pushState({ fromInternal: true }, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const fetchOrders = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('creative_orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      const rows = data || []
      setOrdersList(rows)

      setSelectedOrder((prev) => {
        if (!prev) return null
        return rows.find((r) => r.id === prev.id) || prev
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Gagal memuat data pengajuan dari database.',
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()

    const channel = supabase
      .channel('public_order_tracking_sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'creative_orders' },
        () => {
          fetchOrders()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchOrders])

  const nearMatches = useMemo(() => {
    const q = searchCode.trim()
    if (!q) return []
    return ordersList
      .map((item) => ({
        item,
        score: getCodeMatchScore(item.order_code, q),
      }))
      .filter((entry) => entry.score < 999)
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((entry) => entry.item)
  }, [ordersList, searchCode])

  const openOrderDetail = (order, infoMessage = '') => {
    setSelectedOrder(order)
    setSearchCode(order.order_code)
    setShowRevisionForm(false)
    setRevisionInput('')
    setFeedback(
      infoMessage ? { type: 'success', text: infoMessage } : { type: '', text: '' }
    )
    if (detailCardRef.current) {
      const y = detailCardRef.current.getBoundingClientRect().top + window.scrollY - 84
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const handleCloseDetail = () => {
    setSelectedOrder(null)
    setSearchCode('')
    setShowRevisionForm(false)
    setRevisionInput('')
    setFeedback({ type: '', text: '' })
  }

  const handleTrackOrder = async (e) => {
    e.preventDefault()
    const cleanQuery = searchCode.trim().toUpperCase()
    if (!cleanQuery) {
      setFeedback({
        type: 'error',
        text: 'Masukkan kode order terlebih dahulu (contoh: POD-UNV-4821, SCH-4821, atau UNV-1029).',
      })
      return
    }

    setIsSearching(true)
    setFeedback({ type: '', text: '' })
    setShowRevisionForm(false)

    try {
      const { data, error } = await supabase
        .from('creative_orders')
        .select('*')
        .ilike('order_code', `%${cleanQuery}%`)
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error

      const candidates = data && data.length > 0 ? data : nearMatches

      if (!candidates || candidates.length === 0) {
        setSelectedOrder(null)
        setFeedback({
          type: 'error',
          text: `Nomor order "${cleanQuery}" maupun kode yang mendekati tidak ditemukan.`,
        })
        return
      }

      const ranked = [...candidates].sort(
        (a, b) =>
          getCodeMatchScore(a.order_code, cleanQuery) -
          getCodeMatchScore(b.order_code, cleanQuery)
      )

      const bestMatch = ranked[0]
      const isExact =
        bestMatch.order_code.toUpperCase() === cleanQuery ||
        bestMatch.order_code.replace(/[^A-Z0-9]/gi, '').toUpperCase() ===
          cleanQuery.replace(/[^A-Z0-9]/gi, '')

      openOrderDetail(
        bestMatch,
        isExact
          ? ''
          : `Menampilkan kode yang paling mendekati "${cleanQuery}": ${bestMatch.order_code}`
      )
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Terjadi kesalahan saat melacak kode order.',
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleApproveDesign = async () => {
    if (!selectedOrder || selectedOrder.is_approved || actionLoading) return
    if (isPodcastOrder(selectedOrder)) return
    if (!selectedOrder.design_result_url) return

    setActionLoading(true)
    setFeedback({ type: '', text: '' })

    try {
      const nowIso = new Date().toISOString()
      const { data, error } = await supabase
        .from('creative_orders')
        .update({
          is_approved: true,
          status: 'Disetujui',
          approved_at: nowIso,
          admin_note:
            'Desain telah disetujui oleh pemohon (Final). Tidak ada pengajuan revisi lanjutan.',
        })
        .eq('id', selectedOrder.id)
        .select()
        .single()

      if (error) throw error

      setSelectedOrder(data)
      setOrdersList((prev) => prev.map((item) => (item.id === data.id ? data : item)))
      setShowRevisionForm(false)
      setFeedback({
        type: 'success',
        text: 'Desain telah disetujui dan dinyatakan siap digunakan. Pengajuan revisi ditutup permanen.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Gagal menyetujui desain.',
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleSubmitRevision = async (e) => {
    e.preventDefault()
    if (!selectedOrder || selectedOrder.is_approved || actionLoading) return
    if (isPodcastOrder(selectedOrder)) return
    if (!selectedOrder.design_result_url) return

    const note = revisionInput.trim()
    if (!note) return

    setActionLoading(true)
    setFeedback({ type: '', text: '' })

    try {
      const nextCount = (selectedOrder.revision_count || 0) + 1
      const timestampLabel = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date())

      const entryLine = `[Revisi #${nextCount} • ${timestampLabel}] ${note}`
      const combinedNotes = selectedOrder.revision_notes
        ? `${entryLine}\n${selectedOrder.revision_notes}`
        : entryLine

      const { data, error } = await supabase
        .from('creative_orders')
        .update({
          status: 'Revisi Diajukan',
          revision_notes: combinedNotes,
          revision_count: nextCount,
          admin_note: `Revisi ke-${nextCount} diajukan oleh pemohon dan sedang diproses ulang oleh tim.`,
        })
        .eq('id', selectedOrder.id)
        .select()
        .single()

      if (error) throw error

      setSelectedOrder(data)
      setOrdersList((prev) => prev.map((item) => (item.id === data.id ? data : item)))
      setRevisionInput('')
      setShowRevisionForm(false)
      setFeedback({
        type: 'success',
        text: `Catatan revisi ke-${nextCount} berhasil dikirim ke tim kreatif.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Gagal mengirim catatan revisi.',
      })
    } finally {
      setActionLoading(false)
    }
  }

  const filteredAndSortedOrders = useMemo(() => {
    const q = searchCode.trim()
    return ordersList
      .filter((item) => {
        if (portalFilter === 'UNIV') return item.portal_type === 'UNIV'
        if (portalFilter === 'YPSIM') return item.portal_type === 'YPSIM'
        if (portalFilter === 'PODCAST') return isPodcastOrder(item)
        if (portalFilter === 'READY') {
          return (
            !isPodcastOrder(item) &&
            !item.is_approved &&
            (Boolean(item.design_result_url) || item.status === 'Selesai')
          )
        }
        if (portalFilter === 'APPROVED') {
          return (
            Boolean(item.is_approved) ||
            item.status === 'Disetujui' ||
            item.status === 'Akan Dilaksanakan'
          )
        }
        return true
      })
      .sort((a, b) => {
        if (q) {
          const scoreA = getCodeMatchScore(a.order_code, q)
          const scoreB = getCodeMatchScore(b.order_code, q)
          if (scoreA !== scoreB) return scoreA - scoreB
        }
        if (sortBy === 'oldest') {
          return new Date(a.created_at) - new Date(b.created_at)
        }
        if (sortBy === 'deadline') {
          return new Date(a.deadline || '2099-12-31') - new Date(b.deadline || '2099-12-31')
        }
        return new Date(b.created_at) - new Date(a.created_at)
      })
  }, [ordersList, portalFilter, sortBy, searchCode])

  const selectedIsPodcast = isPodcastOrder(selectedOrder)
  const isApprovedOrScheduled = Boolean(
    selectedOrder?.is_approved ||
      selectedOrder?.status === 'Disetujui' ||
      selectedOrder?.status === 'Akan Dilaksanakan'
  )
  const hasDesignLinkSent = Boolean(
    selectedOrder?.design_result_url && selectedOrder.design_result_url.trim().length > 0
  )
  const canReviewOrRevise = !selectedIsPodcast && hasDesignLinkSent && !isApprovedOrScheduled

  return (
    <div className="ord-page">
      <Header onOpenOrderModal={() => handleGoPortal('/orderypsim')} />

      {/* 1. HERO BANNER */}
      <section className="ord-hero">
        <div className="ord-container">
          <span className="ord-kicker">TRACK REQUEST</span>
          <h1 className="ord-hero-title">Lacak pengajuan Anda</h1>
          <p className="ord-hero-sub">
            Masukkan nomor order desain maupun booking podcast untuk memeriksa persetujuan dan status pelaksanaan.
          </p>
        </div>
      </section>

      {/* 2. PANEL PELACAKAN & DETAIL ORDER */}
      <main className="ord-main" ref={detailCardRef}>
        <div className="ord-container">
          <section className="ord-track-card" aria-label="Panel Pelacakan Order">
            <form className="ord-search-bar" onSubmit={handleTrackOrder}>
              <div className="ord-input-wrap">
                <input
                  type="text"
                  className="ord-search-input"
                  placeholder="Ketik kode order (misal: POD-UNV-4821, SCH-4821, atau UNV-1029)"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  aria-label="Nomor order"
                />
                {searchCode && (
                  <button
                    type="button"
                    className="ord-clear-input-btn"
                    onClick={handleCloseDetail}
                    aria-label="Bersihkan pencarian"
                  >
                    ✕
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="ord-search-btn"
                disabled={isSearching}
              >
                {isSearching ? 'Mencari...' : 'Lacak order'}
              </button>
            </form>

            {searchCode.trim().length > 0 &&
              nearMatches.length > 0 &&
              (!selectedOrder ||
                selectedOrder.order_code.toUpperCase() !== searchCode.trim().toUpperCase()) && (
                <div className="ord-near-matches" aria-label="Kode order yang mendekati">
                  <span className="ord-near-label">Kode yang mendekati:</span>
                  <div className="ord-near-chips">
                    {nearMatches.map((match) => (
                      <button
                        key={match.id}
                        type="button"
                        className="ord-near-chip"
                        onClick={() => openOrderDetail(match)}
                      >
                        <strong>{match.order_code}</strong>
                        <span>{match.headline}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {feedback.text && (
              <div
                role="alert"
                className={`ord-alert ${
                  feedback.type === 'error' ? 'is-error' : 'is-success'
                }`}
              >
                {feedback.text}
              </div>
            )}

            {!selectedOrder ? (
              <div className="ord-standby-prompt">
                <div className="ord-standby-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
                <div className="ord-standby-copy">
                  <h3>Detail pengajuan siap ditampilkan</h3>
                  <p>
                    Masukkan nomor order Anda pada kolom di atas atau pilih pengajuan dari daftar antrean di bawah.
                  </p>
                </div>
                <div className="ord-standby-cta-group">
                  <button
                    type="button"
                    className="ord-btn ord-btn-outline"
                    onClick={() => handleGoPortal('/orderypsim')}
                  >
                    + Order Yayasan
                  </button>
                  <button
                    type="button"
                    className="ord-btn ord-btn-revision"
                    onClick={() => handleGoPortal('/orderuniv')}
                  >
                    + Order Universitas
                  </button>
                  <button
                    type="button"
                    className="ord-btn ord-btn-approve"
                    onClick={() => handleGoPortal('/pengajuanpodcast')}
                  >
                    + Booking Podcast
                  </button>
                </div>
              </div>
            ) : (
              /* DETAIL ORDER TERPILIH */
              <div className="ord-detail-body">
                <div className="ord-detail-top-bar">
                  <div className="ord-code-meta">
                    <span>{selectedOrder.order_code}</span>
                    <span>•</span>
                    <span>
                      {selectedOrder.portal_type === 'UNIV'
                        ? 'UNIVERSITAS'
                        : 'SEKOLAH / YAYASAN'}
                    </span>
                    {selectedIsPodcast && (
                      <>
                        <span>•</span>
                        <span>BOOKING PODCAST</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className="ord-close-detail-btn"
                    onClick={handleCloseDetail}
                  >
                    Tutup detail ✕
                  </button>
                </div>

                <h2 className="ord-detail-title">{selectedOrder.headline}</h2>

                <div className="ord-status-row">
                  <span className={`ord-status-pill ${getStatusTone(selectedOrder)}`}>
                    {getDisplayStatusLabel(selectedOrder)}
                  </span>

                  {!selectedIsPodcast && selectedOrder.revision_count > 0 && (
                    <span className="ord-rev-counter">
                      Revisi ke-{selectedOrder.revision_count}
                    </span>
                  )}
                </div>

                <div className="ord-info-grid">
                  <div className="ord-info-item">
                    <span>Pemohon</span>
                    <strong>{selectedOrder.nama || '-'}</strong>
                  </div>

                  <div className="ord-info-item">
                    <span>Unit</span>
                    <strong>{selectedOrder.unit || '-'}</strong>
                  </div>

                  <div className="ord-info-item">
                    <span>Jenis order</span>
                    <strong>
                      {Array.isArray(selectedOrder.jenis_order) &&
                      selectedOrder.jenis_order.length > 0
                        ? selectedOrder.jenis_order.join(', ')
                        : '-'}
                    </strong>
                  </div>

                  <div className="ord-info-item">
                    <span>PIC Divisi</span>
                    <strong>{selectedOrder.pic_name || 'Menunggu penugasan PIC'}</strong>
                  </div>

                  <div className="ord-info-item">
                    <span>{selectedIsPodcast ? 'Tanggal Rekaman' : 'Deadline'}</span>
                    <strong>{formatTanggalIndo(selectedOrder.deadline)}</strong>
                  </div>

                  <div className="ord-info-item">
                    <span>{selectedIsPodcast ? 'Status Pelaksanaan' : 'Hasil'}</span>
                    <strong>
                      {selectedIsPodcast
                        ? isApprovedOrScheduled
                          ? 'Disetujui Admin • Akan Dilaksanakan'
                          : selectedOrder.status === 'Ditolak'
                          ? 'Jadwal Ditolak'
                          : 'Menunggu Persetujuan Admin'
                        : hasDesignLinkSent
                        ? isApprovedOrScheduled
                          ? 'File final siap digunakan'
                          : 'Link hasil desain tersedia'
                        : 'Belum dikirim tim kreatif'}
                    </strong>
                  </div>
                </div>

                {selectedIsPodcast && selectedOrder.catatan && (
                  <div className="ord-podcast-brief-box">
                    <span>Detail Sesi Podcast</span>
                    <p>{selectedOrder.catatan}</p>
                  </div>
                )}

                {/* =========================================================
                    KONDISI AKSI:
                    A. BOOKING PODCAST -> HANYA MENUNGGU PERSETUJUAN JADWAL ADMIN
                    B. ORDER DESAIN -> BUKA HASIL / SETUJUI / REVISI
                   ========================================================= */}
                {selectedIsPodcast ? (
                  isApprovedOrScheduled ? (
                    <div className="ord-podcast-approved-banner">
                      <div className="ord-pod-banner-badge">✓ DISETUJUI ADMIN</div>
                      <div>
                        <strong>Jadwal Rekaman Podcast Akan Dilaksanakan</strong>
                        <p>
                          Pengajuan sesi podcast Anda telah disetujui oleh Admin{' '}
                          {selectedOrder.pic_name || 'KOMDIGI'}. Silakan hadir sesuai jadwal pada{' '}
                          <b>{formatTanggalIndo(selectedOrder.deadline)}</b> di{' '}
                          <b>{selectedOrder.lokasi || 'Studio Podcast KOMDIGI'}</b>.
                        </p>
                      </div>
                    </div>
                  ) : selectedOrder.status === 'Ditolak' ? (
                    <div className="ord-alert is-error">
                      Jadwal podcast belum dapat disetujui. Silakan hubungi PIC{' '}
                      {selectedOrder.pic_name || 'KOMDIGI'} untuk penjadwalan ulang.
                    </div>
                  ) : (
                    <div className="ord-podcast-waiting-banner">
                      <span className="ord-pod-wait-dot" aria-hidden="true" />
                      <div>
                        <strong>Menunggu Persetujuan Admin</strong>
                        <p>
                          Pengajuan jadwal podcast Anda sedang ditinjau oleh Admin{' '}
                          {selectedOrder.pic_name || 'KOMDIGI'}. Begitu disetujui, sesi rekaman akan langsung dijadwalkan untuk dilaksanakan.
                        </p>
                      </div>
                    </div>
                  )
                ) : isApprovedOrScheduled ? (
                  <div className="ord-action-row">
                    {hasDesignLinkSent && (
                      <a
                        href={selectedOrder.design_result_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ord-btn ord-btn-approve"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M15 3h6v6" />
                          <path d="M10 14 21 3" />
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        </svg>
                        <span>Buka hasil desain final</span>
                      </a>
                    )}
                    <span className="ord-locked-hint">
                      ✓ Desain telah Anda setujui — pengajuan selesai &amp; terkunci
                    </span>
                  </div>
                ) : canReviewOrRevise ? (
                  <div className="ord-action-row">
                    <a
                      href={selectedOrder.design_result_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ord-btn ord-btn-outline"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h6v6" />
                        <path d="M10 14 21 3" />
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      </svg>
                      <span>Buka hasil desain</span>
                    </a>

                    <button
                      type="button"
                      className="ord-btn ord-btn-approve"
                      disabled={actionLoading}
                      onClick={handleApproveDesign}
                    >
                      {actionLoading ? 'Memproses...' : 'Setujui desain'}
                    </button>

                    <button
                      type="button"
                      className="ord-btn ord-btn-revision"
                      disabled={actionLoading}
                      onClick={() => setShowRevisionForm((prev) => !prev)}
                    >
                      {showRevisionForm ? 'Tutup form revisi' : 'Ajukan revisi'}
                    </button>
                  </div>
                ) : (
                  <div className="ord-waiting-design-box">
                    <span>
                      Hasil desain belum dikirim oleh tim kreatif. Tombol <strong>Setujui desain</strong> dan <strong>Ajukan revisi</strong> akan otomatis aktif setelah tim mengirimkan link hasil desain.
                    </span>
                  </div>
                )}

                {showRevisionForm && canReviewOrRevise && (
                  <form className="ord-revision-box" onSubmit={handleSubmitRevision}>
                    <label htmlFor="ord-rev-textarea">
                      Catatan revisi berdasarkan hasil desain *
                    </label>
                    <textarea
                      id="ord-rev-textarea"
                      rows="3"
                      required
                      placeholder="Tuliskan bagian dari link hasil desain yang perlu diperbaiki..."
                      value={revisionInput}
                      onChange={(e) => setRevisionInput(e.target.value)}
                    />
                    <div className="ord-revision-actions">
                      <button
                        type="button"
                        className="ord-btn-cancel"
                        onClick={() => setShowRevisionForm(false)}
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="ord-btn ord-btn-revision"
                        disabled={actionLoading || !revisionInput.trim()}
                      >
                        {actionLoading ? 'Mengirim revisi...' : 'Kirim catatan revisi'}
                      </button>
                    </div>
                  </form>
                )}

                {!selectedIsPodcast && selectedOrder.revision_notes && (
                  <div className="ord-revision-history">
                    <span className="ord-rev-history-title">
                      Riwayat catatan revisi:
                    </span>
                    <pre className="ord-rev-history-text">
                      {selectedOrder.revision_notes}
                    </pre>
                  </div>
                )}

                <p className="ord-bottom-notif">
                  Notifikasi:{' '}
                  {selectedOrder.admin_note
                    ? selectedOrder.admin_note
                    : selectedIsPodcast
                    ? isApprovedOrScheduled
                      ? 'Jadwal podcast telah disetujui dan akan dilaksanakan sesuai rencana.'
                      : 'Pengajuan booking podcast sedang menunggu persetujuan Admin.'
                    : isApprovedOrScheduled
                    ? 'Desain telah disetujui dan dinyatakan final.'
                    : hasDesignLinkSent
                    ? 'Link hasil desain telah dikirim. Silakan periksa sebelum menyetujui atau mengajukan revisi.'
                    : 'Pengajuan sedang diproses oleh tim kreatif.'}
                </p>
              </div>
            )}
          </section>

          {/* 3. DAFTAR SEMUA ORDER */}
          <section className="ord-list-section" aria-labelledby="ord-list-heading">
            <div className="ord-list-header">
              <div>
                <span className="ord-list-kicker">DATABASE ANTREAN</span>
                <h2 id="ord-list-heading">Daftar Pengajuan Kreatif &amp; Podcast</h2>
              </div>

              <div className="ord-controls-row">
                <div className="ord-filter-tabs" role="tablist" aria-label="Filter kategori order">
                  {PORTAL_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={portalFilter === tab.id}
                      className={`ord-tab-btn ${
                        portalFilter === tab.id ? 'is-active' : ''
                      }`}
                      onClick={() => setPortalFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <select
                  className="ord-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Urutkan daftar order"
                >
                  <option value="newest">Terbaru masuk</option>
                  <option value="deadline">Jadwal / Deadline terdekat</option>
                  <option value="oldest">Terlama masuk</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="ord-cards-grid">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="ord-item-card ord-skeleton-card">
                    <div className="ord-skel-line w-40" />
                    <div className="ord-skel-line w-80 h-md" />
                    <div className="ord-skel-line w-60" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedOrders.length === 0 ? (
              <div className="ord-list-empty">
                Tidak ada pengajuan yang sesuai dengan filter atau pencarian saat ini.
              </div>
            ) : (
              <div className="ord-cards-grid">
                {filteredAndSortedOrders.map((item) => {
                  const podcast = isPodcastOrder(item)
                  const approved = Boolean(
                    item.is_approved ||
                      item.status === 'Disetujui' ||
                      item.status === 'Akan Dilaksanakan'
                  )
                  const isCurrent = selectedOrder?.id === item.id

                  return (
                    <article
                      key={item.id}
                      onClick={() => openOrderDetail(item)}
                      className={`ord-item-card ${isCurrent ? 'is-selected' : ''}`}
                    >
                      <div className="ord-item-top">
                        <span
                          className={`ord-portal-tag ${
                            item.portal_type === 'UNIV' ? 'is-univ' : 'is-ypsim'
                          }`}
                        >
                          {item.order_code} •{' '}
                          {item.portal_type === 'UNIV' ? 'UNIVERSITAS' : 'YAYASAN'}
                        </span>
                        <span className={`ord-mini-status ${getStatusTone(item)}`}>
                          {podcast
                            ? approved
                              ? 'Disetujui • Akan Dilaksanakan'
                              : 'Menunggu Persetujuan'
                            : approved
                            ? 'Disetujui'
                            : item.design_result_url || item.status === 'Selesai'
                            ? 'Hasil Siap'
                            : item.status || 'Antrean'}
                        </span>
                      </div>

                      <h3 className="ord-item-title">{item.headline}</h3>
                      <p className="ord-item-sub">
                        {item.nama} — {item.unit}
                      </p>

                      <div className="ord-item-bottom">
                        <span>
                          {podcast ? 'Jadwal: ' : 'Deadline: '}
                          {formatTanggalIndo(item.deadline)}
                        </span>
                        <span className="ord-item-cta">
                          {podcast
                            ? approved
                              ? 'Lihat jadwal →'
                              : 'Cek persetujuan →'
                            : item.design_result_url
                            ? 'Periksa hasil →'
                            : 'Lihat status →'}
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Order