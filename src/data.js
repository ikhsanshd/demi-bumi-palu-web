// Semua isi website ada di file ini. Ubah teks di sini tanpa menyentuh tampilan.

export const contact = {
  address: 'Jl. Sis Aljufri No. 41, Palu, Sulawesi Tengah',
  email: 'demibumipalu@gmail.com',
  instagram: 'https://www.instagram.com/demibumipalu',
  instagramHandle: '@demibumipalu',
  whatsapp: 'https://wa.me/6282293746080',
  whatsappLabel: '0822-9374-6080 (Runitya)',
  linkedin: '', // isi tautan LinkedIn di sini; kosong = tidak ditampilkan
}

export const stats = [
  { value: 500, suffix: '+', label: 'Siswa dari 6 sekolah ikut SDGs School Roadshow 2022' },
  { value: 52, suffix: '', label: 'Peserta SDGs Youth Forum 2023' },
  { value: 45, suffix: '', label: 'Peserta Local Youth Forum 2024' },
  { value: 14, suffix: '', label: 'Anggota tim inti yang menggerakkan program' },
]

export const manifesto =
  'Sulawesi Tengah berada di urutan empat terbawah nasional dalam kesiapan mencapai SDGs 2030. Kami percaya perubahan besar dimulai dari kebiasaan kecil di lingkungan terdekat: belajar bersama, berdiskusi, lalu bergerak lewat aksi komunitas yang didukung riset.'

export const pillars = [
  { title: 'Research', icon: 'chart', text: 'Riset praktik pembangunan berkelanjutan di Sulawesi Tengah, mencari solusi berdasarkan teori dan data.' },
  { title: 'Media', icon: 'media', text: 'Menyebarluaskan edukasi pembangunan berkelanjutan lewat media sosial maupun media konvensional.' },
  { title: 'Project & Event', icon: 'calendar', text: 'Menjalankan proyek pendukung SDGs dan rangkaian kegiatan khusus untuk kalangan pemuda.' },
  { title: 'Store', icon: 'store', text: 'Memasarkan produk berkelanjutan dan memberi wadah bagi penjual lokal Sulawesi Tengah.' },
]

export const activities = [
  {
    img: '/img/lyf2024.jpg', tag: 'Forum', date: '4 Februari 2024', place: 'Bellrock Cafe, Palu',
    title: 'Local Youth Forum 2024: Muda Pilih Iklim',
    text: 'Diskusi arah pembangunan daerah yang berkelanjutan bersama 45 peserta dan calon legislatif dari tiga dapil Palu.',
  },
  {
    img: '/img/fgd2023.jpg', tag: 'Diskusi', date: '6 Oktober 2023', place: 'Kantor Gubernur',
    title: 'FGD bersama Newcastle University',
    text: 'Kondisi lingkungan Palu pasca bencana 28 September 2018, pertambangan ilegal, dan isu lingkungan kepemudaan.',
  },
  {
    img: '/img/expo2023.jpg', tag: 'Pameran', date: '2023', place: 'HUT Kota Palu',
    title: 'DBP Exhibition di HUT Kota Palu',
    text: 'Stan edukasi SDGs yang mengajak pengunjung menuliskan harapan dan aksi kecil mereka untuk bumi.',
  },
  {
    img: '/img/sdgs2023.jpg', tag: 'Forum', date: '5 April 2023', place: 'Hannah Homestay, Palu',
    title: 'SDGs Youth Forum 2023',
    text: 'Pemuda dan komunitas dalam pembangunan berkelanjutan, diikuti 52 peserta dan didukung Hannah Indonesia serta Telkom Indonesia.',
  },
  {
    img: '/img/bappeda.jpg', tag: 'Pemerintah', date: '14 Oktober 2022', place: 'Bappeda Kota Palu',
    title: 'Audiensi bersama Bappeda',
    text: 'Sharing session tentang implementasi Tujuan Pembangunan Berkelanjutan di Kota Palu.',
  },
  {
    img: '/img/roadshow.jpg', tag: 'Edukasi', date: 'Juni–September 2022', place: '6 sekolah di Palu',
    title: 'SDGs School Roadshow',
    text: 'Edukasi agenda SDGs dan kampanye #4AksiDemiBumi untuk lebih dari 500 siswa.',
  },
]

export const otherActivities = [
  ['Juli–Agustus 2022', 'Plastic Management Initiatives bersama SMA Al-Azhar Mandiri Palu.'],
  ['2023–2024', 'Seri Live Instagram: Hari Lingkungan Hidup, Hari Ozon, dan Hari Bumi.'],
  ['2023–2024', 'Seri "Teman Sharing": air bersih, transportasi publik, pertanian berkelanjutan, kesehatan.'],
  ['Berkala', 'Pembicara edukasi di sekolah, kampus, dan forum komunitas.'],
]

export const gallery = Array.from({ length: 12 }, (_, i) => `/img/galeri${String(i + 1).padStart(2, '0')}.jpg`)

export const team = [
  ['Putri Saviera', 'Founder & Chief Executive Officer'],
  ['Amardani', 'Chief Operation Officer'],
  ['Tesa Lokonika', 'Co-Founder & Head of Partnership'],
  ['Adi Warman', 'Head of Project Officer'],
  ['Mutmainnah', 'Head of Internal & Management Member'],
  ['Aisyah Annisa', 'Head of Media & Communication'],
  ['Runitya', 'Head of Research & Creative Education'],
  ['Riziq', 'Media & Communication'],
  ['Rangga', 'Project Officer'],
  ['Rizmud M.', 'Internal Dept, Admin and Finance'],
  ['Rifka Safitri', 'Internal Dept, Admin and Finance'],
  ['Clarie', 'Partnership & Busdev'],
  ['Tika A.', 'Partnership & Busdev'],
  ['Ridho', 'Research & Creative Education'],
].map(([name, role], i) => ({ name, role, img: `/img/tim${String(i + 1).padStart(2, '0')}.jpg` }))

export const communities = ['Palu Produktif', 'Earth Hour Palu', 'Trash Volunteer.ID', 'Arkompalu', 'Rubalang', 'World Cleanup Day Sulteng', 'Tadulako Muda']
export const partners = ['Hannah Indonesia', 'Telkom Indonesia', 'Sobat IndiHome', 'Bappeda Kota Palu', 'Newcastle University']

export const awards = [
  { title: 'Achieve Organizer Award', text: 'Untuk kampanye lingkungan, 2022' },
  { title: 'Penghargaan kepemimpinan muda', text: 'Diterima CEO Demi Bumi Palu di Dubai, 2023' },
]

export const programs = [
  ['Weekly Internal Sharing', 'Diskusi rutin mingguan antar anggota.'],
  ['Training of Trainers', 'Pelatihan agar anggota bisa melatih orang lain.'],
  ['SDGs Action Day', 'Hari aksi untuk menerapkan SDGs di lapangan.'],
  ['Sustainability Challenge Day', 'Tantangan keberlanjutan untuk anggota dan publik.'],
]
