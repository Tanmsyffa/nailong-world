export interface LandingZoneCard {
  id: string;
  order: string;
  name: string;
  tag: string;
  description: string;
  photo: string;
  photoAlt: string;
  mapCoords: [number, number];
  lockedInitially?: boolean;
}

export interface LandingCitizenCard {
  name: string;
  role: string;
  zone: string;
  photo: string;
}

export interface JourneyStepItem {
  step: string;
  title: string;
  summary: string;
}

export const LANDING_ZONES: readonly LandingZoneCard[] = [
  {
    id: 'z0-pelataran',
    order: 'Zona 01',
    name: 'Pelataran',
    tag: 'Titik awal',
    description:
      'Halaman batu hangat tempat langkah pertama dimulai, dikelilingi gazebo sore, tikar piknik, dan para Nailong penyambut.',
    photo: '/assets/2d/skybox/z0-pelataran.jpg',
    photoAlt: 'Panorama sore hangat di Pelataran Nailong Wonder World',
    mapCoords: [200, 192],
  },
  {
    id: 'z1-taman-bunga',
    order: 'Zona 02',
    name: 'Taman Bunga',
    tag: 'Padang mekar',
    description:
      'Padang bunga pastel untuk berjalan pelan, menyapa penjaga taman, dan menemukan petunjuk menuju bukit tertinggi.',
    photo: '/assets/2d/skybox/z1-taman-bunga.jpg',
    photoAlt: 'Pemandangan Taman Bunga dengan bunga mekar berwarna pastel',
    mapCoords: [82, 198],
  },
  {
    id: 'z2-danau-awan',
    order: 'Zona 03',
    name: 'Danau Awan',
    tag: 'Jembatan & dermaga',
    description:
      'Jembatan batu melengkung di atas air tenang, teratai mengapung, dan pulau langit yang melayang pelan di kejauhan.',
    photo: '/assets/2d/skybox/z2-danau-awan.jpg',
    photoAlt: 'Danau Awan dengan langit pastel dan pulau mengapung',
    mapCoords: [202, 108],
  },
  {
    id: 'z3-hutan-lentera',
    order: 'Zona 04',
    name: 'Hutan Lentera',
    tag: 'Senja hangat',
    description:
      'Jalan setapak teduh di bawah pepohonan tinggi, lampu jamur menyala, kunang-kunang lembut, dan petikan ukulele senja.',
    photo: '/assets/2d/skybox/z3-hutan-lentera.jpg',
    photoAlt: 'Suasana senja di Hutan Lentera dengan cahaya hangat',
    mapCoords: [322, 196],
  },
  {
    id: 'z4-kastel-harapan',
    order: 'Zona 05',
    name: 'Kastel Harapan',
    tag: 'Halaman kastel',
    description:
      'Halaman kastel berair mancur yang dijaga Nailong Pahlawan dan Ksatria sebelum memasuki jalur menanjak ke puncak.',
    photo: '/assets/2d/skybox/z4-kastel-harapan.jpg',
    photoAlt: 'Pemandangan Kastel Harapan di bawah langit senja',
    mapCoords: [298, 108],
  },
  {
    id: 'z5-puncak-rahasia',
    order: 'Zona 06',
    name: 'Puncak Rahasia',
    tag: 'Terbuka lewat perjalanan',
    description:
      'Bukit paling sunyi di atas awan. Terbuka setelah menyapa beberapa warga, tempat kejutan terakhir menunggu Kia.',
    photo: '/assets/2d/skybox/z5-puncak-rahasia.jpg',
    photoAlt: 'Pemandangan langit senja di Puncak Rahasia',
    mapCoords: [204, 42],
    lockedInitially: true,
  },
];

export const LANDING_MAP_PATHS: ReadonlyArray<[string, string]> = [
  ['z0-pelataran', 'z1-taman-bunga'],
  ['z0-pelataran', 'z2-danau-awan'],
  ['z0-pelataran', 'z3-hutan-lentera'],
  ['z0-pelataran', 'z4-kastel-harapan'],
  ['z1-taman-bunga', 'z2-danau-awan'],
  ['z3-hutan-lentera', 'z4-kastel-harapan'],
  ['z2-danau-awan', 'z5-puncak-rahasia'],
  ['z4-kastel-harapan', 'z5-puncak-rahasia'],
];

export const LANDING_CITIZENS: readonly LandingCitizenCard[] = [
  {
    name: 'Nailong Ceria',
    role: 'Penyambut Pelataran',
    zone: 'Pelataran',
    photo: '/assets/2d/citizens/nailong-ceria.jpg',
  },
  {
    name: 'Nailong Mahkota Bunga',
    role: 'Penjaga Taman Bunga',
    zone: 'Taman Bunga',
    photo: '/assets/2d/citizens/nailong-bunga.jpg',
  },
  {
    name: 'Nailong Koki Kue',
    role: 'Pembuat Kue',
    zone: 'Pelataran',
    photo: '/assets/2d/citizens/nailong-koki.jpg',
  },
  {
    name: 'Nailong Kostum Ayam',
    role: 'Penikmat Sore Gazebo',
    zone: 'Pelataran',
    photo: '/assets/2d/citizens/nailong-ayam.jpg',
  },
  {
    name: 'Nailong Pelukis',
    role: 'Pelukis Taman',
    zone: 'Taman Bunga',
    photo: '/assets/2d/citizens/nailong-pelukis.jpg',
  },
  {
    name: 'Nailong Pahlawan',
    role: 'Penjaga Kastel Harapan',
    zone: 'Kastel Harapan',
    photo: '/assets/2d/citizens/nailong-pahlawan.jpg',
  },
];

export const LANDING_JOURNEY_STEPS: readonly JourneyStepItem[] = [
  {
    step: '01',
    title: 'Buka gerbang dengan PIN',
    summary:
      'Dunia di dalam dikunci dengan PIN 6 digit khusus untuk Kia. Sekali terbuka, sesi tetap aktif selama 24 jam di perangkat yang sama.',
  },
  {
    step: '02',
    title: 'Mulai berjalan di Pelataran',
    summary:
      'Pilih langsung mode 3D atau mode ringan 2D. Berjalan santai melewati jalan batu, gazebo, dan lima zona yang sudah terbuka sejak awal.',
  },
  {
    step: '03',
    title: 'Sapa 19 warga Nailong & kumpulkan catatan',
    summary:
      'Para Nailong berjalan santai, menyapa saat didekati, dan saling berbincang. Setiap pertemuan mengisi Jurnal Perjalanan dan Galeri Kenangan.',
  },
  {
    step: '04',
    title: 'Naik ke Puncak Rahasia',
    summary:
      'Setelah menyapa Nailong Ceria di Pelataran dan Nailong Malu-Malu di Taman Bunga, jalur ke Puncak Rahasia terbuka menuju kejutan ulang tahun.',
  },
];
