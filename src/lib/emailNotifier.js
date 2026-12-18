// src/lib/emailNotifier.js
// Pengirim notifikasi otomatis ke Gmail PIC Komdigi (Universitas / YPSIM)

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_komdigi'
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_order_komdigi'
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'ISI_PUBLIC_KEY_EMAILJS'

// Daftar Gmail tujuan PIC berdasarkan portal
const PIC_GMAIL_MAP = {
  UNIV: {
    name: 'Leoni Jessica (PIC Universitas)',
    email: 'asongbaga901@gmail.com', // <-- Ganti dengan alamat Gmail asli Leoni
  },
  YPSIM: {
    name: 'Yoga Tri Haditya (PIC YPSIM)',
    email: 'asongbaga901@gmail.com', // <-- Ganti dengan alamat Gmail asli PIC YPSIM
  },
}

/**
 * Mengirim notifikasi order kreatif ke Gmail PIC + salinan ke email pemohon (jika diisi)
 * Tidak akan menggagalkan proses submit utama jika jaringan email sedang lambat.
 */
export async function kirimNotifGmailOrder(payload) {
  try {
    const portalKey = (payload.portal_type || 'UNIV').toUpperCase()
    const targetPic = PIC_GMAIL_MAP[portalKey] || PIC_GMAIL_MAP.UNIV

    const jenisOrderText = Array.isArray(payload.jenis_order)
      ? payload.jenis_order.join(', ')
      : payload.jenis_order || '-'

    // Susun rincian pesan yang rapi & mudah dibaca di Gmail
    const detailRingkas = [
      `KODE ORDER      : ${payload.order_code}`,
      `PORTAL          : ${portalKey === 'UNIV' ? 'Universitas Satya Terra Bhinneka' : 'YPSIM'}`,
      `PIC PENANGGUNG  : ${payload.pic_name || targetPic.name}`,
      `--------------------------------------------------`,
      `NAMA PEMOHON    : ${payload.nama}`,
      `FAKULTAS / UNIT : ${payload.unit}`,
      `WHATSAPP        : ${payload.whatsapp}`,
      `EMAIL PEMOHON   : ${payload.email || '-'}`,
      `--------------------------------------------------`,
      `JENIS KEBUTUHAN : ${jenisOrderText}`,
      `UKURAN / FORMAT : ${payload.ukuran || '-'}`,
      `KEBUTUHAN KHUSUS: ${payload.kebutuhan_khusus || '-'}`,
      `--------------------------------------------------`,
      `HEADLINE / ACARA: ${payload.headline}`,
      `TGL & JAM ACARA : ${payload.tanggal_kegiatan || '-'} (${payload.jam_kegiatan || '-'})`,
      `METODE & LOKASI : ${payload.metode || '-'} — ${payload.lokasi || '-'}`,
      `NARASUMBER      : ${payload.narasumber || '-'}`,
      `PESERTA         : ${payload.peserta || '-'}`,
      `--------------------------------------------------`,
      `DEADLINE DESAIN : ${payload.deadline}`,
      `TANGGAL POSTING : ${payload.tanggal_posting || '-'}`,
      `LINK GOOGLE DRIVE: ${payload.drive_link || '-'}`,
      `CAPTION IG      : ${payload.caption || '-'}`,
      `CATATAN TAMBAHAN: ${payload.catatan || '-'}`,
    ].join('\n')

    const templateParams = {
      to_email: targetPic.email,
      to_name: targetPic.name,
      reply_to: payload.email || targetPic.email,
      cc_email: payload.email || '',
      subject: `[ORDER BARU ${payload.order_code}] ${payload.headline} — ${payload.unit}`,
      order_code: payload.order_code,
      portal_label:
        portalKey === 'UNIV'
          ? 'Universitas Satya Terra Bhinneka'
          : 'Yayasan Perguruan Sultan Iskandar Muda',
      nama_pemohon: payload.nama,
      unit_pemohon: payload.unit,
      whatsapp_pemohon: payload.whatsapp,
      email_pemohon: payload.email || '-',
      jenis_order: jenisOrderText,
      ukuran: payload.ukuran || '-',
      headline: payload.headline,
      tanggal_kegiatan: payload.tanggal_kegiatan || '-',
      jam_kegiatan: payload.jam_kegiatan || '-',
      metode: payload.metode || '-',
      lokasi: payload.lokasi || '-',
      narasumber: payload.narasumber || '-',
      deadline: payload.deadline,
      tanggal_posting: payload.tanggal_posting || '-',
      drive_link: payload.drive_link || '-',
      caption: payload.caption || '-',
      catatan: payload.catatan || '-',
      message_body: detailRingkas,
    }

    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: templateParams,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.warn('[EmailNotifier] Gagal mengirim ke Gmail:', errText)
      return { ok: false, error: errText }
    }

    return { ok: true }
  } catch (error) {
    console.warn('[EmailNotifier] Error koneksi email:', error)
    return { ok: false, error: error?.message || 'Unknown error' }
  }
}