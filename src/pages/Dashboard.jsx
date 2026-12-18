import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import '../styles/Dashboard.css'
import logoUstb from '../Logos/ST Bhinneka.png'
import logoYpsim from '../logos/yayasan.png'
import komdigiLogo from '../Logos/KOMDIGI LOGO.png'
import heroBgVideo from '../Logos/ruangan.mp4'
import Header from '../components/Header'
import Footer from '../components/Footer'
import kampusBgVideo from '../Logos/kampus.MOV'
import univ from '../Logos/UNIV.MOV'
import yayasan from '../Logos/Yayasan.MOV'

const RIBBON_STATS = [
  { num: '02', label: 'Portal Institusi', accent: '#1E56B5' },
  { num: '01', label: 'Pusat Kreatif Terintegrasi', accent: '#E63935' },
  { num: '360°', label: 'Komunikasi Digital', accent: '#0B8E36' },
]

const SERVICES_LIST = [
  {
    id: 'graphic-design',
    title: 'Desain Grafis',
    desc: 'Flyer, sertifikat, backdrop, poster.',
    color: '#1E56B5',
    tint: 'rgba(30, 86, 181, 0.1)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 19 7-7 3 3-7 7-3-3z" />
        <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="m2 2 7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    ),
  },
  {
    id: 'social-media',
    title: 'Media Sosial',
    desc: 'Konten, takarir, dan publikasi.',
    color: '#E63935',
    tint: 'rgba(230, 57, 53, 0.1)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
      </svg>
    ),
  },
  {
    id: 'video-production',
    title: 'Produksi Video',
    desc: 'Video profil, promosi, dan Reels.',
    color: '#D9820B',
    tint: 'rgba(249, 168, 24, 0.14)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
  },
  {
    id: 'photography',
    title: 'Fotografi',
    desc: 'Dokumentasi kegiatan dan foto.',
    color: '#0B8E36',
    tint: 'rgba(11, 142, 54, 0.1)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
  },
  {
    id: 'podcast-broadcasting',
    title: 'Siniar & Penyiaran',
    desc: 'Bincang santai, wawancara, dan siaran langsung.',
    color: '#2563EB',
    tint: 'rgba(37, 99, 235, 0.1)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>
    ),
  },
  {
    id: 'digital-publication',
    title: 'Publikasi Digital',
    desc: 'Berita, artikel, dan informasi.',
    color: '#0F766E',
    tint: 'rgba(15, 118, 110, 0.1)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
        <path d="M18 14h-8" />
        <path d="M15 18h-5" />
        <path d="M10 6h8v4h-8V6Z" />
      </svg>
    ),
  },
]

const OVERVIEW_CHANNELS = [
  {
    id: 'ypsim-overview',
    institution: 'Perguruan Sultan Iskandar Muda',
    badge: 'YPSIM',
    accent: '#0B8E36',
    logo: logoYpsim,
    items: [
      {
        platform: 'Instagram',
        handle: '@perguruansultaniskandarmuda',
        url: 'https://www.instagram.com/perguruansultaniskandarmuda/',
        type: 'instagram',
      },
      {
        platform: 'YouTube',
        handle: 'Profil Yayasan Perguruan Sultan Iskandar Muda',
        url: 'https://www.youtube.com/@ypsim',
        type: 'youtube',
      },
      {
        platform: 'Situs Web',
        handle: 'ypsim.com',
        url: 'https://ypsim.com/',
        type: 'website',
      },
      {
        platform: 'LinkedIn',
        handle: 'LinkedIn Resmi',
        url: 'https://www.linkedin.com/company/yayasan-perguruan-sultan-iskandar-muda/home/',
        type: 'linkedin',
      },
      {
        platform: 'Kanal lainnya',
        handle: 'TikTok Resmi',
        url: 'https://www.tiktok.com/@ypsultaniskandarmuda',
        type: 'other',
      },
    ],
  },
  {
    id: 'ustb-overview',
    institution: 'Universitas Satya Terra Bhinneka',
    badge: 'ST Bhinneka',
    accent: '#1E56B5',
    logo: logoUstb,
    items: [
      {
        platform: 'Instagram',
        handle: '@stbhinneka_uni',
        url: 'https://www.instagram.com/stbhinneka_uni/',
        type: 'instagram',
      },
      {
        platform: 'YouTube',
        handle: 'Profil ST Bhinneka',
        url: 'https://www.youtube.com/@ST_Bhinneka',
        type: 'youtube',
      },
      {
        platform: 'Situs Web',
        handle: 'satyaterrabhinneka.ac.id',
        url: 'https://satyaterrabhinneka.ac.id',
        type: 'website',
      },
      {
        platform: 'LinkedIn',
        handle: 'LinkedIn Resmi',
        url: 'https://www.linkedin.com/company/universitas-satya-terra-bhinneka/home/',
        type: 'linkedin',
      },
      {
        platform: 'Kanal lainnya',
        handle: 'TikTok Resmi',
        url: 'https://www.tiktok.com/@stbhinneka?is_from_webapp=1&sender_device=pc',
        type: 'other',
      },
    ],
  },
]

const SCHOOL_IG_DIRECTORY = [
  { id: 'ig-ypsim-main', unit: 'Yayasan YPSIM', category: 'Resmi', handle: '@perguruansultaniskandarmuda', url: 'https://www.instagram.com/perguruansultaniskandarmuda/' },
  { id: 'ig-pgtk', unit: 'PG - TK YPSIM', category: 'PGTK', handle: '@pgtksultaniskandarmuda', url: 'https://www.instagram.com/pgtksultaniskandarmuda/' },
  { id: 'ig-sd-primary', unit: 'SD YPSIM', category: 'SD', handle: '@sdsultaniskandarmuda', url: 'https://www.instagram.com/sdsultaniskandarmuda/' },
  { id: 'ig-sd-bilingual', unit: 'SD Bilingual', category: '@sdbilingualypsim', handle: '@sdbilingualypsim', url: 'https://www.instagram.com/sdbilingualypsim/' },
  { id: 'ig-smp', unit: 'SMP YPSIM', category: 'SMP', handle: '@smpsultaniskandarmuda', url: 'https://www.instagram.com/smpsultaniskandarmuda/' },
  { id: 'ig-sma', unit: 'SMA YPSIM', category: 'SMA', handle: '@smasultaniskandarmuda', url: 'https://www.instagram.com/smasultaniskandarmuda/' },
  { id: 'ig-smk', unit: 'SMK YPSIM', category: 'SMK', handle: '@smksultaniskandarmuda', url: 'https://www.instagram.com/smksultaniskandarmuda/' },
  { id: 'ig-osis-ypsim', unit: 'Anak Asuh Sultan Iskandar Muda', category: 'Anak Asuh YPSIM', handle: '@anakasuhsultaniskandarmuda', url: 'https://www.instagram.com/anakasuhsultaniskandarmuda/' },
]

const UNIV_IG_DIRECTORY = [
  { id: 'ig-ustb-main', unit: 'ST Bhinneka Resmi', category: 'Kampus', handle: '@stbhinneka_uni', url: 'https://www.instagram.com/stbhinneka_uni/' },
   { id: 'ig-prodi-ti', unit: 'Informatika', category: 'FTIK', handle: '@informatika.stbhinneka', url: 'https://www.instagram.com/informatika.stbhinneka/' },
  { id: 'ig-prodi-bd', unit: 'Bisnis Digital', category: 'FEB', handle: '@bisnisdigitalstbhinneka', url: 'https://www.instagram.com/bisnisdigitalstbhinneka/' },
  { id: 'ig-prodi-kwu', unit: 'Kewirausahaan', category: 'FEB', handle: '@kewirausahaan.stbhinneka', url: 'https://www.instagram.com/kewirausahaan.stbhinneka/' },
  { id: 'ig-prodi-agb', unit: 'Agribisnis', category: 'FPKH', handle: '@agribisnis.stbhinneka', url: 'https://www.instagram.com/agribisnis.stbhinneka/' },
  { id: 'ig-prodi-mh', unit: 'Manajemen Hutan', category: 'FPKH', handle: '@manajemenhutan_stbhinneka', url: 'https://www.instagram.com/manajemenhutan_stbhinneka/' },
  { id: 'ig-prodi-pgsd', unit: 'Pendidikan Guru Sekolah Dasar', category: 'FIP', handle: '@pgsd.stbhinneka', url: 'https://www.instagram.com/pgsd.stbhinneka/' },
  { id: 'ig-prodi-tekpend', unit: 'Teknologi Pendidikan', category: 'FIP', handle: '@tekpend.stbhinneka', url: 'https://www.instagram.com/tekpend.stbhinneka/' },
  { id: 'ig-prodi-argoteknologi', unit: 'Agroteknologi', category: 'FPKH', handle: '@agroteknologi.stbhinneka.', url: 'https://www.instagram.com/agroteknologi_stbhinneka/' },
  { id: 'ig-prodi-kebidanan', unit: 'Kebidanan', category: 'FK', handle: '@kebidanan_stbhinneka.', url: 'https://www.instagram.com/kebidanan_stbhinneka/' },
]

const MEDIA_STORIES = [
  {
    id: 'story-ypsim',
    kicker: 'DOKUMENTER • YPSIM',
    title: 'Yayasan Perguruan Sultan Iskandar Muda',
    subtitle: 'Perjalanan dedikasi pendidikan, harmoni keberagaman, dan inovasi generasi masa depan.',
    channelName: 'YouTube @ypsim',
    logo: logoYpsim,
    youtubeUrl: 'https://www.youtube.com/@ypsim',
    themeClass: 'is-navy-theme',
  },
  {
    id: 'story-ustb',
    kicker: 'PROFIL INSTITUSI • ST BHINNEKA',
    title: 'Universitas Satya Terra Bhinneka',
    subtitle: 'Profil kampus modern berwawasan teknologi, keberlanjutan, dan semangat kebhinnekaan.',
    channelName: 'YouTube @ST_Bhinneka',
    logo: logoUstb,
    youtubeUrl: 'https://www.youtube.com/@ST_Bhinneka',
    themeClass: 'is-emerald-theme',
  },
]

const BRAND_SHOWCASE_ITEMS = [
  {
    id: 'event-campaign',
    title: 'Kampanye Acara',
    subtitle: 'Area materi resmi',
    count: '6 Karya',
    gradient: 'linear-gradient(135deg, #1E56B5 0%, #3B82F6 52%, #06B6D4 100%)',
    glassTint: 'rgba(30, 86, 181, 0.12)',
    accentColor: '#1E56B5',
    stories: [
      {
        id: 'ec-1',
        tag: 'YPSIM • FESTIVAL',
        title: 'HUT 39 Tahun YPSIM — Harmoni Keberagaman',
        format: 'Visual Utama & Latar Panggung',
        bg: 'linear-gradient(135deg, #041330 0%, #1E56B5 60%, #38BDF8 100%)',
        logo: logoYpsim,
      },
      {
        id: 'ec-2',
        tag: 'ST BHINNEKA • ADMISI',
        title: 'Gelar Terbuka & Pameran Kampus 2026',
        format: 'Karosel Instagram & Spanduk LED',
        bg: 'linear-gradient(135deg, #073822 0%, #0B8E36 58%, #34D399 100%)',
        logo: logoUstb,
      },
      {
        id: 'ec-3',
        tag: 'YPSIM • KOMPETISI',
        title: 'Olimpiade Sains & Seni Pelajar Sumatera Utara',
        format: 'Poster Digital & Sertifikat Resmi',
        bg: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 58%, #818CF8 100%)',
        logo: logoYpsim,
      },
      {
        id: 'ec-4',
        tag: 'ST BHINNEKA • SEMINAR',
        title: 'Konferensi Nasional Teknologi & Keberlanjutan',
        format: 'Identitas Acara & Paket Pers',
        bg: 'linear-gradient(135deg, #0F172A 0%, #0284C7 60%, #F9C11C 100%)',
        logo: logoUstb,
      },
      {
        id: 'ec-5',
        tag: 'YPSIM • PENERIMAAN',
        title: 'SPMB Tahun Ajaran Baru PGTK – SMK',
        format: 'Baliho, Flyer & Video Pembuka Reels',
        bg: 'linear-gradient(135deg, #064E3B 0%, #059669 60%, #FBBF24 100%)',
        logo: logoYpsim,
      },
      {
        id: 'ec-6',
        tag: 'ST BHINNEKA • WISUDA',
        title: 'Sidang Terbuka Senat & Wisuda Sarjana',
        format: 'Tampilan Siaran Langsung & Pojok Foto',
        bg: 'linear-gradient(135deg, #041E54 0%, #1D4ED8 65%, #F9C11C 100%)',
        logo: logoUstb,
      },
    ],
  },
  {
    id: 'branding',
    title: 'Identitas Jenama',
    subtitle: 'Area materi resmi',
    count: '5 Karya',
    gradient: 'linear-gradient(135deg, #0B8E36 0%, #10B981 55%, #F9C11C 100%)',
    glassTint: 'rgba(11, 142, 54, 0.12)',
    accentColor: '#0B8E36',
    stories: [
      {
        id: 'br-1',
        tag: 'SISTEM IDENTITAS',
        title: 'Sistem Identitas Visual Pusat Kreatif KOMDIGI',
        format: 'Panduan Spektrum Warna & Tipografi',
        bg: 'linear-gradient(135deg, #041E54 0%, #1E56B5 40%, #0B8E36 75%, #F9C11C 100%)',
        logo: komdigiLogo,
      },
      {
        id: 'br-2',
        tag: 'IDENTITAS UNIVERSITAS',
        title: 'Arsitektur Jenama ST Bhinneka',
        format: 'Tata Letak Logo, Alat Tulis & Suvenir',
        bg: 'linear-gradient(135deg, #064E3B 0%, #0B8E36 60%, #6EE7B7 100%)',
        logo: logoUstb,
      },
      {
        id: 'br-3',
        tag: 'JARINGAN SEKOLAH',
        title: 'Penyelarasan Visual 6 Unit Sekolah YPSIM',
        format: 'Lencana Unit, Seragam & Papan Penunjuk',
        bg: 'linear-gradient(135deg, #041330 0%, #0F3478 60%, #F9C11C 100%)',
        logo: logoYpsim,
      },
      {
        id: 'br-4',
        tag: 'IDENTITAS FAKULTAS',
        title: 'Lambang Visual Fakultas & Program Studi',
        format: 'Ikonografi & Presentasi Akademik',
        bg: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 58%, #38BDF8 100%)',
        logo: logoUstb,
      },
      {
        id: 'br-5',
        tag: 'GRAFIS LINGKUNGAN',
        title: 'Penunjuk Arah & Mural Dinding Kampus Modern',
        format: 'Pratinjau 3D & Papan Nama Arsitektural',
        bg: 'linear-gradient(135deg, #14532D 0%, #16A34A 60%, #FDE047 100%)',
        logo: logoYpsim,
      },
    ],
  },
  {
    id: 'graphic-design',
    title: 'Desain Grafis',
    subtitle: 'Area materi resmi',
    count: '6 Karya',
    gradient: 'linear-gradient(135deg, #E63935 0%, #F97316 52%, #F9C11C 100%)',
    glassTint: 'rgba(230, 57, 53, 0.12)',
    accentColor: '#D97706',
    stories: [
      {
        id: 'gd-1',
        tag: 'EDITORIAL • MAJALAH',
        title: 'Buletin Tahunan & Laporan Prestasi Institusi',
        format: 'Tata Letak Editorial 32 Halaman',
        bg: 'linear-gradient(135deg, #7C2D12 0%, #EA580C 58%, #FBBF24 100%)',
        logo: logoYpsim,
      },
      {
        id: 'gd-2',
        tag: 'PAKET MEDIA SOSIAL',
        title: 'Sistem Templat Feed & Cerita Instagram Resmi',
        format: 'Sistem Modular Canva & Figma',
        bg: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 55%, #F9C11C 100%)',
        logo: logoUstb,
      },
      {
        id: 'gd-3',
        tag: 'INFOGRAFIS',
        title: 'Infografis Jalur Beasiswa & Kurikulum Merdeka',
        format: 'Ilustrasi Vektor & Visual Data',
        bg: 'linear-gradient(135deg, #065F46 0%, #10B981 60%, #A7F3D0 100%)',
        logo: logoYpsim,
      },
      {
        id: 'gd-4',
        tag: 'CETAK & LUAR RUANG',
        title: 'Baliho Utama, Umbul-Umbul & Brosur Lipat',
        format: 'Siap Cetak CMYK Resolusi Tinggi',
        bg: 'linear-gradient(135deg, #991B1B 0%, #E63935 55%, #F9C11C 100%)',
        logo: logoUstb,
      },
      {
        id: 'gd-5',
        tag: 'SERTIFIKAT & PENGHARGAAN',
        title: 'Desain Piagam Penghargaan & E-Sertifikat',
        format: 'Pola Guilloche & Spesifikasi Foil Emas',
        bg: 'linear-gradient(135deg, #041E54 0%, #1E40AF 62%, #F9C11C 100%)',
        logo: komdigiLogo,
      },
      {
        id: 'gd-6',
        tag: 'SPANDUK DIGITAL',
        title: 'Banner Utama Situs Web & Portal Akademik',
        format: 'Grafis Web Responsif',
        bg: 'linear-gradient(135deg, #1E1B4B 0%, #4F46E5 58%, #06B6D4 100%)',
        logo: logoUstb,
      },
    ],
  },
  {
    id: 'brand-resources',
    title: 'Sumber Daya Jenama',
    subtitle: 'Area materi resmi',
    count: '4 Paket',
    gradient: 'linear-gradient(135deg, #041E54 0%, #2563EB 52%, #0B8E36 100%)',
    glassTint: 'rgba(4, 30, 84, 0.12)',
    accentColor: '#041E54',
    stories: [
      {
        id: 'res-1',
        tag: 'LOGO RESMI',
        title: 'Logo Utama YPSIM, Unit Sekolah & ST Bhinneka',
        format: 'PNG Transparan, SVG & Vektor EPS',
        bg: 'linear-gradient(135deg, #041330 0%, #1E56B5 62%, #60A5FA 100%)',
        logo: komdigiLogo,
      },
      {
        id: 'res-2',
        tag: 'TEMPLAT PRESENTASI',
        title: 'Templat PowerPoint & Google Slides Institusi',
        format: 'Salindia Utama Layar Lebar 16:9',
        bg: 'linear-gradient(135deg, #073822 0%, #0B8E36 62%, #34D399 100%)',
        logo: logoUstb,
      },
      {
        id: 'res-3',
        tag: 'PERANGKAT DOKUMEN',
        title: 'Kop Surat Resmi, Amplop & Kartu Nama',
        format: 'Standar Cetak DOCX & PDF',
        bg: 'linear-gradient(135deg, #041E54 0%, #0F3478 58%, #F9C11C 100%)',
        logo: logoYpsim,
      },
      {
        id: 'res-4',
        tag: 'STUDIO VIRTUAL',
        title: 'Latar Belakang Virtual Zoom & Video Pembuka',
        format: 'Gambar 4K & Video Berulang MP4',
        bg: 'linear-gradient(135deg, #1E1B4B 0%, #2563EB 58%, #10B981 100%)',
        logo: komdigiLogo,
      },
    ],
  },
]

const GOOGLE_DRIVE_BRAND_URL =
  'https://drive.google.com/drive/folders/16sQ037i1XZd7gLH0Px6FU9AvVfxX0RGV'

const FAQ_CHAT_DATA = [
  {
    id: 'cara-order',
    question: 'Bagaimana cara memesan?',
    keywords: ['order', 'pesan', 'ajukan', 'cara', 'mulai', 'portal', 'request', 'pesanan'],
    answer:
      'Pilih portal institusi Anda (Perguruan Sultan Iskandar Muda atau Universitas Satya Terra Bhinneka), lalu klik "Masuk portal" untuk mengisi formulir kebutuhan kreatif beserta ringkasan tugas dan tenggat waktunya.',
  },
  {
    id: 'lihat-hasil',
    question: 'Bagaimana melihat hasil?',
    keywords: ['hasil', 'lacak', 'cek', 'status', 'progres', 'selesai', 'link', 'tautan'],
    answer:
      'Pantau status pengerjaan melalui menu "Orderan" di navigasi atas menggunakan kode pesanan Anda. Tautan berkas akhir (Google Drive / pratinjau) akan muncul otomatis saat berstatus Selesai.',
  },
  {
    id: 'revisi',
    question: 'Apakah bisa meminta revisi?',
    keywords: ['revisi', 'ubah', 'edit', 'perbaikan', 'ganti', 'koreksi'],
    answer:
      'Bisa. Setiap pengajuan desain maupun video mendapatkan hingga 2 kali revisi minor (teks, warna, atau penyesuaian tata letak) sebelum berkas utama akhir dirilis.',
  },
  {
    id: 'lama-pengerjaan',
    question: 'Berapa lama pengerjaan?',
    keywords: ['lama', 'waktu', 'hari', 'estimasi', 'deadline', 'kapan', 'durasi', 'tenggat'],
    answer:
      'Desain grafis & konten media sosial membutuhkan 2–3 hari kerja, sedangkan produksi video profil, liputan acara, atau materi kampanye besar memerlukan 5–7 hari kerja sejak ringkasan kebutuhan lengkap diterima.',
  },
]

function Dashboard({ onSelectUstb, onSelectYpsim, onPlayShowreel }) {
  const [activeId, setActiveId] = useState(null)
  const [channelTab, setChannelTab] = useState('all')
  const [channelSearch, setChannelSearch] = useState('')
  const selectorSectionRef = useRef(null)
  const mediaSectionRef = useRef(null)
  const channelsSectionRef = useRef(null)
  const creativeRequestSectionRef = useRef(null)
  const chatBodyRef = useRef(null)
  const heroVideoRef = useRef(null)

  // State Modal Galeri Cerita
  const [activeShowcase, setActiveShowcase] = useState(null)
  const [activeStoryIndex, setActiveStoryIndex] = useState(0)

  // State Tanya Jawab & Asisten Mini
  const [openFaqId, setOpenFaqId] = useState('cara-order')
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'bot-welcome',
      sender: 'bot',
      text: 'Halo! Saya Asisten Komdigi. Pilih pertanyaan di bawah atau ketik kata kunci (cara memesan, hasil, revisi, lama pengerjaan).',
    },
  ])

  const handleUstbClick = useCallback(() => {
    setActiveId('ustb')
    if (onSelectUstb) {
      onSelectUstb()
    } else {
      console.log('Masuk ke Ruang Kerja Pesanan Desain: Universitas Satya Terra Bhinneka')
    }
  }, [onSelectUstb])

  const handleYpsimClick = useCallback(() => {
    setActiveId('/orderypsim')
    if (onSelectYpsim) {
      onSelectYpsim()
    } else {
      console.log('Masuk ke Ruang Kerja Pesanan Desain: Yayasan Perguruan Sultan Iskandar Muda')
    }
  }, [onSelectYpsim])

  // Pastikan video latar otomatis terputar pada ponsel/mode hemat daya
  useEffect(() => {
    const vid = heroVideoRef.current
    if (!vid) return
    vid.defaultMuted = true
    vid.muted = true
    const playPromise = vid.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Diam jika putar otomatis ditahan peramban
      })
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

      if (activeShowcase) {
        if (e.key === 'Escape') {
          setActiveShowcase(null)
        } else if (e.key === 'ArrowRight') {
          setActiveStoryIndex((prev) => (prev + 1) % activeShowcase.stories.length)
        } else if (e.key === 'ArrowLeft') {
          setActiveStoryIndex(
            (prev) => (prev - 1 + activeShowcase.stories.length) % activeShowcase.stories.length
          )
        }
        return
      }

      if (e.key === '1') handleYpsimClick()
      if (e.key === '2') handleUstbClick()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleUstbClick, handleYpsimClick, activeShowcase])

  useEffect(() => {
    if (activeShowcase) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeShowcase])

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight
    }
  }, [chatMessages])

  const requestVideoRef = useRef(null)

  useEffect(() => {
    const vid = requestVideoRef.current
    if (!vid) return
    vid.defaultMuted = true
    vid.muted = true
    const playPromise = vid.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {})
    }
  }, [])

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`)
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`)
  }

  const scrollToInstitutions = (e) => {
    if (e) e.preventDefault()
    if (selectorSectionRef.current) {
      selectorSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const scrollToChannels = (e) => {
    if (e) e.preventDefault()
    if (channelsSectionRef.current) {
      channelsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const scrollToCreativeRequest = (e) => {
    if (e) e.preventDefault()
    if (creativeRequestSectionRef.current) {
      creativeRequestSectionRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }

  const handlePlayAction = () => {
    if (onPlayShowreel) {
      onPlayShowreel()
    } else if (mediaSectionRef.current) {
      mediaSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const openShowcaseGallery = (item, startIdx = 0) => {
    setActiveShowcase(item)
    setActiveStoryIndex(startIdx)
  }

  const handleAskFaqBot = (rawText) => {
    const cleanText = rawText.trim()
    if (!cleanText) return

    const lower = cleanText.toLowerCase()
    const matched = FAQ_CHAT_DATA.find(
      (item) =>
        item.question.toLowerCase() === lower ||
        item.keywords.some((kw) => lower.includes(kw))
    )

    const replyText = matched
      ? matched.answer
      : 'Maaf, saya hanya dapat menjawab pertanyaan seputar: cara memesan, cara melihat hasil, permintaan revisi, dan lama pengerjaan. Silakan pilih salah satu topik tersebut.'

    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: cleanText },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: replyText },
    ])
    setChatInput('')
  }

  const networks = [
    {
      id: 'ypsim',
      title: 'Jaringan Sekolah',
      institution: 'Yayasan Perguruan Sultan Iskandar Muda',
      units: 'PGTK, SD Utama, SD Bilingual, SMP, SMA, SMK',
      logo: logoYpsim,
      alt: 'Logo Yayasan Perguruan Sultan Iskandar Muda',
      accent: '#0B8E36',
    },
    {
      id: 'ustb',
      title: 'Jaringan Universitas',
      institution: 'Universitas Satya Terra Bhinneka',
      units: 'Fakultas, program studi, lembaga, dan unit',
      logo: logoUstb,
      alt: 'Logo Universitas Satya Terra Bhinneka',
      accent: '#1E56B5',
    },
  ]

  const filteredIgDirectory = useMemo(() => {
    const sourceList = channelTab === 'school' ? SCHOOL_IG_DIRECTORY : UNIV_IG_DIRECTORY
    const keyword = channelSearch.trim().toLowerCase()
    if (!keyword) return sourceList
    return sourceList.filter(
      (item) =>
        item.unit.toLowerCase().includes(keyword) ||
        item.handle.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword)
    )
  }, [channelTab, channelSearch])

  const renderPlatformBadgeIcon = (type) => {
    if (type === 'instagram') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      )
    }
    if (type === 'youtube') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      )
    }
    if (type === 'website') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      )
    }
    if (type === 'linkedin' || type === 'linked') {
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      )
    }
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    )
  }

  return (
    <div className="db-page">
      <div className="db-bg-grid" aria-hidden="true" />
      <div className="db-ambient-light" aria-hidden="true" />

      <Header onOpenOrderModal={scrollToInstitutions} />

      {/* =========================================================
          1. SPANDUK UTAMA DENGAN VIDEO BERULANG 16:9 (ruangan.mp4)
         ========================================================= */}
      <section className="db-hero db-hero--video" aria-label="Pengantar Komunikasi Digital">
        {/* Lapisan Video Berulang Latar Belakang */}
        <div className="db-hero-video-layer" aria-hidden="true">
          <video
            ref={heroVideoRef}
            className="db-hero-bg-video"
            src={heroBgVideo}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
          <div className="db-request-video-scrim" />
          <div className="db-request-video-vignette" />
          <div className="db-request-video-blender" />
        </div>

        <div className="db-hero-pattern" aria-hidden="true" />
        <div className="db-hero-glow-blue" aria-hidden="true" />
        <div className="db-hero-glow-gold" aria-hidden="true" />

        <div className="db-hero-inner">
          <div className="db-hero-content">
            <span className="db-hero-kicker">KOMUNIKASI DIGITAL • YPSIM</span>
            <h1 className="db-hero-title">
              Menghubungkan insan.
              <span>Menciptakan dampak.</span>
            </h1>
            <p className="db-hero-subtitle">
              Satu pusat komunikasi digital, produksi kreatif, dan pengelolaan media sekolah dan universitas.
            </p>

            <div className="db-hero-actions">
              <a
                href="#creative-request"
                className="db-hero-btn-primary"
                onClick={scrollToCreativeRequest}
              >
                Ajukan kebutuhan kreatif
              </a>

              <a
                href="#channels"
                className="db-hero-btn-secondary"
                onClick={scrollToChannels}
              >
                Jelajahi media resmi
              </a>
            </div>
          </div>

          <div className="db-hero-visual">
            <div className="db-glass-showcase-stage">
              <div className="db-glass-wallpaper-aura" aria-hidden="true" />
              <div className="db-glass-tilted-back" aria-hidden="true" />
              <div className="db-glass-tilted-mid" aria-hidden="true" />

              <div className="db-hero-frosted-card">
                <div className="db-frosted-sheen" aria-hidden="true" />

                <div className="db-hero-spectrum-bars" aria-hidden="true">
                  <span style={{ backgroundColor: '#1E56B5' }} />
                  <span style={{ backgroundColor: '#E63935' }} />
                  <span style={{ backgroundColor: '#F9C11C' }} />
                  <span style={{ backgroundColor: '#15803D' }} />
                </div>

                <span className="db-hero-card-eyebrow">KOMUNIKASI KREATIF</span>
                <p className="db-hero-card-heading">
                  Gagasan menjadi
                  <br />
                  dampak nyata.
                </p>

                <div className="db-hero-card-footer">
                  <button
                    type="button"
                    className="db-play-showcase-btn"
                    onClick={handlePlayAction}
                  >
                    <span className="db-play-circle" aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="7 4 20 12 7 20 7 4" />
                      </svg>
                    </span>
                    <span className="db-play-label">Jelajahi Video Karya</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. PITA STATISTIK INSTITUSI KACA
         ========================================================= */}
      <div className="db-ribbon-bar">
        <div className="db-ribbon-inner">
          {RIBBON_STATS.map((stat) => (
            <div key={stat.label} className="db-ribbon-item">
              <span
                className="db-ribbon-dot"
                style={{ backgroundColor: stat.accent }}
                aria-hidden="true"
              />
              <span className="db-ribbon-num" style={{ color: stat.accent }}>
                {stat.num}
              </span>
              <span className="db-ribbon-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================
          3. SIAPA KAMI — JARINGAN INSTITUSI
         ========================================================= */}
      <section
        id="tentang"
        ref={selectorSectionRef}
        className="db-section db-section-who"
        aria-labelledby="who-heading"
      >
        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">SIAPA KAMI</span>
            <h2 id="who-heading" className="db-section-title">
              Di balik setiap cerita, ada kreativitas.
            </h2>
            <p className="db-section-desc">
              Komdigi mendukung komunikasi institusi yang informatif, kreatif, dan konsisten.
            </p>
          </div>

          <div className="db-network-grid">
            {networks.map((item) => {
              const isActive = activeId === item.id
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  className={`db-glass-network-card ${isActive ? 'is-active' : ''}`}
                  style={{ '--net-accent': item.accent, '--net-tint': item.tint }}
                  onClick={item.action}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      item.action()
                    }
                  }}
                  onMouseMove={handleMouseMove}
                  aria-pressed={isActive}
                >
                  <span className="db-glass-top-spectrum" aria-hidden="true" />
                  <span className="db-network-ambient-orb" aria-hidden="true" />

                  <div className="db-network-card-top">
                    <div className="db-network-logo-glass">
                      <img
                        src={item.logo}
                        alt={item.alt}
                        className="db-network-logo-img"
                      />
                    </div>

                    <span className="db-network-action-pill" aria-hidden="true">
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </span>
                  </div>

                  <div className="db-network-card-body">
                    <span className="db-network-inst-tag">{item.institution}</span>
                    <h3 className="db-network-title">{item.title}</h3>
                    <p className="db-network-units">{item.units}</p>

                    <div className="db-network-cta-footer">
                      <a
                        href={item.igUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="db-blue-glass-ig-btn"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Kunjungi Instagram resmi ${item.institution} (${item.igHandle})`}
                      >
                        <span className="db-blue-glass-sheen" aria-hidden="true" />
                        <span className="db-blue-glass-icon" aria-hidden="true" />
                        <span className="db-blue-glass-label">{item.igHandle}</span>
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. LAYANAN KAMI — KISI LAYANAN STUDIO KACA
         ========================================================= */}
      <section
        id="layanan"
        className="db-section db-section-services"
        aria-labelledby="services-heading"
      >
        <div className="db-services-ambient" aria-hidden="true" />

        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">LAYANAN KAMI</span>
            <h2 id="services-heading" className="db-section-title">
              Kreativitas untuk setiap kebutuhan.
            </h2>
            <p className="db-section-desc">
              Layanan digital dari konsep hingga publikasi.
            </p>
          </div>

          <div className="db-services-grid">
            {SERVICES_LIST.map((srv) => (
              <article
                key={srv.id}
                className="db-glass-service-card"
                style={{ '--srv-color': srv.color, '--srv-tint': srv.tint }}
                onMouseMove={handleMouseMove}
              >
                <div className="db-service-header">
                  <div className="db-service-icon-glass" aria-hidden="true">
                    {srv.icon}
                  </div>
                  <h3 className="db-service-title">{srv.title}</h3>
                </div>
                <p className="db-service-desc">{srv.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. KANAL DIGITAL RESMI
         ========================================================= */}
      <section
        id="channels"
        ref={channelsSectionRef}
        className="db-section db-section-channels"
        aria-labelledby="channels-heading"
      >
        <div className="db-container">
          <div className="db-channels-top-bar">
            <div className="db-section-head db-channels-head">
              <span className="db-section-kicker">KANAL DIGITAL RESMI</span>
              <h2 id="channels-heading" className="db-section-title">
                Tetap terhubung bersama kami.
              </h2>
              <p className="db-section-desc">
                Kanal digital resmi sekolah dan universitas.
              </p>
            </div>

            <div className="db-channels-controls">
              <div className="db-channels-tabs" role="tablist" aria-label="Filter direktori kanal digital">
                <button
                  type="button"
                  role="tab"
                  aria-selected={channelTab === 'all'}
                  className={`db-channel-tab ${channelTab === 'all' ? 'is-active' : ''}`}
                  onClick={() => {
                    setChannelTab('all')
                    setChannelSearch('')
                  }}
                >
                  Semua
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={channelTab === 'school'}
                  className={`db-channel-tab ${channelTab === 'school' ? 'is-active' : ''}`}
                  onClick={() => setChannelTab('school')}
                >
                  Sekolah
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={channelTab === 'university'}
                  className={`db-channel-tab ${channelTab === 'university' ? 'is-active' : ''}`}
                  onClick={() => setChannelTab('university')}
                >
                  Universitas
                </button>
              </div>

              {channelTab !== 'all' && (
                <div className="db-channel-search-wrap">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    value={channelSearch}
                    onChange={(e) => setChannelSearch(e.target.value)}
                    placeholder={
                      channelTab === 'school'
                        ? 'Cari unit sekolah...'
                        : 'Cari prodi / unit...'
                    }
                    className="db-channel-search-input"
                  />
                </div>
              )}
            </div>
          </div>

          {channelTab === 'all' && (
            <div className="db-channels-overview-grid">
              {OVERVIEW_CHANNELS.map((group) => (
                <article
                  key={group.id}
                  className="db-glass-channel-card"
                  style={{ '--ch-accent': group.accent }}
                  onMouseMove={handleMouseMove}
                >
                  <div className="db-channel-card-header">
                    <div className="db-channel-inst-info">
                      <div className="db-channel-mini-logo">
                        <img src={group.logo} alt={group.institution} />
                      </div>
                      <div>
                        <span className="db-channel-network-pill">{group.badge}</span>
                        <h3 className="db-channel-card-title">{group.institution}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="db-channel-rows">
                    {group.items.map((row) => (
                      <div key={row.platform} className="db-channel-row">
                        <div className="db-channel-row-left">
                          <span className={`db-platform-icon is-${row.type}`} aria-hidden="true">
                            {renderPlatformBadgeIcon(row.type)}
                          </span>
                          <span className="db-channel-platform-name">{row.platform}</span>
                        </div>

                        <span className="db-channel-handle">{row.handle}</span>

                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="db-channel-visit-link"
                        >
                          <span>Kunjungi</span>
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M7 17 17 7" />
                            <path d="M7 7h10v10" />
                          </svg>
                        </a>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {channelTab !== 'all' && (
            <div className="db-ig-directory-wrapper">
              <div className="db-ig-directory-banner">
                <div className="db-ig-banner-left">
                  <span className="db-ig-gradient-icon" aria-hidden="true">
                    {renderPlatformBadgeIcon('instagram')}
                  </span>
                  <div>
                    <h3 className="db-ig-banner-title">
                      {channelTab === 'school'
                        ? 'Instagram Resmi — YPSIM'
                        : 'Instagram Resmi — ST Bhinneka'}
                    </h3>
                    <p className="db-ig-banner-sub">
                      {channelTab === 'school'
                        ? 'PGTK, SD, SMP, SMA & SMK'
                        : 'Universitas & Program Studi'}
                    </p>
                  </div>
                </div>
                <span className="db-ig-count-pill">
                  {filteredIgDirectory.length} Akun
                </span>
              </div>

              {filteredIgDirectory.length > 0 ? (
                <div className="db-ig-cards-grid">
                  {filteredIgDirectory.map((ig) => (
                    <a
                      key={ig.id}
                      href={ig.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="db-glass-ig-card"
                      onMouseMove={handleMouseMove}
                    >
                      <div className="db-ig-card-top">
                        <span className="db-ig-card-badge">{ig.category}</span>
                        <span className="db-ig-card-arrow" aria-hidden="true">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M7 17 17 7" />
                            <path d="M7 7h10v10" />
                          </svg>
                        </span>
                      </div>

                      <div className="db-ig-card-body">
                        <h4 className="db-ig-unit-name">{ig.unit}</h4>
                        <div className="db-ig-handle-row">
                          <span className="db-ig-mini-glyph" aria-hidden="true">
                            {renderPlatformBadgeIcon('instagram')}
                          </span>
                          <span className="db-ig-handle-text">{ig.handle}</span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="db-ig-empty-state">
                  <p>Akun "{channelSearch}" tidak ditemukan.</p>
                  <button
                    type="button"
                    className="db-ig-reset-btn"
                    onClick={() => setChannelSearch('')}
                  >
                    Atur ulang
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          6. PUSAT MEDIA
         ========================================================= */}
      <section
        id="media-center"
        ref={mediaSectionRef}
        className="db-section db-section-media"
        aria-labelledby="media-heading"
      >
        <div className="db-media-ambient-wallpaper" aria-hidden="true" />

        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">PUSAT MEDIA</span>
            <h2 id="media-heading" className="db-section-title">
              Kisah yang layak disaksikan.
            </h2>
            <p className="db-section-desc">
              Video profil institusi dan dokumentasi kegiatan.
            </p>
          </div>

          <div className="db-media-grid">
            {MEDIA_STORIES.map((story, index) => {
              const videoSrc = index === 0 ? yayasan : univ

              return (
                <a
                  key={story.id}
                  href={story.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`db-media-glass-card ${story.themeClass}`}
                  onMouseMove={handleMouseMove}
                >
                  {/* AREA KARTU DENGAN LATAR BELAKANG VIDEO LOKAL BERULANG */}
                  <div className="db-media-wallpaper-stage db-media-stage--yt-bg">
                    <div className="db-media-card-yt-layer" aria-hidden="true">
                      <video
                        className="db-media-card-local-video"
                        src={videoSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                      />
                      <div className="db-media-card-yt-scrim" />
                    </div>

                    <div className="db-media-mesh-orb-1" aria-hidden="true" />
                    <div className="db-media-mesh-orb-2" aria-hidden="true" />
                    <div className="db-media-dot-matrix" aria-hidden="true" />
                    <div className="db-media-glass-sheen" aria-hidden="true" />

                    <div className="db-media-stage-top">
                      <span className="db-media-glass-tag">{story.kicker}</span>
                      <div className="db-media-logo-glass">
                        <img src={story.logo} alt={story.title} />
                      </div>
                    </div>

                    <div className="db-media-stage-center">
                      <h3 className="db-media-stage-title">{story.title}</h3>
                      <p className="db-media-stage-sub">{story.subtitle}</p>
                    </div>

                    <div className="db-media-play-pill" aria-hidden="true">
                      <span className="db-media-play-ring">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="7 4 20 12 7 20 7 4" />
                        </svg>
                      </span>
                      <span className="db-media-channel-label">{story.channelName}</span>
                    </div>
                  </div>

                  {/* BAGIAN PUTIH BAWAH KARTU */}
                  <div className="db-media-card-footer">
                    <span className="db-media-watch-cta">
                      <span>Tonton video</span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </span>

                    <span className="db-media-yt-badge" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                      <span>YouTube</span>
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          7. PAMERAN KREATIF / PUSAT JENAMA
         ========================================================= */}
      <section
        id="showcase"
        className="db-section db-section-showcase"
        aria-labelledby="showcase-heading"
      >
        <div className="db-showcase-ambient-glow" aria-hidden="true" />

        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">PAMERAN KREATIF / PUSAT JENAMA</span>
            <h2 id="showcase-heading" className="db-section-title">
              Dari gagasan menjadi karya kreatif.
            </h2>
            <p className="db-section-desc">
              Portofolio dan referensi aset resmi institusi.
            </p>
          </div>

          <div className="db-showcase-grid">
            {BRAND_SHOWCASE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="db-showcase-glass-btn"
                style={{
                  '--sc-gradient': item.gradient,
                  '--sc-tint': item.glassTint,
                  '--sc-accent': item.accentColor,
                }}
                onClick={() => openShowcaseGallery(item, 0)}
                onMouseMove={handleMouseMove}
              >
                <span className="db-sc-gradient-aura" aria-hidden="true" />
                <span className="db-sc-glass-sheen" aria-hidden="true" />

                <div className="db-sc-story-stack" aria-hidden="true">
                  {item.stories.slice(0, 3).map((st, idx) => (
                    <span
                      key={st.id}
                      className="db-sc-mini-story-card"
                      style={{
                        background: st.bg,
                        '--stack-i': idx,
                      }}
                    >
                      <img src={st.logo} alt="" />
                    </span>
                  ))}
                </div>

                <div className="db-sc-btn-body">
                  <div className="db-sc-title-row">
                    <h3 className="db-sc-title">{item.title}</h3>
                    <span className="db-sc-arrow" aria-hidden="true">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </span>
                  </div>

                  <div className="db-sc-meta-row">
                    <span className="db-sc-subtitle">{item.subtitle}</span>
                    <span className="db-sc-count-pill">{item.count}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          8. PUSAT JENAMA -> GOOGLE DRIVE
         ========================================================= */}
      <section
        id="brand-center"
        className="db-section db-section-brand-center"
        aria-labelledby="brand-center-heading"
      >
        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">PUSAT JENAMA</span>
            <h2 id="brand-center-heading" className="db-section-title">
              Identitas yang konsisten.
            </h2>
            <p className="db-section-desc">
              Pusat referensi aset resmi untuk mendukung komunikasi institusi.
            </p>
          </div>

          <div className="db-brand-center-grid">
            <a
              href={GOOGLE_DRIVE_BRAND_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="db-brand-asset-card"
              onMouseMove={handleMouseMove}
            >
              <span className="db-glass-top-spectrum" aria-hidden="true" />
              <div className="db-brand-card-top">
                <h3 className="db-brand-card-title">Aset Logo Resmi</h3>
                <div className="db-brand-logo-showcase">
                  <img
                    src={komdigiLogo}
                    alt="Pusat Kreatif KOMDIGI"
                    className="db-brand-logo-preview"
                  />
                </div>
              </div>

              <div className="db-brand-card-footer">
                <span className="db-brand-drive-cta">
                  <span>Unduh logo</span>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
                <span className="db-brand-drive-badge">Google Drive</span>
              </div>
            </a>

            <a
              href={GOOGLE_DRIVE_BRAND_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="db-brand-asset-card"
              onMouseMove={handleMouseMove}
            >
              <span className="db-glass-top-spectrum" aria-hidden="true" />
              <div className="db-brand-card-top">
                <h3 className="db-brand-card-title">Panduan identitas &amp; templat</h3>
                <p className="db-brand-card-desc">
                  Panduan identitas visual, palet warna, tipografi, templat presentasi, dan aset logo resmi institusi.
                </p>
              </div>

              <div className="db-brand-card-footer">
                <span className="db-brand-drive-cta">
                  <span>Buka folder panduan</span>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
                <span className="db-brand-drive-badge">Google Drive</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================
          9. MARI BERKARYA BERSAMA
         ========================================================= */}
      <section
        id="creative-request"
        ref={creativeRequestSectionRef}
        className="db-request-banner"
        aria-labelledby="request-heading"
      >
        <div className="db-request-video-layer" aria-hidden="true">
          <video
            ref={requestVideoRef}
            className="db-request-bg-video"
            src={kampusBgVideo}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
          <div className="db-request-video-scrim" />
          <div className="db-request-video-vignette" />
        </div>
        <div className="db-container db-request-inner">
          <div className="db-request-head">
            <span className="db-hero-kicker">MARI BERKARYA BERSAMA</span>
            <h2 id="request-heading" className="db-request-title">
              Punya kebutuhan kreatif?
            </h2>
          </div>

          <div className="db-portal-cards-grid">
            <div className="db-portal-white-card">
              <div className="db-portal-card-head">
                <div>
                  <span className="db-portal-kicker is-school">PORTAL SEKOLAH</span>
                  <h3 className="db-portal-name">Perguruan Sultan Iskandar Muda</h3>
                </div>
                <img
                  src={logoYpsim}
                  alt="Logo YPSIM"
                  className="db-portal-mini-logo"
                />
              </div>

              <button
                type="button"
                className="db-portal-btn is-school"
                onClick={handleYpsimClick}
              >
                <span>Masuk portal</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="db-portal-white-card">
              <div className="db-portal-card-head">
                <div>
                  <span className="db-portal-kicker is-univ">PORTAL UNIVERSITAS</span>
                  <h3 className="db-portal-name">Universitas Satya Terra Bhinneka</h3>
                </div>
                <img
                  src={logoUstb}
                  alt="Logo ST Bhinneka"
                  className="db-portal-mini-logo"
                />
              </div>

              <button
                type="button"
                className="db-portal-btn is-univ"
                onClick={handleUstbClick}
              >
                <span>Masuk portal</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          10. PUSAT BANTUAN + ASISTEN TANYA JAWAB
         ========================================================= */}
      <section
        id="help-center"
        className="db-section db-section-faq"
        aria-labelledby="faq-heading"
      >
        <div className="db-container">
          <div className="db-section-head">
            <span className="db-section-kicker">PUSAT BANTUAN</span>
            <h2 id="faq-heading" className="db-section-title">
              Pertanyaan yang sering diajukan.
            </h2>
          </div>

          <div className="db-faq-layout">
            <div className="db-faq-list">
              {FAQ_CHAT_DATA.map((faq) => {
                const isOpen = openFaqId === faq.id
                return (
                  <div
                    key={faq.id}
                    className={`db-faq-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="db-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    >
                      <span>{faq.question}</span>
                      <span className="db-faq-plus" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="db-faq-answer">
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <aside className="db-faq-chatbot" aria-label="Asisten Tanya Jawab Komdigi">
              <div className="db-chatbot-header">
                <div className="db-chatbot-agent">
                  <span className="db-chatbot-avatar" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 8V4H8" />
                      <rect width="16" height="12" x="4" y="8" rx="2" />
                      <path d="M2 14h2" />
                      <path d="M20 14h2" />
                      <path d="M15 13v2" />
                      <path d="M9 13v2" />
                    </svg>
                  </span>
                  <div>
                    <strong className="db-chatbot-name">Bantuan Cepat Komdigi</strong>
                    <span className="db-chatbot-status">
                      <i /> Tanya jawab otomatis
                    </span>
                  </div>
                </div>
              </div>

              <div className="db-chatbot-messages" ref={chatBodyRef}>
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`db-chat-bubble ${msg.sender === 'user' ? 'is-user' : 'is-bot'}`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="db-chatbot-chips">
                {FAQ_CHAT_DATA.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="db-chat-chip-btn"
                    onClick={() => handleAskFaqBot(item.question)}
                  >
                    {item.question}
                  </button>
                ))}
              </div>

              <form
                className="db-chatbot-input-bar"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAskFaqBot(chatInput)
                }}
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Tulis pertanyaan (mis. cara memesan)..."
                  aria-label="Tulis pertanyaan untuk asisten"
                />
                <button type="submit" aria-label="Kirim pertanyaan">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>
            </aside>
          </div>
        </div>
      </section>

      {/* =========================================================
          JENDELA GALERI CERITA PAMERAN KREATIF
         ========================================================= */}
      {activeShowcase && (
        <div
          className="db-story-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeri ${activeShowcase.title}`}
          onClick={() => setActiveShowcase(null)}
        >
          <div className="db-story-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="db-story-modal-head">
              <div>
                <span
                  className="db-story-modal-kicker"
                  style={{ color: activeShowcase.accentColor }}
                >
                  PAMERAN KREATIF • {activeShowcase.count}
                </span>
                <h3 className="db-story-modal-title">{activeShowcase.title}</h3>
              </div>

              <button
                type="button"
                className="db-story-modal-close"
                aria-label="Tutup galeri"
                onClick={() => setActiveShowcase(null)}
              >
                ✕
              </button>
            </div>

            <div className="db-story-progress-bars" aria-hidden="true">
              {activeShowcase.stories.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  className={`db-story-bar-segment ${idx === activeStoryIndex ? 'is-active' : ''} ${idx < activeStoryIndex ? 'is-passed' : ''}`}
                  onClick={() => setActiveStoryIndex(idx)}
                  aria-label={`Lihat karya ${idx + 1}`}
                />
              ))}
            </div>

            {(() => {
              const currentStory = activeShowcase.stories[activeStoryIndex]
              return (
                <div
                  className="db-story-hero-preview"
                  style={{ background: currentStory.bg }}
                >
                  <div className="db-story-preview-grid" aria-hidden="true" />
                  <div className="db-story-preview-sheen" aria-hidden="true" />

                  <div className="db-story-preview-top">
                    <span className="db-story-preview-tag">{currentStory.tag}</span>
                    <div className="db-story-preview-logo">
                      <img src={currentStory.logo} alt={currentStory.title} />
                    </div>
                  </div>

                  <div className="db-story-preview-center">
                    <span className="db-story-format-pill">{currentStory.format}</span>
                    <h4 className="db-story-preview-heading">{currentStory.title}</h4>
                  </div>

                  <div className="db-story-nav-controls">
                    <button
                      type="button"
                      className="db-story-nav-btn"
                      aria-label="Sebelumnya"
                      onClick={() =>
                        setActiveStoryIndex(
                          (prev) =>
                            (prev - 1 + activeShowcase.stories.length) %
                            activeShowcase.stories.length
                        )
                      }
                    >
                      ‹
                    </button>
                    <span className="db-story-counter-text">
                      {activeStoryIndex + 1} / {activeShowcase.stories.length}
                    </span>
                    <button
                      type="button"
                      className="db-story-nav-btn"
                      aria-label="Berikutnya"
                      onClick={() =>
                        setActiveStoryIndex(
                          (prev) => (prev + 1) % activeShowcase.stories.length
                        )
                      }
                    >
                      ›
                    </button>
                  </div>
                </div>
              )
            })()}

            <div className="db-story-thumb-strip">
              {activeShowcase.stories.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  className={`db-story-thumb-item ${idx === activeStoryIndex ? 'is-selected' : ''}`}
                  style={{ background: st.bg }}
                  onClick={() => setActiveStoryIndex(idx)}
                >
                  <img src={st.logo} alt={st.title} />
                  <span>{st.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default Dashboard