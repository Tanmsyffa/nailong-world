import type { ExperienceManifest, ZoneId } from './types';

/**
 * Interactive World Manifest (Fase 1-2 — 6 3D Zones + 12 Unique Interactive Nailong Citizens).
 *
 * INTEGRITY RULE:
 * - Zero fabricated personal photos, memories, dates, or letter text.
 * - All personal memory/finale/letter slots stay neutral ("— diisi pemilik —") until supplied by owner.
 * - All 6 approved zones (OD-21) now render in 3D using generated .glb props & Nailong citizens.
 * - 5 exploration zones are unlocked from start; only Z5 (Puncak Rahasia) unlocks via progress (OD-25).
 */
export const SPIKE_MANIFEST: ExperienceManifest = {
  schemaVersion: '1.2',
  buildMode: 'spike',
  productName: "Nailong's Wonder World",
  releaseDateLabel: '17 Mei 2027',
  zones: [
    {
      id: 'z0-pelataran',
      status: 'draft',
      navigationLabel: 'Pelataran',
      subtitle: 'Halaman utama yang hangat, tempat para Nailong berkumpul menyambutmu.',
      kind: 'hub',
      icon: 'home',
      has3DScene: true,
      mapCoords: [200, 192],
      backdropGradient: 'linear-gradient(160deg, #F9E6D8 0%, #E8A8B8 48%, #E9E2F2 100%)',
      spawnPoint: [0, 0, 8.5],
      playableBounds: [-16, 16, -16, 16],
      colliders: [
        { id: 'COL_HUB_GAZEBO', label: 'Gazebo pink timur', minX: 6.2, maxX: 11.4, minZ: -6.4, maxZ: -1.2 },
        { id: 'COL_HUB_TREE_W', label: 'Pohon barat', minX: -11.4, maxX: -8.6, minZ: -8.4, maxZ: -5.6 },
        { id: 'COL_HUB_TREE_E', label: 'Pohon timur laut', minX: 8.6, maxX: 11.4, minZ: -12.4, maxZ: -9.6 },
      ],
      portals: [
        {
          id: 'PORTAL_TO_Z1',
          targetZoneId: 'z1-taman-bunga',
          label: 'Menuju Taman Bunga',
          position: [-12.5, 0, 2.5],
          radius: 2.5,
        },
        {
          id: 'PORTAL_TO_Z2',
          targetZoneId: 'z2-danau-awan',
          label: 'Menuju Danau Awan',
          position: [0, 0, -12.5],
          radius: 2.6,
        },
      ],
      sceneAssetIds: [],
      interactionIds: [
        'hs-hub-signpost',
        'hs-hub-lantern',
        'hs-hub-melet',
        'hs-hub-topi',
      ],
      connectsTo: [
        'z1-taman-bunga',
        'z2-danau-awan',
        'z3-hutan-lentera',
        'z4-kastel-harapan',
        'z5-puncak-rahasia',
      ],
    },
    {
      id: 'z1-taman-bunga',
      status: 'draft',
      navigationLabel: 'Taman Bunga',
      subtitle: 'Hamparan bunga kuning dan merah muda tempat warga Nailong bermain.',
      kind: 'zone',
      icon: 'flower',
      has3DScene: true,
      mapCoords: [92, 240],
      backdropGradient: 'linear-gradient(160deg, #FFF3DC 0%, #DDE9DB 52%, #E8A8B8 100%)',
      spawnPoint: [9.5, 0, 5.5],
      playableBounds: [-16, 16, -16, 16],
      colliders: [
        { id: 'COL_Z1_GAZEBO', label: 'Gazebo taman', minX: -2.8, maxX: 2.8, minZ: -2.8, maxZ: 2.8 },
      ],
      portals: [
        {
          id: 'PORTAL_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [12.8, 0, 2.5],
          radius: 2.5,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-z1-flower-arch', 'hs-z1-memory-bench', 'hs-z1-explorer'],
      connectsTo: ['z0-pelataran', 'z2-danau-awan'],
    },
    {
      id: 'z2-danau-awan',
      status: 'draft',
      navigationLabel: 'Danau Awan',
      subtitle: 'Jembatan batu di atas air tenang dan gumpalan awan rendah.',
      kind: 'zone',
      icon: 'water',
      has3DScene: true,
      mapCoords: [100, 104],
      backdropGradient: 'linear-gradient(160deg, #E9E2F2 0%, #DCEAF4 55%, #FFF8ED 100%)',
      spawnPoint: [8.6, 0, 5.4],
      playableBounds: [-15, 15, -15, 15],
      colliders: [],
      portals: [
        {
          id: 'PORTAL_Z2_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [9.5, 0, 9.2],
          radius: 2.5,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-z2-pier-slot', 'hs-z2-cool'],
      connectsTo: ['z0-pelataran', 'z1-taman-bunga'],
    },
    {
      id: 'z3-hutan-lentera',
      status: 'draft',
      navigationLabel: 'Hutan Lentera',
      subtitle: 'Pepohonan teduh yang diterangi cahaya hangat lentera kayu.',
      kind: 'zone',
      icon: 'tree',
      has3DScene: true,
      mapCoords: [306, 252],
      backdropGradient: 'linear-gradient(160deg, #DDE9DB 0%, #C6D8C8 50%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 9],
      playableBounds: [-15, 15, -15, 15],
      colliders: [
        { id: 'COL_Z3_TREE_C', label: 'Pohon besar tengah', minX: -1.6, maxX: 1.6, minZ: -1.6, maxZ: 1.6 },
      ],
      portals: [
        {
          id: 'PORTAL_Z3_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [-12, 0, 5],
          radius: 2.5,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-z3-lantern-slot', 'hs-z3-sleepy'],
      connectsTo: ['z0-pelataran', 'z4-kastel-harapan'],
    },
    {
      id: 'z4-kastel-harapan',
      status: 'draft',
      navigationLabel: 'Kastel Harapan',
      subtitle: 'Halaman kastel beratap merah muda sebelum naik ke puncak.',
      kind: 'zone',
      icon: 'castle',
      has3DScene: true,
      mapCoords: [308, 108],
      backdropGradient: 'linear-gradient(160deg, #E9E2F2 0%, #E8A8B8 55%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 10],
      playableBounds: [-15, 15, -15, 15],
      colliders: [
        { id: 'COL_Z4_CASTLE', label: 'Kastel Harapan', minX: -6.2, maxX: 6.2, minZ: -14.5, maxZ: -5.2 },
      ],
      portals: [
        {
          id: 'PORTAL_Z4_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [0, 0, 13.2],
          radius: 2.5,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-z4-courtyard-slot'],
      connectsTo: ['z0-pelataran', 'z3-hutan-lentera', 'z5-puncak-rahasia'],
    },
    {
      id: 'z5-puncak-rahasia',
      status: 'draft',
      navigationLabel: 'Puncak Rahasia',
      subtitle: 'Teras kecil di atas bukit untuk merayakan ulang tahunmu dan membaca surat.',
      kind: 'secret',
      icon: 'sparkle',
      has3DScene: true,
      mapCoords: [204, 42],
      backdropGradient: 'linear-gradient(160deg, #9A4A66 0%, #E8A8B8 52%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 8],
      playableBounds: [-13, 13, -13, 13],
      colliders: [],
      portals: [
        {
          id: 'PORTAL_Z5_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [0, 0, 11.2],
          radius: 2.4,
        },
      ],
      unlock: {
        requiresInteractionIds: ['hs-hub-signpost', 'hs-z1-memory-bench'],
        lockedHint:
          'Sapa Nailong Ceria di Pelataran dan Nailong Malu-Malu di Taman Bunga untuk membuka Puncak Rahasia.',
      },
      sceneAssetIds: [],
      interactionIds: ['hs-z5-finale-gate'],
      connectsTo: ['z0-pelataran', 'z4-kastel-harapan'],
    },
  ],
  interactions: [
    // --- Z0 PELATARAN (4 distinct Nailong citizens!) ---
    {
      id: 'hs-hub-signpost',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Ceria di Pelataran',
      title: 'Nailong Ceria',
      citizenRole: 'Penyambut Pelataran',
      citizenModelPath: '/assets/3d/citizens/nailong-ceria.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-ceria.jpg',
      summary:
        '"Hai, selamat datang di sini!" Nailong Ceria melompat kecil menyambutmu, lalu menyerahkan kenangan pertama untuk disimpan di galeri.',
      action: 'unlock-memory',
      targetId: 'mem-slot-01',
      position: [-3.2, 0, 1.8],
      triggerRadius: 3.1,
    },
    {
      id: 'hs-hub-lantern',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Kostum Ayam di dekat Gazebo',
      title: 'Nailong Kostum Ayam',
      citizenRole: 'Warga Pelataran',
      citizenModelPath: '/assets/3d/citizens/nailong-ayam.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-ayam.jpg',
      summary:
        '"Kukuruyuk, eh, maksudku halo!" Warga yang memakai hoodie anak ayam ini paling betah duduk santai di dekat gazebo sambil menikmati langit sore.',
      action: 'unlock-journal-entry',
      targetId: 'jr-02',
      position: [4.6, 0, -1.6],
      triggerRadius: 3.1,
    },
    {
      id: 'hs-hub-melet',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Jahil Melet di tepi jalan batu',
      title: 'Nailong Jahil Melet',
      citizenRole: 'Warga Pelataran',
      citizenModelPath: '/assets/3d/citizens/nailong-melet.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-melet.jpg',
      summary:
        '"Wleee! Kalau sudah puas jalan di Pelataran, mampir ke Taman Bunga atau buka Peta Dunia. Masih banyak teman kami yang lain di sana."',
      action: 'open-dialog',
      position: [-6.4, 0, -3.5],
      triggerRadius: 3.0,
    },
    {
      id: 'hs-hub-topi',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Topi Santai di dekat lentera',
      title: 'Nailong Topi Santai',
      citizenRole: 'Warga Pelataran',
      citizenModelPath: '/assets/3d/citizens/nailong-topi-keren.glb',
      summary:
        '"Minum dulu biar santai. Lima zona utama sudah terbuka sejak awal, jadi kamu bebas jalan-jalan ke mana saja duluan."',
      action: 'open-dialog',
      position: [4.4, 0, 5.2],
      triggerRadius: 3.0,
    },

    // --- Z1 TAMAN BUNGA (3 distinct Nailong citizens!) ---
    {
      id: 'hs-z1-flower-arch',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Mahkota Bunga di Taman Bunga',
      title: 'Nailong Mahkota Bunga',
      citizenRole: 'Penjaga Taman Bunga',
      citizenModelPath: '/assets/3d/citizens/nailong-bunga.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-bunga.jpg',
      summary:
        '"Bunga-bunganya baru mekar semua hari ini. Aku merangkai satu mahkota kecil untukmu sebelum kamu lanjut keliling taman."',
      action: 'unlock-journal-entry',
      targetId: 'jr-03',
      position: [-5.5, 0, 2.2],
      triggerRadius: 3.1,
    },
    {
      id: 'hs-z1-memory-bench',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Malu-Malu di sudut Taman Bunga',
      title: 'Nailong Malu-Malu',
      citizenRole: 'Penjaga Kenangan',
      citizenModelPath: '/assets/3d/citizens/nailong-malu.glb',
      summary:
        '"Umm, aku menyimpan sesuatu yang manis buat kamu." Ia mengulurkan kenangan kedua sekaligus membuka jalan menuju Puncak Rahasia.',
      action: 'unlock-memory',
      targetId: 'mem-slot-02',
      position: [2.4, 0, -6.2],
      triggerRadius: 3.1,
    },
    {
      id: 'hs-z1-explorer',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Petualang bertopi safari',
      title: 'Nailong Petualang',
      citizenRole: 'Pemandu Dunia',
      citizenModelPath: '/assets/3d/citizens/nailong-explorer.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-explorer.jpg',
      summary:
        '"Topi sudah rapi, ransel sudah terisi. Jangan lupa mampir ke Danau Awan, Hutan Lentera, dan Kastel Harapan lewat Peta Dunia ya."',
      action: 'open-dialog',
      position: [-4.8, 0, -5.8],
      triggerRadius: 3.0,
    },

    // --- Z2 DANAU AWAN (2 distinct Nailong citizens!) ---
    {
      id: 'hs-z2-pier-slot',
      zoneId: 'z2-danau-awan',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Duyung Pembaca di tepi Danau Awan',
      title: 'Nailong Duyung Pembaca',
      citizenRole: 'Warga Danau Awan',
      citizenModelPath: '/assets/3d/citizens/nailong-duyung.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-duyung.jpg',
      summary:
        '"Sst, di buku biru yang kubaca di tepi danau ini ada satu halaman kecil yang kutitipkan untukmu."',
      action: 'unlock-memory',
      targetId: 'mem-slot-03',
      position: [-7.6, 0, 0.2],
      triggerRadius: 3.2,
    },
    {
      id: 'hs-z2-cool',
      zoneId: 'z2-danau-awan',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Kacamata Keren di jembatan batu',
      title: 'Nailong Kacamata Keren',
      citizenRole: 'Warga Danau Awan',
      citizenModelPath: '/assets/3d/citizens/nailong-kacamata.glb',
      summary:
        '"Pemandangan senja di atas jembatan ini tenang banget, kan? Nikmati saja pelan-pelan, tidak perlu buru-buru."',
      action: 'open-dialog',
      position: [1.6, 0, 1.5],
      triggerRadius: 3.1,
    },

    // --- Z3 HUTAN LENTERA (2 distinct Nailong citizens!) ---
    {
      id: 'hs-z3-lantern-slot',
      zoneId: 'z3-hutan-lentera',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Penjaga Lentera di Hutan Lentera',
      title: 'Nailong Penjaga Lentera',
      citizenRole: 'Penjaga Hutan Lentera',
      citizenModelPath: '/assets/3d/citizens/nailong-lentera.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-lentera.jpg',
      summary:
        '"Ikuti cahaya hangat lentera ini." Ia mengangkat lentera kecilnya dan membuka satu lagi kenangan untukmu.',
      action: 'unlock-memory',
      targetId: 'mem-slot-04',
      position: [4.2, 0, -2.5],
      triggerRadius: 3.1,
    },
    {
      id: 'hs-z3-sleepy',
      zoneId: 'z3-hutan-lentera',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Ngantuk bertopi tidur',
      title: 'Nailong Ngantuk',
      citizenRole: 'Warga Hutan Lentera',
      citizenModelPath: '/assets/3d/citizens/nailong-ngantuk.glb',
      summary:
        '"Huaaah... angin sore di Hutan Lentera bikin ngantuk, tapi aku tetap melek kok demi nunggu kamu lewat sini."',
      action: 'open-dialog',
      position: [-4.8, 0, 1.2],
      triggerRadius: 3.1,
    },

    // --- Z4 KASTEL HARAPAN ---
    {
      id: 'hs-z4-courtyard-slot',
      zoneId: 'z4-kastel-harapan',
      status: 'draft',
      accessibleLabel: 'Sapa Nailong Pahlawan berjubah merah di Kastel Harapan',
      title: 'Nailong Pahlawan',
      citizenRole: 'Penjaga Kastel Harapan',
      citizenModelPath: '/assets/3d/citizens/nailong-pahlawan.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-pahlawan.jpg',
      summary:
        '"Akhirnya kamu sampai di Kastel Harapan. Setelah menyapa Nailong Ceria dan Nailong Malu-Malu, gerbang ke Puncak Rahasia langsung terbuka di Peta Dunia."',
      action: 'unlock-journal-entry',
      targetId: 'jr-05',
      position: [0, 0, -2.4],
      triggerRadius: 3.3,
    },

    // --- Z5 PUNCAK RAHASIA (Finale) ---
    {
      id: 'hs-z5-finale-gate',
      zoneId: 'z5-puncak-rahasia',
      status: 'draft',
      accessibleLabel: 'Buka perayaan ulang tahun bersama Nailong di Puncak Rahasia',
      title: 'Perayaan di Puncak Rahasia',
      citizenRole: 'Tuan Rumah Perayaan',
      citizenModelPath: '/assets/3d/citizens/nailong-ceria.glb',
      citizenPortraitPath: '/assets/2d/citizens/nailong-ceria.jpg',
      summary:
        'Semua warga sudah berkumpul di puncak. Yuk buka ucapan ulang tahun dan surat kecil yang disiapkan khusus untukmu.',
      action: 'open-finale',
      position: [0, 0, -1.5],
      triggerRadius: 3.4,
    },
  ],
  journalEntries: [
    {
      id: 'jr-01',
      zoneId: 'z0-pelataran',
      title: 'Sambutan Nailong Ceria',
      summary: 'Hari dimulai di Pelataran. Nailong Ceria langsung menyambutmu di dekat jalan batu.',
      unlockedByInteractionId: 'hs-hub-signpost',
    },
    {
      id: 'jr-02',
      zoneId: 'z0-pelataran',
      title: 'Kenalan dengan Nailong Kostum Ayam',
      summary: 'Bertemu warga berkostum anak ayam yang suka duduk santai di dekat gazebo.',
      unlockedByInteractionId: 'hs-hub-lantern',
    },
    {
      id: 'jr-03',
      zoneId: 'z1-taman-bunga',
      title: 'Mahkota Bunga di Taman',
      summary: 'Nailong Mahkota Bunga menyambutmu di tengah padang bunga kuning dan merah muda.',
      unlockedByInteractionId: 'hs-z1-flower-arch',
    },
    {
      id: 'jr-04',
      zoneId: 'z1-taman-bunga',
      title: 'Jalan ke Puncak Rahasia Terbuka',
      summary: 'Nailong Malu-Malu membagikan kenangannya, dan jalur ke Puncak Rahasia sekarang bisa kamu pilih di Peta Dunia.',
      unlockedByInteractionId: 'hs-z1-memory-bench',
    },
    {
      id: 'jr-05',
      zoneId: 'z4-kastel-harapan',
      title: 'Penjaga Kastel Harapan',
      summary: 'Nailong Pahlawan berjubah merah berjaga di halaman Kastel Harapan.',
      unlockedByInteractionId: 'hs-z4-courtyard-slot',
    },
  ],
  memories: [
    {
      id: 'mem-slot-01',
      zoneId: 'z0-pelataran',
      status: 'draft',
      slotLabel: 'Slot Kenangan 1 (Pelataran)',
      title: null,
      date: null,
      body: null,
      imageUrl: null,
      altText: 'Slot foto kenangan 1 yang akan diisi oleh pemilik project',
      sortOrder: 1,
      unlockedByInteractionId: 'hs-hub-signpost',
    },
    {
      id: 'mem-slot-02',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      slotLabel: 'Slot Kenangan 2 (Taman Bunga)',
      title: null,
      date: null,
      body: null,
      imageUrl: null,
      altText: 'Slot foto kenangan 2 yang akan diisi oleh pemilik project',
      sortOrder: 2,
      unlockedByInteractionId: 'hs-z1-memory-bench',
    },
    {
      id: 'mem-slot-03',
      zoneId: 'z2-danau-awan',
      status: 'draft',
      slotLabel: 'Slot Kenangan 3 (Danau Awan)',
      title: null,
      date: null,
      body: null,
      imageUrl: null,
      altText: 'Slot foto kenangan 3 yang akan diisi oleh pemilik project',
      sortOrder: 3,
      unlockedByInteractionId: 'hs-z2-pier-slot',
    },
    {
      id: 'mem-slot-04',
      zoneId: 'z3-hutan-lentera',
      status: 'draft',
      slotLabel: 'Slot Kenangan 4 (Hutan Lentera)',
      title: null,
      date: null,
      body: null,
      imageUrl: null,
      altText: 'Slot foto kenangan 4 yang akan diisi oleh pemilik project',
      sortOrder: 4,
      unlockedByInteractionId: 'hs-z3-lantern-slot',
    },
  ],
  finale: {
    status: 'draft',
    approvedByOwner: false,
    paragraphs: [
      'Selamat ulang tahun ya, Sayang. Terima kasih sudah berjalan santai keliling dunia kecil ini bersama para Nailong.',
      'Semoga di umur yang baru ini kamu selalu sehat, banyak hal baik yang datang, dan hari-harimu selalu dipenuhi tawa yang ringan.',
    ],
  },
  letter: {
    status: 'draft',
    approvedByOwner: false,
    paragraphs: [
      'Selamat ulang tahun, Sayang.',
      'Hadiah kecil ini sengaja dibuat supaya kamu bisa punya ruang sendiri untuk jalan-jalan santai, menyapa para Nailong lucu yang kamu suka, dan berhenti sejenak di hari spesialmu.',
      'Tidak perlu hal yang terlalu muluk. Aku cuma berharap kamu selalu sehat, langkahmu dimudahkan dalam apa pun yang sedang kamu kerjakan, dan hati kamu selalu tenang.',
      'Terima kasih sudah selalu ada dan jadi bagian penting dari hari-hariku. Semoga tahun ini membawa lebih banyak kabar baik dan alasan untuk tersenyum buat kita berdua.',
      '(Draf surat awal. Silakan kamu edit atau ganti kalimatnya dengan cerita pribadimu sebelum dirilis.)',
    ],
  },
};

export function getZoneById(zoneId: ZoneId) {
  return SPIKE_MANIFEST.zones.find((z) => z.id === zoneId) ?? SPIKE_MANIFEST.zones[0];
}

export function getZoneInteractions(zoneId: ZoneId) {
  return SPIKE_MANIFEST.interactions.filter((i) => i.zoneId === zoneId);
}

export function isZoneUnlocked(zoneId: ZoneId, completedInteractionIds: readonly string[]): boolean {
  const zone = getZoneById(zoneId);
  if (!zone.unlock?.requiresInteractionIds?.length) return true;
  return zone.unlock.requiresInteractionIds.every((req) => completedInteractionIds.includes(req));
}
