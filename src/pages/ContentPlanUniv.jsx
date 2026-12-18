import { useCallback, useEffect, useMemo, useState } from 'react'
import '../styles/Admin.css'
import logoUstb from '../logos/ST Bhinneka.png'
import { supabase } from '../lib/supabaseClient'

const PORTAL_TYPE = 'UNIV'
const CONTENT_TYPES = ['Reels', 'Carousel', 'Single Post', 'Story']
const DEFAULT_PILLARS = ['Education', 'Informative', 'Promotion', 'Collabs', 'Branding']
const COLOR_GRIDS = ['PUTIH', 'BIRU', 'KUNING', 'MERAH']
const UPLOAD_STATUSES = ['Ideation', 'On Progress', 'Siap Post', 'Posted']

export default function ContentPlanUniv({ currentUser, onBack }) {
  const canEdit = currentUser?.id === 'leoni'

  const [pillars, setPillars] = useState(DEFAULT_PILLARS)
  const [newPillar, setNewPillar] = useState('')
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [filterPillar, setFilterPillar] = useState('all')
  const [form, setForm] = useState({
    date_post: '',
    content_type: 'Reels',
    content_pillar: 'Education',
    program: '',
    brief: '',
    jam_posting: '09.30',
    caption: '',
    color_grid: 'PUTIH',
    referensi: '',
    hasil: '',
    status_upload: 'Ideation',
  })

  const [feedback, setFeedback] = useState({
    phase: 'idle',
    title: '',
    subtitle: '',
  })

  const fetchPillarsFromDb = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('content_pillars')
        .select('name')
        .eq('portal_type', PORTAL_TYPE)
        .order('created_at', { ascending: true })

      if (error) throw error
      const dbNames = (data || []).map((d) => d.name)
      const merged = Array.from(new Set([...DEFAULT_PILLARS, ...dbNames]))
      setPillars(merged)
    } catch {
      setPillars(DEFAULT_PILLARS)
    }
  }, [])

  const fetchRowsFromDb = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('content_plans')
        .select('*')
        .eq('portal_type', PORTAL_TYPE)
        .order('date_post', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) throw error
      setRows(data || [])
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal memuat data',
        subtitle: err?.message || 'Periksa koneksi database.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1700)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPillarsFromDb()
    fetchRowsFromDb()

    const channel = supabase
      .channel('cp_univ_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'content_plans' },
        () => fetchRowsFromDb()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'content_pillars' },
        () => fetchPillarsFromDb()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchPillarsFromDb, fetchRowsFromDb])

  const filteredRows = useMemo(() => {
    if (filterPillar === 'all') return rows
    return rows.filter((r) => r.content_pillar === filterPillar)
  }, [rows, filterPillar])

  const handleAddPillar = async () => {
    if (!canEdit) return
    const clean = newPillar.trim()
    if (!clean) return
    if (pillars.some((p) => p.toLowerCase() === clean.toLowerCase())) {
      setForm((prev) => ({ ...prev, content_pillar: clean }))
      setNewPillar('')
      return
    }

    try {
      const { error } = await supabase
        .from('content_pillars')
        .insert({ portal_type: PORTAL_TYPE, name: clean })

      if (error && error.code !== '23505') throw error
      setPillars((prev) => [...prev, clean])
      setForm((prev) => ({ ...prev, content_pillar: clean }))
      setNewPillar('')
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal menambah pillar',
        subtitle: err?.message || 'Terjadi kesalahan.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canEdit) return

    if (!form.date_post || !form.program.trim()) {
      setFeedback({
        phase: 'error',
        title: 'Gagal menyimpan!',
        subtitle: 'Tanggal & Program wajib diisi.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
      return
    }

    setFeedback({
      phase: 'loading',
      title: 'Menyimpan ke database...',
      subtitle: 'Mohon tunggu sebentar.',
    })

    try {
      const { data, error } = await supabase
        .from('content_plans')
        .insert({
          portal_type: PORTAL_TYPE,
          date_post: form.date_post,
          content_type: form.content_type,
          content_pillar: form.content_pillar,
          program: form.program.trim(),
          brief: form.brief.trim() || null,
          jam_posting: form.jam_posting.trim() || '09.30',
          caption: form.caption.trim() || null,
          color_grid: form.color_grid,
          referensi: form.referensi.trim() || null,
          hasil: form.hasil.trim() || null,
          status_upload: form.status_upload,
          created_by: currentUser?.displayName || 'Leoni',
        })
        .select()
        .single()

      if (error) throw error

      setRows((prev) => [data, ...prev])
      setShowModal(false)
      setForm({
        date_post: '',
        content_type: 'Reels',
        content_pillar: pillars[0] || 'Education',
        program: '',
        brief: '',
        jam_posting: '09.30',
        caption: '',
        color_grid: 'PUTIH',
        referensi: '',
        hasil: '',
        status_upload: 'Ideation',
      })
      setFeedback({
        phase: 'success',
        title: 'Berhasil masuk!',
        subtitle: 'Content plan Universitas tersimpan di database.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1100)
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal masuk!',
        subtitle: err?.message || 'Terjadi kesalahan saat menyimpan.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1700)
    }
  }

  const handleStatusChange = async (id, nextStatus) => {
    if (!canEdit) return
    try {
      const { error } = await supabase
        .from('content_plans')
        .update({ status_upload: nextStatus })
        .eq('id', id)

      if (error) throw error
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status_upload: nextStatus } : r))
      )
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal memperbarui status',
        subtitle: err?.message || 'Periksa koneksi database.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
    }
  }

  const handleDeleteRow = async (id) => {
    if (!canEdit) return
    if (!window.confirm('Hapus baris ini dari database?')) return
    setFeedback({ phase: 'loading', title: 'Menghapus...', subtitle: '' })
    try {
      const { error } = await supabase
        .from('content_plans')
        .delete()
        .eq('id', id)

      if (error) throw error
      setRows((prev) => prev.filter((r) => r.id !== id))
      setFeedback({ phase: 'success', title: 'Berhasil dihapus!', subtitle: '' })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 900)
    } catch (err) {
      setFeedback({
        phase: 'error',
        title: 'Gagal menghapus',
        subtitle: err?.message || 'Terjadi kesalahan.',
      })
      setTimeout(() => setFeedback({ phase: 'idle', title: '', subtitle: '' }), 1500)
    }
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
            <img src={logoUstb} alt="Universitas" className="adm-topbar-logo" />
            <div>
              <span className="adm-topbar-title">Content Plan Universitas</span>
              <span className="adm-topbar-sub">
                {canEdit
                  ? 'Mode Input • Kak Leoni (Live DB)'
                  : `Mode Lihat • ${currentUser?.displayName} (Live DB)`}
              </span>
            </div>
          </div>

          <div className="adm-topbar-right">
            <button
              type="button"
              className="adm-refresh-btn"
              onClick={fetchRowsFromDb}
              disabled={isLoading}
            >
              {isLoading ? 'Syncing...' : 'Sync'}
            </button>

            <select
              className="adm-select"
              value={filterPillar}
              onChange={(e) => setFilterPillar(e.target.value)}
            >
              <option value="all">Semua Pillar</option>
              {pillars.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            {canEdit && (
              <button
                type="button"
                className="adm-cp-add-top-btn"
                onClick={() => setShowModal(true)}
              >
                + Tambah Row
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="adm-main">
        <div className="adm-cp-sheet-wrap">
          <div className="adm-cp-table-scroll">
            <table className="adm-cp-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Date Post</th>
                  <th>Type</th>
                  <th>Pillar</th>
                  <th>Program</th>
                  <th>Brief</th>
                  <th>Jam</th>
                  <th>Caption</th>
                  <th>Grid</th>
                  <th>Referensi</th>
                  <th>Hasil</th>
                  <th>Status</th>
                  {canEdit && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {isLoading && rows.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit ? 13 : 12} className="adm-cp-empty-cell">
                      Memuat content plan dari database...
                    </td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit ? 13 : 12} className="adm-cp-empty-cell">
                      {canEdit
                        ? 'Belum ada data. Klik "+ Tambah Row".'
                        : 'Belum ada content plan.'}
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="is-center">{idx + 1}</td>
                      <td>{row.date_post}</td>
                      <td>
                        <span
                          className={`adm-cp-cell-type is-${(row.content_type || '')
                            .toLowerCase()
                            .replace(/\s/g, '')}`}
                        >
                          {row.content_type}
                        </span>
                      </td>
                      <td>
                        <span className="adm-cp-cell-pillar">{row.content_pillar}</span>
                      </td>
                      <td className="is-bold">{row.program}</td>
                      <td className="is-wrap">{row.brief || '-'}</td>
                      <td className="is-center">{row.jam_posting || '-'}</td>
                      <td className="is-caption">{row.caption || '-'}</td>
                      <td className="is-center">
                        <span className="adm-cp-grid-pill">{row.color_grid}</span>
                      </td>
                      <td className="is-center">
                        {row.referensi ? (
                          <a href={row.referensi} target="_blank" rel="noopener noreferrer" className="adm-materi-link">
                            Link
                          </a>
                        ) : '-'}
                      </td>
                      <td className="is-center">
                        {row.hasil ? (
                          <a href={row.hasil} target="_blank" rel="noopener noreferrer" className="adm-materi-link">
                            Drive
                          </a>
                        ) : '-'}
                      </td>
                      <td className="is-center">
                        {canEdit ? (
                          <select
                            className={`adm-cp-status-select is-${(row.status_upload || '')
                              .toLowerCase()
                              .replace(/\s/g, '')}`}
                            value={row.status_upload}
                            onChange={(e) => handleStatusChange(row.id, e.target.value)}
                          >
                            {UPLOAD_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`adm-cp-status-badge is-${(row.status_upload || '')
                              .toLowerCase()
                              .replace(/\s/g, '')}`}
                          >
                            {row.status_upload}
                          </span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="is-center">
                          <button
                            type="button"
                            className="adm-task-del-btn"
                            onClick={() => handleDeleteRow(row.id)}
                            aria-label="Hapus"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* POP-UP INPUT CONTENT PLAN (KHUSUS LEONI) */}
      {showModal && canEdit && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowModal(false)}
        >
          <form
            className="adm-cp-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <div className="adm-spectrum-line" aria-hidden="true" />
            <div className="adm-task-modal-head">
              <h3>Tambah Row • Univ</h3>
              <button type="button" className="adm-modal-close" onClick={() => setShowModal(false)} aria-label="Tutup">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Date Post *</label>
                <input
                  type="date"
                  required
                  value={form.date_post}
                  onChange={(e) => setForm((p) => ({ ...p, date_post: e.target.value }))}
                />
              </div>
              <div className="adm-task-form-group">
                <label>Jam</label>
                <input
                  type="text"
                  placeholder="09.30"
                  value={form.jam_posting}
                  onChange={(e) => setForm((p) => ({ ...p, jam_posting: e.target.value }))}
                />
              </div>
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Content Type</label>
                <select
                  value={form.content_type}
                  onChange={(e) => setForm((p) => ({ ...p, content_type: e.target.value }))}
                >
                  {CONTENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="adm-task-form-group">
                <label>Content Pillar</label>
                <select
                  value={form.content_pillar}
                  onChange={(e) => setForm((p) => ({ ...p, content_pillar: e.target.value }))}
                >
                  {pillars.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className="adm-new-pillar-row">
              <input
                type="text"
                placeholder="+ Pillar baru..."
                value={newPillar}
                onChange={(e) => setNewPillar(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddPillar()
                  }
                }}
              />
              <button type="button" className="adm-add-pillar-btn" onClick={handleAddPillar}>
                Tambah
              </button>
            </div>

            <div className="adm-task-form-group">
              <label>Program *</label>
              <input
                type="text"
                required
                placeholder="#CampusLife"
                value={form.program}
                onChange={(e) => setForm((p) => ({ ...p, program: e.target.value }))}
              />
            </div>

            <div className="adm-task-form-group">
              <label>Brief</label>
              <input
                type="text"
                placeholder="Brief singkat..."
                value={form.brief}
                onChange={(e) => setForm((p) => ({ ...p, brief: e.target.value }))}
              />
            </div>

            <div className="adm-task-form-group">
              <label>Caption</label>
              <textarea
                rows="2"
                placeholder="Caption..."
                value={form.caption}
                onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
              />
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Color Grid</label>
                <select
                  value={form.color_grid}
                  onChange={(e) => setForm((p) => ({ ...p, color_grid: e.target.value }))}
                >
                  {COLOR_GRIDS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="adm-task-form-group">
                <label>Status</label>
                <select
                  value={form.status_upload}
                  onChange={(e) => setForm((p) => ({ ...p, status_upload: e.target.value }))}
                >
                  {UPLOAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Referensi</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.referensi}
                  onChange={(e) => setForm((p) => ({ ...p, referensi: e.target.value }))}
                />
              </div>
              <div className="adm-task-form-group">
                <label>Link Hasil</label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={form.hasil}
                  onChange={(e) => setForm((p) => ({ ...p, hasil: e.target.value }))}
                />
              </div>
            </div>

            <button type="submit" className="adm-task-submit-btn">
              Simpan ke Database
            </button>
          </form>
        </div>
      )}

      {/* LOADER / SUKSES / GAGAL */}
      {feedback.phase !== 'idle' && (
        <div className="adm-loader-overlay" role="status" aria-live="polite">
          <div className="adm-loader-popup">
            {feedback.phase === 'loading' && <div className="adm-spinner-ring" />}
            {feedback.phase === 'success' && (
              <div className="adm-success-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}
            {feedback.phase === 'error' && (
              <div className="adm-error-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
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