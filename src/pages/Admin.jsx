import { useCallback, useEffect, useMemo, useState } from 'react'
import '../styles/Admin.css'
// BENAR
import logoUstb from '../Logos/ST Bhinneka.png'
import logoYpsim from '../Logos/Yayasan.png'
import logoKomdigi from '../Logos/KOMDIGI LOGO.png'
import { supabase } from '../lib/supabaseClient'
import ContentPlanUniv from './ContentPlanUniv'
import ContentPlanYayasan from './ContentPlanYayasan'
import ReportHarian from './ReportHarian'

const STORAGE_AUTH_KEY = 'komdigi_admin_session_v4'
const STORAGE_REPORT_LOCK_KEY = 'komdigi_daily_report_lock_v1'

const ADMIN_ACCOUNTS = [
  {
    id: 'dini',
    username: 'dini',
    password: '123',
    displayName: 'Dini',
    roleLabel: 'Master Monitor',
    portalScope: 'ALL',
    canManage: false,
    defaultPic: 'Dini',
  },
  {
    id: 'munesh',
    username: 'munesh',
    password: '123',
    displayName: 'Munesh',
    roleLabel: 'Fotograph',
    portalScope: 'ALL',
    canManage: false,
    defaultPic: 'Munesh',
  },
  {
    id: 'fatwa',
    username: 'fatwa',
    password: '123',
    displayName: 'Fatwa',
    roleLabel: 'Design',
    portalScope: 'ALL',
    canManage: false,
    defaultPic: 'Fatwa',
  },
  {
    id: 'natanael',
    username: 'natanael',
    password: '123',
    displayName: 'Natanael',
    roleLabel: 'Design',
    portalScope: 'ALL',
    canManage: false,
    defaultPic: 'Natanael',
  },
  {
    id: 'leoni',
    username: 'leoni',
    password: '123',
    displayName: 'Leoni',
    roleLabel: 'PIC Universitas',
    portalScope: 'UNIV',
    canManage: true,
    defaultPic: 'Leoni',
  },
  {
    id: 'yoga',
    username: 'yoga',
    password: '123',
    displayName: 'Yoga',
    roleLabel: 'PIC Yayasan',
    portalScope: 'YPSIM',
    canManage: true,
    defaultPic: 'Yoga',
  },
]

const ADMIN_WORK_STATUSES = [
  'Order baru',
  'Dalam pengerjaan',
  'Revisi Diajukan',
  'Selesai',
  'Ditolak',
]

const PODCAST_WORK_STATUSES = [
  'Menunggu Persetujuan',
  'Disetujui',
  'Ditolak',
]

const URGENT_TARGETS = ['Fatwa', 'Natanael', 'Munesh', 'Semua Tim']

function getTodayDateKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Mengecek apakah Report Harian sedang ditutup oleh Master (Dini).
 * Jika ditutup pada tanggal hari ini, tetap tertutup sampai besok jam 07:00 pagi.
 * Jika ditutup kemarin dan sekarang sudah >= jam 07:00 pagi, otomatis terbuka kembali.
 */
function checkReportLockState() {
  try {
    const raw = localStorage.getItem(STORAGE_REPORT_LOCK_KEY)
    if (!raw) return { locked: false, closedDate: null, closedBy: null }
    const parsed = JSON.parse(raw)
    if (!parsed?.locked || !parsed?.closedDate) {
      return { locked: false, closedDate: null, closedBy: null }
    }
    const now = new Date()
    const todayKey = getTodayDateKey()
    if (parsed.closedDate < todayKey && now.getHours() >= 7) {
      localStorage.removeItem(STORAGE_REPORT_LOCK_KEY)
      return { locked: false, closedDate: null, closedBy: null }
    }
    return parsed
  } catch {
    return { locked: false, closedDate: null, closedBy: null }
  }
}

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

// Deteksi order URGENT atau DEADLINE DEKAT (<= 3 hari / terlewat)
function isUrgentOrder(order) {
  if (!order) return false
  if (
    order.is_approved ||
    order.status === 'Disetujui' ||
    order.status === 'Akan Dilaksanakan' ||
    order.status === 'Ditolak'
  ) {
    return false
  }
  const text = `${order.headline || ''} ${order.catatan || ''} ${
    order.priority || ''
  }`.toUpperCase()
  if (
    text.includes('URGENT') ||
    text.includes('MENDESAK') ||
    text.includes('SEGERA')
  ) {
    return true
  }
  if (order.deadline) {
    const deadlineTime = new Date(order.deadline).getTime()
    if (!Number.isNaN(deadlineTime)) {
      const diffDays = (deadlineTime - Date.now()) / (1000 * 60 * 60 * 24)
      if (diffDays <= 3) return true
    }
  }
  return false
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

function formatWaktuSingkat(dateStr) {
  if (!dateStr) return ''
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr))
  } catch {
    return ''
  }
}

function getStatusBadgeMeta(order) {
  const podcast = isPodcastOrder(order)

  if (podcast) {
    if (
      order?.is_approved ||
      order?.status === 'Disetujui' ||
      order?.status === 'Akan Dilaksanakan'
    ) {
      return { label: 'Disetujui • Akan Dilaksanakan', className: 'is-done' }
    }
    if (order?.status === 'Ditolak') {
      return { label: 'Ditolak (Terkunci)', className: 'is-revision' }
    }
    return { label: 'Menunggu Persetujuan', className: 'is-pending' }
  }

  if (order?.status === 'Ditolak') {
    return { label: 'Ditolak (Terkunci)', className: 'is-revision' }
  }
  if (order?.is_approved || order?.status === 'Disetujui') {
    return { label: 'Disetujui Customer (Final)', className: 'is-done' }
  }
  if (order?.status === 'Selesai') {
    return { label: 'Selesai (Menunggu Review)', className: 'is-review' }
  }
  if (order?.status === 'Revisi Diajukan') {
    return { label: 'Revisi Diajukan', className: 'is-revision' }
  }
  if (order?.status === 'Dalam pengerjaan') {
    return { label: 'Dalam pengerjaan', className: 'is-progress' }
  }
  return { label: 'Order baru', className: 'is-pending' }
}

function normalizeWhatsapp(phone) {
  const digits = (phone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('62')) return digits
  return `62${digits}`
}

export default function Admin({ onBackToHome }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTH_KEY)
      if (!saved) return null
      const parsed = JSON.parse(saved)
      if (!parsed?.loggedIn || !parsed?.accountId) return null
      return ADMIN_ACCOUNTS.find((acc) => acc.id === parsed.accountId) || null
    } catch {
      return null
    }
  })

  // 'dashboard' | 'plan-univ' | 'plan-yayasan' | 'report-harian'
  const [activeView, setActiveView] = useState('dashboard')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberDevice, setRememberDevice] = useState(true)
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const [orders, setOrders] = useState([])
  const [isLoadingOrders, setIsLoadingOrders] = useState(false)
  const [instFilter, setInstFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showIncomingBanner, setShowIncomingBanner] = useState(true)

  // Status Kunci Report Harian (Master Dini tutup -> buka lagi otomatis jam 07:00 pagi)
  const [reportLock, setReportLock] = useState(() => checkReportLockState())

  // Penugasan / Order Urgent Tim (Full Supabase Database)
  const [urgentTasks, setUrgentTasks] = useState([])
  const [showUrgentModal, setShowUrgentModal] = useState(false)
  const [selectedUrgentTask, setSelectedUrgentTask] = useState(null)
  const [urgentForm, setUrgentForm] = useState({
    title: '',
    target: 'Natanael',
    deadline: '',
    note: '',
  })

  // Modal Detail Order
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [formStatus, setFormStatus] = useState('Dalam pengerjaan')
  const [formPic, setFormPic] = useState('')
  const [formDesignUrl, setFormDesignUrl] = useState('')
  const [formNotifMsg, setFormNotifMsg] = useState('')
  const [formError, setFormError] = useState('')

  // Universal Loader / Ceklist Sukses / Gagal
  const [feedbackModal, setFeedbackModal] = useState({
    phase: 'idle',
    title: '',
    subtitle: '',
  })

  const [toastMsg, setToastMsg] = useState(null)

  const triggerToast = (message) => {
    setToastMsg(message)
    setTimeout(() => setToastMsg(null), 3000)
  }

  // Periksa ulang jam 07:00 pagi setiap 1 menit
  useEffect(() => {
    const interval = setInterval(() => {
      setReportLock(checkReportLockState())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const handleToggleReportLock = (shouldLock) => {
    if (currentUser?.id !== 'dini') return
    if (shouldLock) {
      const next = {
        locked: true,
        closedDate: getTodayDateKey(),
        closedBy: currentUser.displayName,
        closedAt: new Date().toISOString(),
      }
      localStorage.setItem(STORAGE_REPORT_LOCK_KEY, JSON.stringify(next))
      setReportLock(next)
      triggerToast('Report harian ditutup. Terbuka kembali pukul 07:00 WIB besok.')
    } else {
      localStorage.removeItem(STORAGE_REPORT_LOCK_KEY)
      setReportLock({ locked: false, closedDate: null, closedBy: null })
      triggerToast('Report harian dibuka kembali.')
    }
  }

  const navigateHomeDashboard = () => {
    if (onBackToHome) {
      onBackToHome()
      return
    }
    window.history.pushState({}, '', '/Dashboard')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /* =========================================================
     SUPABASE FETCH: CREATIVE ORDERS & URGENT TASKS
     ========================================================= */
  const fetchOrdersFromDb = useCallback(async () => {
    if (!currentUser) return
    setIsLoadingOrders(true)
    try {
      let query = supabase
        .from('creative_orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (currentUser.portalScope === 'UNIV') {
        query = query.eq('portal_type', 'UNIV')
      } else if (currentUser.portalScope === 'YPSIM') {
        query = query.eq('portal_type', 'YPSIM')
      }

      const { data, error } = await query
      if (error) throw error
      setOrders(data || [])
    } catch (err) {
      triggerToast(err?.message || 'Gagal memuat order dari database')
    } finally {
      setIsLoadingOrders(false)
    }
  }, [currentUser])

  const fetchUrgentTasksFromDb = useCallback(async () => {
    if (!currentUser) return
    try {
      const { data, error } = await supabase
        .from('urgent_tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUrgentTasks(data || [])
    } catch {
      // silent
    }
  }, [currentUser])

  // Realtime subscription: creative_orders + urgent_tasks (tanpa pop-up mengganggu)
  useEffect(() => {
    if (!currentUser) return
    fetchOrdersFromDb()
    fetchUrgentTasksFromDb()

    const ordersChannel = supabase
      .channel(`admin_orders_realtime_${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'creative_orders' },
        (payload) => {
          const row = payload.new || payload.old
          const portal = row?.portal_type
          const isRelevantToUser =
            currentUser.portalScope === 'ALL' || portal === currentUser.portalScope

          if (!isRelevantToUser) return

          fetchOrdersFromDb()

          if (payload.eventType === 'INSERT') {
            setShowIncomingBanner(true)
          } else if (
            payload.eventType === 'UPDATE' &&
            payload.new?.status === 'Revisi Diajukan'
          ) {
            setShowIncomingBanner(true)
            triggerToast(`Revisi masuk: ${payload.new?.order_code}`)
          } else if (
            payload.eventType === 'UPDATE' &&
            payload.new?.is_approved
          ) {
            triggerToast(`${payload.new?.order_code} disetujui`)
          }
        }
      )
      .subscribe()

    const urgentChannel = supabase
      .channel(`urgent_tasks_rt_${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'urgent_tasks' },
        () => {
          fetchUrgentTasksFromDb()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(ordersChannel)
      supabase.removeChannel(urgentChannel)
    }
  }, [currentUser, fetchOrdersFromDb, fetchUrgentTasksFromDb])

  /* =========================================================
     AKSI ORDER PIC TIM / URGENT (SUPABASE + AUTO REPORT HARIAN)
     ========================================================= */
  const handleSendUrgent = async (e) => {
    e.preventDefault()
    if (!currentUser?.canManage || !urgentForm.title.trim()) return

    setFeedbackModal({
      phase: 'loading',
      title: 'Mengirim penugasan...',
      subtitle: `Menyimpan & meneruskan ke ${urgentForm.target}.`,
    })

    try {
      const { data, error } = await supabase
        .from('urgent_tasks')
        .insert({
          title: urgentForm.title.trim(),
          target: urgentForm.target,
          deadline: urgentForm.deadline || new Date().toISOString().slice(0, 10),
          note: urgentForm.note.trim() || null,
          from_user: currentUser.displayName,
          portal: currentUser.portalScope,
          done: false,
        })
        .select()
        .single()

      if (error) throw error

      setUrgentTasks((prev) => [data, ...prev])
      setShowUrgentModal(false)
      setUrgentForm({ title: '', target: 'Natanael', deadline: '', note: '' })
      setFeedbackModal({
        phase: 'success',
        title: 'Berhasil dikirim',
        subtitle: `Tersimpan di database & diteruskan ke ${data.target}.`,
      })
      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
      }, 1150)
    } catch (err) {
      setFeedbackModal({
        phase: 'error',
        title: 'Gagal mengirim',
        subtitle: err?.message || 'Periksa koneksi database.',
      })
      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
      }, 1800)
    }
  }

  const handleToggleUrgentDone = async (id) => {
    const target = urgentTasks.find((u) => u.id === id)
    if (!target) return
    const nextDone = !target.done
    const currentLock = checkReportLockState()

    try {
      const { data, error } = await supabase
        .from('urgent_tasks')
        .update({
          done: nextDone,
          done_by: nextDone ? currentUser.displayName : null,
          done_at: nextDone ? new Date().toISOString() : null,
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setUrgentTasks((prev) => prev.map((u) => (u.id === id ? data : u)))
      if (selectedUrgentTask?.id === id) {
        setSelectedUrgentTask(null)
      }

      // Otomatis masukkan ke Report Harian saat PIC Tim menyelesaikan tugas
      if (nextDone) {
        if (!currentLock.locked) {
          try {
            await supabase.from('daily_reports').insert({
              report_date: getTodayDateKey(),
              user_id: currentUser.id,
              user_name: currentUser.displayName,
              role_label: currentUser.roleLabel,
              task_title: `[ORDER ${target.from_user}] ${target.title}`,
              detail: target.note || `Selesai dikerjakan (Target: ${target.target})`,
              status: 'Selesai',
              portal_scope: target.portal || 'ALL',
              created_at: new Date().toISOString(),
            })
            triggerToast('Tugas selesai & otomatis tercatat di Report Harian')
          } catch {
            triggerToast('Tugas selesai (cek koneksi Report Harian)')
          }
        } else {
          triggerToast('Tugas selesai (Report Harian sudah ditutup Master)')
        }
      } else {
        triggerToast('Status penugasan diperbarui')
      }
    } catch (err) {
      triggerToast(err?.message || 'Gagal memperbarui status')
    }
  }

  const handleDeleteUrgent = async (id) => {
    if (!currentUser?.canManage) return
    try {
      const { error } = await supabase
        .from('urgent_tasks')
        .delete()
        .eq('id', id)

      if (error) throw error
      setUrgentTasks((prev) => prev.filter((u) => u.id !== id))
      if (selectedUrgentTask?.id === id) setSelectedUrgentTask(null)
      triggerToast('Penugasan dihapus dari database')
    } catch (err) {
      triggerToast(err?.message || 'Gagal menghapus penugasan')
    }
  }

  /* =========================================================
     AKSI DETAIL & KELOLA ORDER KREATIF (SUPABASE)
     ========================================================= */
  const handleOpenManageModal = (order) => {
    setSelectedOrder(order)
    const podcast = isPodcastOrder(order)
    const isApproved = Boolean(
      order.is_approved ||
        order.status === 'Disetujui' ||
        order.status === 'Akan Dilaksanakan'
    )

    if (podcast) {
      const initialPodStatus = isApproved
        ? 'Disetujui'
        : order.status === 'Ditolak'
        ? 'Ditolak'
        : 'Menunggu Persetujuan'
      setFormStatus(initialPodStatus)
    } else {
      const initialStatus = isApproved
        ? 'Selesai'
        : order.status && order.status !== 'Order baru'
        ? order.status
        : 'Dalam pengerjaan'
      setFormStatus(initialStatus)
    }

    const existingPic =
      order.pic_name && order.pic_name !== 'Creative Team' ? order.pic_name : ''
    setFormPic(existingPic || currentUser?.defaultPic || '')
    setFormDesignUrl(order.design_result_url || '')
    setFormNotifMsg('')
    setFormError('')
  }

  const handleLoginSubmit = (e) => {
    e.preventDefault()
    setLoginError('')
    setIsLoggingIn(true)

    setTimeout(() => {
      const cleanUser = username.trim().toLowerCase()
      const matchedAccount = ADMIN_ACCOUNTS.find(
        (acc) =>
          acc.username.toLowerCase() === cleanUser && acc.password === password
      )

      if (matchedAccount) {
        setCurrentUser(matchedAccount)
        setActiveView('dashboard')
        setInstFilter('all')
        setStatusFilter('all')
        setSearchQuery('')
        setShowIncomingBanner(true)
        setReportLock(checkReportLockState())

        if (rememberDevice) {
          localStorage.setItem(
            STORAGE_AUTH_KEY,
            JSON.stringify({
              loggedIn: true,
              accountId: matchedAccount.id,
              timestamp: Date.now(),
            })
          )
        }
        triggerToast(`Selamat datang, ${matchedAccount.displayName}`)
      } else {
        setLoginError('ID Pengguna atau kata sandi salah.')
      }
      setIsLoggingIn(false)
    }, 260)
  }

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_AUTH_KEY)
    setCurrentUser(null)
    setActiveView('dashboard')
    setUsername('')
    setPassword('')
    setSelectedOrder(null)
    setSelectedUrgentTask(null)
    setOrders([])
    setUrgentTasks([])
    navigateHomeDashboard()
  }

  const handleSaveJobProgress = async (e) => {
    e.preventDefault()
    if (!selectedOrder || !currentUser?.canManage) return

    // Kunci permanen jika sudah disetujui atau ditolak
    if (
      selectedOrder.is_approved ||
      selectedOrder.status === 'Disetujui' ||
      selectedOrder.status === 'Akan Dilaksanakan' ||
      selectedOrder.status === 'Ditolak'
    ) {
      return
    }

    setFormError('')
    const podcast = isPodcastOrder(selectedOrder)
    const cleanPic = formPic.trim() || currentUser.defaultPic || 'Creative Team'
    const cleanUrl = formDesignUrl.trim()
    const cleanNotif = formNotifMsg.trim()

    if (!podcast && formStatus === 'Selesai' && !cleanUrl) {
      setFormError('Wajib isi link hasil desain untuk status Selesai.')
      return
    }

    if (!podcast && cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      setFormError('Link harus diawali https:// atau http://')
      return
    }

    const isPodcastApproved = podcast && formStatus === 'Disetujui'

    setFeedbackModal({
      phase: 'loading',
      title: 'Mengirim pembaruan...',
      subtitle: 'Mohon tunggu sebentar.',
    })

    try {
      const stamp = formatWaktuSingkat(new Date().toISOString())
      const defaultAutoNote = podcast
        ? isPodcastApproved
          ? `Jadwal podcast disetujui oleh ${cleanPic}.`
          : formStatus === 'Ditolak'
          ? `Jadwal podcast ditolak oleh ${cleanPic}.`
          : `Pengajuan podcast ditinjau (${cleanPic}).`
        : formStatus === 'Ditolak'
        ? `Order ditolak oleh ${cleanPic}.`
        : formStatus === 'Selesai'
        ? `Desain selesai oleh ${cleanPic}.`
        : formStatus === 'Dalam pengerjaan'
        ? `Dikerjakan oleh PIC: ${cleanPic}.`
        : `Status: ${formStatus} (${cleanPic}).`

      const finalNotifMessage = cleanNotif || defaultAutoNote
      const displayStatusLabel = isPodcastApproved
        ? 'Disetujui • Akan Dilaksanakan'
        : formStatus
      const historyLine = `[${stamp} • ${displayStatusLabel}] ${finalNotifMessage}`
      const updatedHistory = selectedOrder.notification_history
        ? `${historyLine}\n${selectedOrder.notification_history}`
        : historyLine

      const updatePayload = {
        status: isPodcastApproved ? 'Disetujui' : formStatus,
        is_approved: isPodcastApproved ? true : selectedOrder.is_approved,
        approved_at: isPodcastApproved
          ? new Date().toISOString()
          : selectedOrder.approved_at,
        pic_name: cleanPic,
        design_result_url: podcast ? null : cleanUrl || null,
        admin_note: finalNotifMessage,
        notification_history: updatedHistory,
      }

      const { data, error } = await supabase
        .from('creative_orders')
        .update(updatePayload)
        .eq('id', selectedOrder.id)
        .select()
        .single()

      if (error) throw error

      setOrders((prev) => prev.map((item) => (item.id === data.id ? data : item)))

      setFeedbackModal({
        phase: 'success',
        title: formStatus === 'Ditolak' ? 'Order ditolak' : 'Berhasil dikirim',
        subtitle:
          formStatus === 'Ditolak'
            ? 'Order terkunci dan tidak dapat diedit lagi.'
            : isPodcastApproved
            ? 'Jadwal podcast disetujui.'
            : 'Status dan notifikasi diperbarui.',
      })

      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
        setSelectedOrder(null)
        setFormNotifMsg('')
      }, 1150)
    } catch (err) {
      setFeedbackModal({
        phase: 'error',
        title: 'Gagal menyimpan',
        subtitle: err?.message || 'Periksa koneksi internet Anda.',
      })
      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
      }, 1800)
    }
  }

  const handleDeleteOrder = async (order) => {
    if (!order || !currentUser?.canManage) return
    if (!window.confirm(`Hapus ${order.order_code} (${order.headline})?`)) return

    setFeedbackModal({
      phase: 'loading',
      title: 'Menghapus order...',
      subtitle: 'Memperbarui database.',
    })

    try {
      const { error } = await supabase
        .from('creative_orders')
        .delete()
        .eq('id', order.id)

      if (error) throw error

      setOrders((prev) => prev.filter((item) => item.id !== order.id))
      setSelectedOrder(null)

      setFeedbackModal({
        phase: 'success',
        title: 'Berhasil dihapus',
        subtitle: `${order.order_code} telah dihapus.`,
      })
      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
      }, 1050)
    } catch (err) {
      setFeedbackModal({
        phase: 'error',
        title: 'Gagal menghapus',
        subtitle: err?.message || 'Terjadi kesalahan.',
      })
      setTimeout(() => {
        setFeedbackModal({ phase: 'idle', title: '', subtitle: '' })
      }, 1800)
    }
  }

  const stats = useMemo(() => {
    return {
      total: orders.length,
      baru: orders.filter(
        (o) =>
          !o.is_approved &&
          o.status !== 'Ditolak' &&
          (!o.status ||
            o.status === 'Order baru' ||
            o.status === 'Menunggu Persetujuan')
      ).length,
      proses: orders.filter(
        (o) =>
          !o.is_approved &&
          (o.status === 'Dalam pengerjaan' || o.status === 'Revisi Diajukan')
      ).length,
      selesai: orders.filter((o) => !o.is_approved && o.status === 'Selesai').length,
      disetujui: orders.filter(
        (o) =>
          o.is_approved ||
          o.status === 'Disetujui' ||
          o.status === 'Akan Dilaksanakan'
      ).length,
    }
  }, [orders])

  const incomingAlerts = useMemo(() => {
    return orders.filter(
      (o) =>
        !o.is_approved &&
        o.status !== 'Ditolak' &&
        (!o.status ||
          o.status === 'Order baru' ||
          o.status === 'Menunggu Persetujuan' ||
          o.status === 'Revisi Diajukan')
    )
  }, [orders])

  const filteredOrders = useMemo(() => {
    return orders.filter((item) => {
      const matchInst =
        currentUser?.portalScope !== 'ALL' ||
        instFilter === 'all' ||
        item.portal_type === instFilter

      const effectiveStatus =
        item.is_approved || item.status === 'Akan Dilaksanakan'
          ? 'Disetujui'
          : item.status || 'Order baru'
      const matchStatus = statusFilter === 'all' || effectiveStatus === statusFilter

      const kw = searchQuery.trim().toLowerCase()
      const matchSearch =
        !kw ||
        (item.headline || '').toLowerCase().includes(kw) ||
        (item.unit || '').toLowerCase().includes(kw) ||
        (item.order_code || '').toLowerCase().includes(kw) ||
        (item.nama || '').toLowerCase().includes(kw) ||
        (item.pic_name || '').toLowerCase().includes(kw)

      return matchInst && matchStatus && matchSearch
    })
  }, [orders, currentUser, instFilter, statusFilter, searchQuery])

  /* =========================================================
     1. LOGIN SCREEN
     ========================================================= */
  if (!currentUser) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-grid-pattern" aria-hidden="true" />
        <div className="adm-glass-orb adm-orb-blue" aria-hidden="true" />
        <div className="adm-glass-orb adm-orb-gold" aria-hidden="true" />
        <div className="adm-glass-orb adm-orb-green" aria-hidden="true" />

        <div className="adm-login-shell">
          <div className="adm-login-card">
            <div className="adm-spectrum-line" aria-hidden="true" />
            <div className="adm-card-glass-sheen" aria-hidden="true" />

            <div className="adm-login-brand">
              <img src={logoKomdigi} alt="KOMDIGI" className="adm-login-logo" />
              <span className="adm-login-pill">ADMIN PORTAL</span>
            </div>

            <div className="adm-login-head">
              <h1>Komdigi Studio</h1>
              <p>Masuk sesuai akun PIC atau Tim.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="adm-login-form" noValidate>
              <div className="adm-field">
                <label htmlFor="adm-user">ID Pengguna</label>
                <div className="adm-input-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    id="adm-user"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan ID pengguna"
                    required
                  />
                </div>
              </div>

              <div className="adm-field">
                <label htmlFor="adm-pass">Kata Sandi</label>
                <div className="adm-input-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="adm-pass"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="adm-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="adm-login-options">
                <label className="adm-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                  />
                  <span className="adm-checkbox-custom" aria-hidden="true" />
                  <span>Ingat perangkat ini</span>
                </label>
              </div>

              {loginError && (
                <div className="adm-login-error" role="alert">
                  {loginError}
                </div>
              )}

              <button type="submit" className="adm-login-submit" disabled={isLoggingIn}>
                {isLoggingIn ? 'Memverifikasi...' : 'Masuk Workspace'}
              </button>
            </form>

            <button
              type="button"
              className="adm-back-home-link"
              onClick={navigateHomeDashboard}
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* =========================================================
     HALAMAN SUB-MODUL (CONTENT PLAN & REPORT HARIAN)
     ========================================================= */
  if (activeView === 'plan-univ') {
    return (
      <ContentPlanUniv
        currentUser={currentUser}
        onBack={() => setActiveView('dashboard')}
      />
    )
  }

  if (activeView === 'plan-yayasan') {
    return (
      <ContentPlanYayasan
        currentUser={currentUser}
        onBack={() => setActiveView('dashboard')}
      />
    )
  }

  if (activeView === 'report-harian') {
    return (
      <ReportHarian
        currentUser={currentUser}
        isReportClosed={reportLock.locked}
        closedDate={reportLock.closedDate}
        canToggleClose={currentUser.id === 'dini'}
        onToggleReportLock={handleToggleReportLock}
        onBack={() => setActiveView('dashboard')}
      />
    )
  }

  const isSelectedOrderPodcast = isPodcastOrder(selectedOrder)
  const isSelectedOrderApprovedByCustomer = Boolean(
    selectedOrder?.is_approved ||
      selectedOrder?.status === 'Disetujui' ||
      selectedOrder?.status === 'Akan Dilaksanakan'
  )
  const isSelectedOrderRejected = selectedOrder?.status === 'Ditolak'

  /* =========================================================
     2. WORKSPACE DASHBOARD
     ========================================================= */
  return (
    <div className="adm-workspace">
      <div className="adm-ws-bg-grid" aria-hidden="true" />
      <div className="adm-ws-ambient-blur" aria-hidden="true" />

      <header className="adm-topbar">
        <div className="adm-topbar-inner">
          <div className="adm-topbar-left">
            <img src={logoKomdigi} alt="KOMDIGI" className="adm-topbar-logo" />
            <div>
              <span className="adm-topbar-title">Komdigi Admin</span>
              <span className="adm-topbar-sub">
                {currentUser.portalScope === 'ALL'
                  ? 'Master Monitor • View Only'
                  : currentUser.portalScope === 'UNIV'
                  ? 'PIC Universitas'
                  : 'PIC Yayasan / YPSIM'}
              </span>
            </div>
          </div>

          <div className="adm-topbar-right">
            <button
              type="button"
              className="adm-refresh-btn"
              onClick={() => {
                fetchOrdersFromDb()
                fetchUrgentTasksFromDb()
              }}
              disabled={isLoadingOrders}
            >
              {isLoadingOrders ? 'Syncing...' : 'Sync'}
            </button>

            <span
              className={`adm-session-badge ${
                !currentUser.canManage ? 'is-readonly-badge' : ''
              }`}
            >
              <span className="adm-live-dot" />
              <span>
                {currentUser.displayName} • {currentUser.roleLabel}
              </span>
            </span>

            <button type="button" className="adm-logout-btn" onClick={handleLogout}>
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="adm-main">
        <div className="adm-container">
          {/* DAFTAR PENUGASAN URGENT (ELEGAN MERAH — LIVE SUPABASE) */}
          {urgentTasks.filter((u) => !u.done).length > 0 && (
            <section className="adm-urgent-board" aria-label="Daftar Prioritas Urgent">
              <div className="adm-urgent-board-head">
                <span className="adm-urgent-pulse-dot" />
                <strong>
                  PRIORITAS URGENT ({urgentTasks.filter((u) => !u.done).length})
                </strong>
              </div>
              <div className="adm-urgent-list">
                {urgentTasks
                  .filter((u) => !u.done)
                  .map((urg) => (
                    <article
                      key={urg.id}
                      className="adm-urgent-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedUrgentTask(urg)}
                    >
                      <div className="adm-urgent-card-top">
                        <span className="adm-urgent-badge">URGENT</span>
                        <span className="adm-urgent-target">PIC: {urg.target}</span>
                        <span className="adm-urgent-from">Dari {urg.from_user}</span>
                      </div>
                      <h4>{urg.title}</h4>
                      {urg.note && <p>{urg.note}</p>}
                      <div className="adm-urgent-card-foot">
                        <span>Deadline: {formatTanggalIndo(urg.deadline)}</span>
                        <div
                          className="adm-urgent-card-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="adm-urgent-done-btn"
                            onClick={() => handleToggleUrgentDone(urg.id)}
                          >
                            Selesai
                          </button>
                          {currentUser.canManage && (
                            <button
                              type="button"
                              className="adm-task-del-btn"
                              onClick={() => handleDeleteUrgent(urg.id)}
                              aria-label="Hapus"
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </section>
          )}

          {showIncomingBanner && incomingAlerts.length > 0 && (
            <section className="adm-incoming-banner" aria-label="Notifikasi order masuk">
              <div className="adm-incoming-head">
                <div className="adm-incoming-title-wrap">
                  <span className="adm-incoming-pulse" />
                  <div>
                    <strong>{incomingAlerts.length} Pengajuan Baru</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-incoming-dismiss"
                  onClick={() => setShowIncomingBanner(false)}
                  aria-label="Tutup notifikasi"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className="adm-incoming-list">
                {incomingAlerts.slice(0, 4).map((alertOrder) => {
                  const urgent = isUrgentOrder(alertOrder)
                  return (
                    <button
                      key={alertOrder.id}
                      type="button"
                      className={`adm-incoming-chip ${urgent ? 'is-urgent-chip' : ''}`}
                      onClick={() => handleOpenManageModal(alertOrder)}
                    >
                      <span className="adm-chip-code">{alertOrder.order_code}</span>
                      <span className="adm-chip-headline">{alertOrder.headline}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          <section className="adm-kpi-grid" aria-label="Ringkasan pesanan">
            <div className="adm-kpi-card">
              <span className="adm-kpi-label">Order Baru</span>
              <strong className="adm-kpi-value">{stats.baru}</strong>
            </div>
            <div className="adm-kpi-card is-progress">
              <span className="adm-kpi-label">Proses / Revisi</span>
              <strong className="adm-kpi-value">{stats.proses}</strong>
            </div>
            <div className="adm-kpi-card is-pending">
              <span className="adm-kpi-label">Selesai</span>
              <strong className="adm-kpi-value">{stats.selesai}</strong>
            </div>
            <div className="adm-kpi-card is-done">
              <span className="adm-kpi-label">Disetujui</span>
              <strong className="adm-kpi-value">{stats.disetujui}</strong>
            </div>
          </section>

          <section className="adm-toolbar">
            <div className="adm-filter-group">
              {currentUser.portalScope === 'ALL' ? (
                <>
                  <button
                    type="button"
                    className={`adm-pill-btn ${instFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setInstFilter('all')}
                  >
                    Semua ({orders.length})
                  </button>
                  <button
                    type="button"
                    className={`adm-pill-btn ${instFilter === 'YPSIM' ? 'is-active' : ''}`}
                    onClick={() => setInstFilter('YPSIM')}
                  >
                    YPSIM
                  </button>
                  <button
                    type="button"
                    className={`adm-pill-btn ${instFilter === 'UNIV' ? 'is-active' : ''}`}
                    onClick={() => setInstFilter('UNIV')}
                  >
                    Univ
                  </button>
                </>
              ) : (
                <span className="adm-scope-locked-pill">
                  {currentUser.portalScope === 'UNIV'
                    ? `Univ • ${currentUser.displayName} (${orders.length})`
                    : `YPSIM • ${currentUser.displayName} (${orders.length})`}
                </span>
              )}
            </div>

            <div className="adm-toolbar-right">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="adm-select"
                aria-label="Filter status"
              >
                <option value="all">Semua Status</option>
                {ADMIN_WORK_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
                <option value="Menunggu Persetujuan">Menunggu Persetujuan</option>
                <option value="Disetujui">Disetujui</option>
              </select>

              <div className="adm-search-box">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode / unit / PIC..."
                />
              </div>
            </div>
          </section>

          <section className="adm-orders-grid" aria-label="Daftar permintaan kreatif">
            {isLoadingOrders && orders.length === 0 ? (
              <div className="adm-empty-box">
                <p>Memuat data...</p>
              </div>
            ) : filteredOrders.length > 0 ? (
              filteredOrders.map((order) => {
                const meta = getStatusBadgeMeta(order)
                const podcast = isPodcastOrder(order)
                const urgent = isUrgentOrder(order)
                const isUniv = order.portal_type === 'UNIV'
                const instLogo = isUniv ? logoUstb : logoYpsim
                const isFinalApproved = Boolean(
                  order.is_approved ||
                    order.status === 'Disetujui' ||
                    order.status === 'Akan Dilaksanakan' ||
                    order.status === 'Ditolak'
                )
                const jenisText = Array.isArray(order.jenis_order)
                  ? order.jenis_order.join(', ')
                  : order.jenis_order || 'Desain'

                return (
                  <article
                    key={order.id}
                    className={`adm-order-card ${isFinalApproved ? 'is-final-archived' : ''} ${
                      urgent ? 'is-urgent-order' : ''
                    }`}
                    onClick={() => handleOpenManageModal(order)}
                  >
                    <div className="adm-order-top">
                      <div className="adm-order-inst">
                        <img src={instLogo} alt={isUniv ? 'Universitas' : 'YPSIM'} />
                        <span>
                          {order.order_code} • {isUniv ? 'UNIV' : 'YPSIM'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {urgent && (
                          <span className="adm-urgent-badge">URGENT</span>
                        )}
                        <span className={`adm-status-badge ${meta.className}`}>
                          {meta.label}
                        </span>
                      </div>
                    </div>

                    <div className="adm-order-body">
                      <span className="adm-order-service">{jenisText}</span>
                      <h3 className="adm-order-title">{order.headline}</h3>
                      <p className="adm-order-unit">
                        {order.nama} — {order.unit}
                      </p>
                      {order.pic_name && (
                        <span className="adm-order-pic-tag">
                          PIC: <strong>{order.pic_name}</strong>
                        </span>
                      )}
                    </div>

                    <div className="adm-order-footer">
                      <span className={`adm-order-deadline ${urgent ? 'is-urgent-text' : ''}`}>
                        {podcast ? 'Jadwal: ' : 'Deadline: '}
                        {formatTanggalIndo(order.deadline)}
                      </span>
                      <span className="adm-order-detail-link">
                        {!currentUser.canManage || order.status === 'Ditolak'
                          ? 'Lihat'
                          : 'Kelola'}
                      </span>
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="adm-empty-box">
                <p>Belum ada pesanan.</p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* FLOATING DOCK KANAN BAWAH */}
      <div className="adm-fab-dock" aria-label="Aksi Cepat">
        <button
          type="button"
          className="adm-fab-dock-btn is-slate-report"
          onClick={() => setActiveView('report-harian')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <span>
            {currentUser.id === 'dini'
              ? reportLock.locked
                ? 'Report (Tutup)'
                : 'Unduh Report'
              : reportLock.locked
              ? 'Report (Tutup)'
              : 'Report Harian'}
          </span>
        </button>

        {currentUser.canManage ? (
          <>
            <button
              type="button"
              className="adm-fab-dock-btn is-green-plan"
              onClick={() =>
                setActiveView(currentUser.id === 'leoni' ? 'plan-univ' : 'plan-yayasan')
              }
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
              <span>{currentUser.id === 'leoni' ? 'Content Plan Univ' : 'Content Plan YPSIM'}</span>
            </button>

            <button
              type="button"
              className="adm-fab-dock-btn is-blue-order"
              onClick={() => setShowUrgentModal(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              <span>Order PIC Tim</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="adm-fab-dock-btn is-green-plan"
              onClick={() => setActiveView('plan-univ')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Plan Univ</span>
            </button>
            <button
              type="button"
              className="adm-fab-dock-btn is-blue-order"
              onClick={() => setActiveView('plan-yayasan')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Plan YPSIM</span>
            </button>
          </>
        )}
      </div>

      {/* MODAL ORDER PIC TIM (KHUSUS YOGA & LEONI) */}
      {showUrgentModal && currentUser.canManage && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowUrgentModal(false)}
        >
          <form
            className="adm-cp-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSendUrgent}
          >
            <div className="adm-spectrum-line" aria-hidden="true" />
            <div className="adm-task-modal-head">
              <h3>Order &amp; Penugasan PIC</h3>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setShowUrgentModal(false)}
                aria-label="Tutup"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="adm-task-form-group">
              <label>Kebutuhan / Judul Pekerjaan *</label>
              <input
                type="text"
                required
                placeholder="Contoh: Desain Flyer Seminar Hari Ini"
                value={urgentForm.title}
                onChange={(e) => setUrgentForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div className="adm-task-row-2">
              <div className="adm-task-form-group">
                <label>Tugaskan Ke</label>
                <select
                  value={urgentForm.target}
                  onChange={(e) => setUrgentForm((p) => ({ ...p, target: e.target.value }))}
                >
                  {URGENT_TARGETS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="adm-task-form-group">
                <label>Batas Waktu</label>
                <input
                  type="date"
                  value={urgentForm.deadline}
                  onChange={(e) => setUrgentForm((p) => ({ ...p, deadline: e.target.value }))}
                />
              </div>
            </div>

            <div className="adm-task-form-group">
              <label>Catatan / Brief</label>
              <textarea
                rows="3"
                placeholder="Tuliskan detail kebutuhan pekerjaan..."
                value={urgentForm.note}
                onChange={(e) => setUrgentForm((p) => ({ ...p, note: e.target.value }))}
              />
            </div>

            <button type="submit" className="adm-blue-submit-btn">
              Kirim Penugasan
            </button>
          </form>
        </div>
      )}

      {/* MODAL DETAIL ORDER PIC TIM (AGAR MUNESH, NATANAEL, FATWA BISA LIHAT ISI ORDERAN) */}
      {selectedUrgentTask && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedUrgentTask(null)}
        >
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-spectrum-line" aria-hidden="true" />
            <div className="adm-modal-header">
              <div>
                <span className="adm-modal-id">
                  ORDER PIC TIM • {selectedUrgentTask.portal || 'ALL'}
                </span>
                <h2 className="adm-modal-title">{selectedUrgentTask.title}</h2>
                <div className="adm-modal-badge-row">
                  <span className="adm-urgent-badge">URGENT</span>
                  <span className="adm-rev-pill">PIC: {selectedUrgentTask.target}</span>
                </div>
              </div>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setSelectedUrgentTask(null)}
                aria-label="Tutup detail"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="adm-modal-info-grid">
              <div className="adm-info-item">
                <span>Dari</span>
                <strong>{selectedUrgentTask.from_user || '-'}</strong>
              </div>
              <div className="adm-info-item">
                <span>Ditugaskan Ke</span>
                <strong>{selectedUrgentTask.target || '-'}</strong>
              </div>
              <div className="adm-info-item">
                <span>Deadline</span>
                <strong>{formatTanggalIndo(selectedUrgentTask.deadline)}</strong>
              </div>
              <div className="adm-info-item">
                <span>Status</span>
                <strong>{selectedUrgentTask.done ? 'Selesai' : 'Menunggu'}</strong>
              </div>
            </div>

            <div className="adm-modal-notes">
              <span>Isi Orderan / Brief</span>
              <p>{selectedUrgentTask.note || 'Tidak ada catatan tambahan.'}</p>
            </div>

            <div className="adm-modal-footer">
              {currentUser.canManage ? (
                <button
                  type="button"
                  className="adm-delete-btn"
                  onClick={() => handleDeleteUrgent(selectedUrgentTask.id)}
                >
                  Hapus
                </button>
              ) : (
                <span className="adm-readonly-footer-note">
                  Otomatis masuk Report Harian saat selesai
                </span>
              )}
              <button
                type="button"
                className="adm-urgent-done-btn"
                onClick={() => handleToggleUrgentDone(selectedUrgentTask.id)}
              >
                {selectedUrgentTask.done ? 'Buka Kembali' : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL / KELOLA PEKERJAAN */}
      {selectedOrder && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (feedbackModal.phase === 'idle') setSelectedOrder(null)
          }}
        >
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-spectrum-line" aria-hidden="true" />

            <div className="adm-modal-header">
              <div>
                <span className="adm-modal-id">
                  {selectedOrder.order_code} •{' '}
                  {selectedOrder.portal_type === 'UNIV' ? 'UNIVERSITAS' : 'YPSIM'}
                </span>
                <h2 className="adm-modal-title">{selectedOrder.headline}</h2>
                <div className="adm-modal-badge-row">
                  {isUrgentOrder(selectedOrder) && (
                    <span className="adm-urgent-badge">URGENT</span>
                  )}
                  <span
                    className={`adm-status-badge ${
                      getStatusBadgeMeta(selectedOrder).className
                    }`}
                  >
                    {getStatusBadgeMeta(selectedOrder).label}
                  </span>
                  {selectedOrder.pic_name && (
                    <span className="adm-rev-pill">PIC: {selectedOrder.pic_name}</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Tutup pop-up"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="adm-modal-info-grid">
              <div className="adm-info-item">
                <span>Pemohon</span>
                <strong>{selectedOrder.nama || '-'}</strong>
              </div>
              <div className="adm-info-item">
                <span>Unit</span>
                <strong>{selectedOrder.unit || '-'}</strong>
              </div>
              <div className="adm-info-item">
                <span>Jenis order</span>
                <strong>
                  {Array.isArray(selectedOrder.jenis_order)
                    ? selectedOrder.jenis_order.join(', ')
                    : selectedOrder.jenis_order || '-'}
                </strong>
              </div>
              <div className="adm-info-item">
                <span>{isSelectedOrderPodcast ? 'Jadwal' : 'Deadline'}</span>
                <strong>{formatTanggalIndo(selectedOrder.deadline)}</strong>
              </div>
              <div className="adm-info-item">
                <span>{isSelectedOrderPodcast ? 'Slot' : 'Lokasi / Media'}</span>
                <strong>{selectedOrder.lokasi || '-'}</strong>
              </div>
              <div className="adm-info-item">
                <span>Materi</span>
                {selectedOrder.materi_url ? (
                  <a
                    href={selectedOrder.materi_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="adm-materi-link"
                  >
                    Buka Materi
                  </a>
                ) : (
                  <strong>-</strong>
                )}
              </div>
            </div>

            {selectedOrder.catatan && (
              <div className="adm-modal-notes">
                <span>Brief</span>
                <p>{selectedOrder.catatan}</p>
              </div>
            )}

            {!isSelectedOrderPodcast && selectedOrder.revision_notes && (
              <div className="adm-modal-revision-alert">
                <span>Revisi:</span>
                <pre>{selectedOrder.revision_notes}</pre>
              </div>
            )}

            {!currentUser.canManage ? (
              <div className="adm-readonly-monitor-box">
                <div className="adm-readonly-head">
                  <strong>Mode Lihat ({currentUser.displayName})</strong>
                  <p>
                    Dikelola PIC{' '}
                    <strong>
                      {selectedOrder.portal_type === 'UNIV' ? 'Leoni' : 'Yoga'}
                    </strong>
                    .
                  </p>
                </div>
                {!isSelectedOrderPodcast && selectedOrder.design_result_url && (
                  <a
                    href={selectedOrder.design_result_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="adm-materi-link"
                  >
                    Hasil Desain
                  </a>
                )}
              </div>
            ) : isSelectedOrderRejected ? (
              <div className="adm-final-locked-box">
                <div className="adm-final-locked-head">
                  <strong>Order Ditolak • Terkunci (Tidak Dapat Diedit)</strong>
                  {selectedOrder.admin_note && <p>{selectedOrder.admin_note}</p>}
                </div>
              </div>
            ) : isSelectedOrderApprovedByCustomer ? (
              <div className="adm-final-locked-box">
                <div className="adm-final-locked-head">
                  <strong>Selesai &amp; Disetujui</strong>
                </div>
                {!isSelectedOrderPodcast && selectedOrder.design_result_url && (
                  <a
                    href={selectedOrder.design_result_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="adm-final-link-btn"
                  >
                    Link Final
                  </a>
                )}
              </div>
            ) : (
              <form className="adm-work-form" onSubmit={handleSaveJobProgress}>
                <div className="adm-work-row-2col">
                  <div className="adm-work-field">
                    <label htmlFor="adm-work-status">Status</label>
                    <select
                      id="adm-work-status"
                      value={formStatus}
                      onChange={(e) => {
                        setFormStatus(e.target.value)
                        setFormError('')
                      }}
                    >
                      {(isSelectedOrderPodcast
                        ? PODCAST_WORK_STATUSES
                        : ADMIN_WORK_STATUSES
                      ).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="adm-work-field">
                    <label htmlFor="adm-work-pic">PIC</label>
                    <input
                      id="adm-work-pic"
                      type="text"
                      value={formPic}
                      onChange={(e) => setFormPic(e.target.value)}
                    />
                  </div>
                </div>

                {!isSelectedOrderPodcast && (
                  <div className="adm-work-field">
                    <label htmlFor="adm-work-link">Link Hasil Desain</label>
                    <input
                      id="adm-work-link"
                      type="url"
                      placeholder="https://drive.google.com/..."
                      value={formDesignUrl}
                      onChange={(e) => {
                        setFormDesignUrl(e.target.value)
                        setFormError('')
                      }}
                    />
                  </div>
                )}

                <div className="adm-work-field">
                  <label htmlFor="adm-work-notif">Pesan</label>
                  <textarea
                    id="adm-work-notif"
                    rows="2"
                    placeholder="Catatan singkat..."
                    value={formNotifMsg}
                    onChange={(e) => setFormNotifMsg(e.target.value)}
                  />
                </div>

                {formError && (
                  <div className="adm-form-error" role="alert">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="adm-save-notif-btn"
                  disabled={feedbackModal.phase !== 'idle'}
                >
                  Simpan &amp; Kirim
                </button>
              </form>
            )}

            <div className="adm-modal-footer">
              {currentUser.canManage && !isSelectedOrderRejected ? (
                <button
                  type="button"
                  className="adm-delete-btn"
                  onClick={() => handleDeleteOrder(selectedOrder)}
                >
                  Hapus
                </button>
              ) : (
                <span className="adm-readonly-footer-note">
                  {isSelectedOrderRejected ? 'Terkunci' : 'View Only'}
                </span>
              )}

              {selectedOrder.whatsapp && (
                <a
                  href={`https://wa.me/${normalizeWhatsapp(selectedOrder.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-wa-btn"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* POP-UP LOADER, SUKSES (CEKLIST) & GAGAL */}
      {feedbackModal.phase !== 'idle' && (
        <div className="adm-loader-overlay" role="status" aria-live="polite">
          <div className="adm-loader-popup">
            {feedbackModal.phase === 'loading' && <div className="adm-spinner-ring" />}
            {feedbackModal.phase === 'success' && (
              <div className="adm-success-circle">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}
            {feedbackModal.phase === 'error' && (
              <div className="adm-error-circle">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
            )}
            <h3>{feedbackModal.title}</h3>
            <p>{feedbackModal.subtitle}</p>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="adm-toast" role="status">
          <span className="adm-toast-dot" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  )
}