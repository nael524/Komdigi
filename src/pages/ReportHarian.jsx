import { useCallback, useEffect, useMemo, useState } from 'react'
import '../styles/Admin.css'
import logoKomdigi from '../logos/KOMDIGI LOGO.png'
import { supabase } from '../lib/supabaseClient'

const TEAM_MEMBERS = [
  { id: 'yoga', name: 'Yoga', role: 'PIC Yayasan' },
  { id: 'leoni', name: 'Leoni', role: 'PIC Universitas' },
  { id: 'fatwa', name: 'Fatwa', role: 'Design' },
  { id: 'natanael', name: 'Natanael', role: 'Design' },
  { id: 'munesh', name: 'Munesh', role: 'Fotograph' },
]

const STATUS_OPTIONS = ['On Progress', 'Revisi', 'Selesai']

function getMonthKey(dateStr) {
  if (!dateStr || dateStr.length < 7) return new Date().toISOString().slice(0, 7)
  return dateStr.slice(0, 7)
}

function formatMonthLabel(monthKey) {
  try {
    const [y, m] = monthKey.split('-').map(Number)
    return new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(y, m - 1, 1))
  } catch {
    return monthKey
  }
}

function formatTanggalSlash(dateStr) {
  if (!dateStr) return '-'
  const parts = dateStr.split('-')
  if (parts.length !== 3) return dateStr
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export default function ReportHarian({ currentUser, onBack }) {
  const isDini = currentUser?.id === 'dini'
  const currentMonthKey = new Date().toISOString().slice(0, 7)

  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  // Kak Dini bisa memilih siapa saja; anggota lain terkunci ke akun sendiri
  const [selectedMemberId, setSelectedMemberId] = useState(
    isDini ? 'all' : currentUser?.id || 'yoga'
  )
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey)

  const [showModal, setShowModal] = useState(false)
  const [editingRow, setEditingRow] = useState(null)
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    deskripsi: '',
    output: '',
    pic: currentUser?.displayName || '',
    status: 'On Progress',
    keterangan: '',
  })

  const [feedback, setFeedback] = useState({
    phase: 'idle',
    title: '',
    subtitle: '',
  })

  const fetchReportsFromDb = useCallback(async () => {
    if (!currentUser) return
    setIsLoading(true)
    try {
      let query = supabase
        .from('daily_reports')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false })

      if (!isDini) {
        query = query.eq('owner_id', currentUser.id)
      }

      const { data, error } = await query
      if (error) throw error
      setReports(data || [])
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal memuat data',
        subtitle: err?.message || 'Periksa koneksi Supabase.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1800)
    } finally {
      setIsLoading(false)
    }
  }, [currentUser, isDini])

  useEffect(() => {
    if (!currentUser) return
    fetchReportsFromDb()

    const channel = supabase
      .channel(`daily_reports_rt_${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'daily_reports' },
        () => {
          fetchReportsFromDb()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser, fetchReportsFromDb])

  // Daftar bulan otomatis terpisah dari data DB + bulan berjalan
  const availableMonths = useMemo(() => {
    const set = new Set([currentMonthKey])
    reports.forEach((r) => {
      if (r.tanggal) set.add(getMonthKey(r.tanggal))
    })
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [reports, currentMonthKey])

  const activeMemberObj = TEAM_MEMBERS.find((m) => m.id === selectedMemberId)

  const visibleRows = useMemo(() => {
    return reports.filter((r) => {
      const matchOwner =
        isDini && selectedMemberId === 'all'
          ? true
          : r.owner_id === (isDini ? selectedMemberId : currentUser?.id)
      const matchMonth = getMonthKey(r.tanggal) === selectedMonth
      return matchOwner && matchMonth
    })
  }, [reports, isDini, selectedMemberId, currentUser, selectedMonth])

  const openAddModal = () => {
    setEditingRow(null)
    setForm({
      tanggal: new Date().toISOString().slice(0, 10),
      deskripsi: '',
      output: '',
      pic: currentUser?.displayName || '',
      status: 'On Progress',
      keterangan: '',
    })
    setShowModal(true)
  }

  const openEditModal = (row) => {
    const isFinalLocked = row.status === 'Selesai' && !isDini
    if (isFinalLocked) return
    setEditingRow(row)
    setForm({
      tanggal: row.tanggal || '',
      deskripsi: row.deskripsi || '',
      output: row.output || '',
      pic: row.pic || '',
      status: row.status || 'On Progress',
      keterangan: row.keterangan || '',
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.tanggal || !form.deskripsi.trim()) {
      setFeedback({
        phase: 'error',
        title: 'Data belum lengkap',
        subtitle: 'Tanggal dan Deskripsi Pekerjaan wajib diisi.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
      return
    }

    setFeedback({
      phase: 'loading',
      title: editingRow ? 'Memperbarui report...' : 'Menyimpan Data.',
      subtitle: 'Mohon tunggu sebentar.',
    })

    try {
      if (editingRow) {
        const { data, error } = await supabase
          .from('daily_reports')
          .update({
            tanggal: form.tanggal,
            deskripsi: form.deskripsi.trim(),
            output: form.output.trim() || null,
            pic: form.pic.trim() || editingRow.pic,
            status: form.status,
            keterangan: form.keterangan.trim() || null,
          })
          .eq('id', editingRow.id)
          .select()
          .single()

        if (error) throw error
        setReports((prev) => prev.map((r) => (r.id === data.id ? data : r)))
      } else {
        const { data, error } = await supabase
          .from('daily_reports')
          .insert({
            owner_id: currentUser.id,
            owner_name: currentUser.displayName,
            tanggal: form.tanggal,
            deskripsi: form.deskripsi.trim(),
            output: form.output.trim() || null,
            pic: form.pic.trim() || currentUser.displayName,
            status: form.status,
            keterangan: form.keterangan.trim() || null,
          })
          .select()
          .single()

        if (error) throw error
        setReports((prev) => [data, ...prev])
        setSelectedMonth(getMonthKey(form.tanggal))
      }

      setShowModal(false)
      setEditingRow(null)
      setFeedback({
        phase: 'success',
        title: 'Tersimpan',
        subtitle:
          form.status === 'Selesai'
            ? 'Report dikunci sebagai Final.'
            : 'Report harian berhasil diperbarui.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1150)
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal menyimpan',
        subtitle: err?.message || 'Terjadi kesalahan saat menghubungi database.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1800)
    }
  }

  const handleDelete = async (row) => {
    if (row.status === 'Selesai' && !isDini) return
    if (!window.confirm('Apakah anda yakin menghapus Data')) return

    setFeedback({
      phase: 'loading',
      title: 'Menghapus...',
      subtitle: 'Memperbarui data',
    })

    try {
      const { error } = await supabase
        .from('daily_reports')
        .delete()
        .eq('id', row.id)

      if (error) throw error
      setReports((prev) => prev.filter((r) => r.id !== row.id))
      setFeedback({
        phase: 'success',
        title: 'Terhapus',
        subtitle: 'Data telah dihapus.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1000)
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal menghapus',
        subtitle: err?.message || 'Terjadi kesalahan.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1700)
    }
  }

  const handleDownloadCsv = () => {
    if (visibleRows.length === 0) {
      setFeedback({
        phase: 'error',
        title: 'Data kosong',
        subtitle: 'Belum ada report pada bulan & anggota yang dipilih.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
      return
    }

    const esc = (val) => `"${String(val || '').replace(/"/g, '""')}"`
    const headers = ['Tanggal', 'Deskripsi Pekerjaan', 'Output', 'PIC', 'Status', 'Keterangan']
    const lines = [
      headers.map(esc).join(','),
      ...visibleRows.map((r) =>
        [
          formatTanggalSlash(r.tanggal),
          r.deskripsi,
          r.output,
          r.pic,
          r.status,
          r.keterangan,
        ]
          .map(esc)
          .join(',')
      ),
    ]

    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const who =
      selectedMemberId === 'all' ? 'Semua_Tim' : activeMemberObj?.name || selectedMemberId
    link.href = url
    link.download = `Report_Harian_${who}_${selectedMonth}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setFeedback({
      phase: 'success',
      title: 'Berhasil diunduh',
      subtitle: `Report ${who} (${formatMonthLabel(selectedMonth)}) tersimpan.`,
    })
    setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1200)
  }

  return (
    <div className="adm-workspace">
      <div className="adm-ws-bg-grid" aria-hidden="true" />

      <header className="adm-topbar">
        <div className="adm-topbar-inner">
          <div className="adm-topbar-left">
            <button type="button" className="adm-cp-back-btn" onClick={onBack}>
              Kembali
            </button>
            <img src={logoKomdigi} alt="KOMDIGI" className="adm-topbar-logo" />
            <div>
              <span className="adm-topbar-title">Report Harian</span>
              <span className="adm-topbar-sub">
                {isDini
                  ? 'Mode Monitoring & Unduh • Kak Dini (Live DB)'
                  : `Laporan Pribadi • ${currentUser?.displayName} (Live DB)`}
              </span>
            </div>
          </div>

          <div className="adm-topbar-right">
            <button
              type="button"
              className="adm-refresh-btn"
              onClick={fetchReportsFromDb}
              disabled={isLoading}
            >
              {isLoading ? 'Syncing...' : 'Sync'}
            </button>

            <select
              className="adm-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Pilih bulan"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            {isDini ? (
              <button
                type="button"
                className="adm-rh-download-btn"
                onClick={handleDownloadCsv}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Unduh Excel/CSV</span>
              </button>
            ) : (
              <button
                type="button"
                className="adm-cp-add-top-btn"
                onClick={openAddModal}
              >
                + Tambah Report
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="adm-main">
        <div className="adm-cp-sheet-wrap">
          {isDini && (
            <div className="adm-rh-member-tabs">
              <button
                type="button"
                className={`adm-pill-btn ${selectedMemberId === 'all' ? 'is-active' : ''}`}
                onClick={() => setSelectedMemberId('all')}
              >
                Semua Tim ({reports.filter((r) => getMonthKey(r.tanggal) === selectedMonth).length})
              </button>
              {TEAM_MEMBERS.map((m) => {
                const count = reports.filter(
                  (r) => r.owner_id === m.id && getMonthKey(r.tanggal) === selectedMonth
                ).length
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`adm-pill-btn ${selectedMemberId === m.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedMemberId(m.id)}
                  >
                    {m.name} ({count})
                  </button>
                )
              })}
            </div>
          )}

          <div className="adm-cp-table-scroll">
            <table className="adm-rh-table">
              <thead>
                <tr>
                  <th className="th-tanggal">Tanggal</th>
                  <th className="th-deskripsi">Deskripsi Pekerjaan</th>
                  <th className="th-output">Output</th>
                  <th className="th-pic">PIC</th>
                  <th className="th-status">Status</th>
                  <th className="th-ket">Keterangan</th>
                  <th className="th-aksi">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && reports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="adm-cp-empty-cell">
                      Memuat report dari database...
                    </td>
                  </tr>
                ) : visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="adm-cp-empty-cell">
                      {isDini
                        ? `Belum ada report pada bulan ${formatMonthLabel(selectedMonth)}.`
                        : `Belum ada report Anda pada bulan ${formatMonthLabel(selectedMonth)}. Klik "+ Tambah Report".`}
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const isFinal = row.status === 'Selesai'
                    const lockedForUser = isFinal && !isDini

                    return (
                      <tr key={row.id}>
                        <td className="is-center">{formatTanggalSlash(row.tanggal)}</td>
                        <td className="adm-rh-desc">{row.deskripsi}</td>
                        <td className="adm-rh-output">
                          {row.output ? (
                            /^https?:\/\//i.test(row.output) ? (
                              <a
                                href={row.output}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="adm-materi-link"
                              >
                                {row.output}
                              </a>
                            ) : (
                              row.output
                            )
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="is-center">{row.pic}</td>
                        <td className="is-center">
                          <span
                            className={`adm-rh-status-pill is-${row.status
                              .toLowerCase()
                              .replace(/\s/g, '')}`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="adm-rh-ket">{row.keterangan || '-'}</td>
                        <td className="is-center">
                          {lockedForUser ? (
                            <span className="adm-rh-locked-tag">Final</span>
                          ) : (
                            <div className="adm-rh-row-actions">
                              <button
                                type="button"
                                className="adm-rh-edit-btn"
                                onClick={() => openEditModal(row)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="adm-task-del-btn"
                                onClick={() => handleDelete(row)}
                                aria-label="Hapus"
                              >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                  <line x1="18" y1="6" x2="6" y2="18" />
                                  <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {showModal && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowModal(false)}
        >
          <form
            className="adm-cp-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
          >
            <div className="adm-spectrum-line" aria-hidden="true" />
            <div className="adm-task-modal-head">
              <h3>{editingRow ? 'Edit Report Harian' : 'Tambah Report Harian'}</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Tutup"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Tanggal *</label>
                <input
                  type="date"
                  required
                  value={form.tanggal}
                  onChange={(e) => setForm((p) => ({ ...p, tanggal: e.target.value }))}
                />
              </div>
              <div className="adm-task-form-group">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="adm-task-form-group">
              <label>Deskripsi Pekerjaan *</label>
              <textarea
                rows="4"
                required
                placeholder="Deskripsi Kerjaan"
                value={form.deskripsi}
                onChange={(e) => setForm((p) => ({ ...p, deskripsi: e.target.value }))}
              />
            </div>

            <div className="adm-task-form-group">
              <label>Output (Link Drive / Hasil)</label>
              <input
                type="text"
                placeholder="https://drive.google.com/..."
                value={form.output}
                onChange={(e) => setForm((p) => ({ ...p, output: e.target.value }))}
              />
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>PIC</label>
                <input
                  type="text"
                  value={form.pic}
                  onChange={(e) => setForm((p) => ({ ...p, pic: e.target.value }))}
                />
              </div>
              <div className="adm-task-form-group">
                <label>Keterangan</label>
                <input
                  type="text"
                  placeholder="Catatan tambahan..."
                  value={form.keterangan}
                  onChange={(e) => setForm((p) => ({ ...p, keterangan: e.target.value }))}
                />
              </div>
            </div>

            {form.status === 'Selesai' && !isDini && (
              <div className="adm-rh-warning-note">
                Setelah disimpan dengan status <strong>Selesai</strong>, baris ini akan terkunci (Final) dan tidak dapat diedit kembali.
              </div>
            )}

            <button type="submit" className="adm-blue-submit-btn">
              Simpan
            </button>
          </form>
        </div>
      )}

      {feedback.phase !== 'idle' && (
        <div className="adm-loader-overlay" role="status" aria-live="polite">
          <div className="adm-loader-popup">
            {feedback.phase === 'loading' && <div className="adm-spinner-ring" />}
            {feedback.phase === 'success' && (
              <div className="adm-success-circle">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}
            {feedback.phase === 'error' && (
              <div className="adm-error-circle">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
            )}
            <h3>{feedback.title}</h3>
            <p>{feedback.subtitle}</p>
          </div>
        </div>
      )}
    </div>
  )
}