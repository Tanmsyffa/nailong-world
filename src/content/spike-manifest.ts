import type { ExperienceManifest, ZoneId } from './types';

/**
 * Technical Spike Manifest (Fase 0-1 Vertical Slice).
 *
 * INTEGRITY RULE:
 * - Zero fabricated personal photos, memories, dates, or letter text.
 * - All personal copy/media fields remain null/empty neutral slots until supplied by owner.
 * - All 6 approved zones (OD-21, 9 Des 2026) appear on the map;
 *   5 exploration zones are unlocked from start and only Z5 (Puncak Rahasia) is locked
 *   until spike interactions are discovered (OD-25).
 * - Playable 3D vertical slice covers Z0 (Pelataran) and Z1 (Taman Bunga) to test
 *   2-zone streaming, explicit disposal, collision, camera, and DOM parity before
 *   building remaining 3D zones (per docs/23-AGENT-START-HERE.md).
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
      subtitle: 'Titik awal dunia. Semua jalur bercabang dari sini.',
      kind: 'hub',
      icon: 'home',
      has3DScene: true,
      mapCoords: [200, 192],
      backdropGradient: 'linear-gradient(160deg, #F9E6D8 0%, #E8A8B8 48%, #E9E2F2 100%)',
      spawnPoint: [0, 0, 5],
      playableBounds: [-16, 16, -16, 16],
      colliders: [
        { id: 'COL_HUB_FOUNTAIN', label: 'Air mancur tengah', minX: -2.4, maxX: 2.4, minZ: -2.4, maxZ: 2.4 },
        { id: 'COL_HUB_BENCH_W', label: 'Bangku barat', minX: -9.5, maxX: -6.5, minZ: -1.5, maxZ: 1.5 },
        { id: 'COL_HUB_ARCH_N', label: 'Pilar gerbang kiri', minX: -5.5, maxX: -3.2, minZ: -13.5, maxZ: -11.2 },
        { id: 'COL_HUB_ARCH_N2', label: 'Pilar gerbang kanan', minX: 3.2, maxX: 5.5, minZ: -13.5, maxZ: -11.2 },
      ],
      portals: [
        {
          id: 'PORTAL_TO_Z1',
          targetZoneId: 'z1-taman-bunga',
          label: 'Menuju Taman Bunga',
          position: [-12.5, 0, 3],
          radius: 2.6,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-hub-signpost', 'hs-hub-lantern'],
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
      subtitle: 'Hamparan bunga lembut untuk penjelajahan dan temuan pertama.',
      kind: 'zone',
      icon: 'flower',
      has3DScene: true,
      mapCoords: [92, 240],
      backdropGradient: 'linear-gradient(160deg, #FFF3DC 0%, #DDE9DB 52%, #E8A8B8 100%)',
      spawnPoint: [10, 0, 4],
      playableBounds: [-16, 16, -16, 16],
      colliders: [
        { id: 'COL_Z1_GAZEBO', label: 'Gazebo taman', minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2 },
        { id: 'COL_Z1_PLANTER_N', label: 'Batu taman utara', minX: -10.5, maxX: -7.5, minZ: -9.5, maxZ: -6.5 },
        { id: 'COL_Z1_PLANTER_S', label: 'Rumpun bunga selatan', minX: 4.5, maxX: 7.5, minZ: 7.5, maxZ: 10.5 },
      ],
      portals: [
        {
          id: 'PORTAL_TO_Z0',
          targetZoneId: 'z0-pelataran',
          label: 'Kembali ke Pelataran',
          position: [12.5, 0, 3],
          radius: 2.6,
        },
      ],
      sceneAssetIds: [],
      interactionIds: ['hs-z1-flower-arch', 'hs-z1-memory-bench'],
      connectsTo: ['z0-pelataran', 'z2-danau-awan'],
    },
    {
      id: 'z2-danau-awan',
      status: 'draft',
      navigationLabel: 'Danau Awan',
      subtitle: 'Zona jelajah tenang di tepi air. (Scene 3D dijadwalkan di Fase 2)',
      kind: 'zone',
      icon: 'water',
      has3DScene: false,
      mapCoords: [100, 104],
      backdropGradient: 'linear-gradient(160deg, #E9E2F2 0%, #DCEAF4 55%, #FFF8ED 100%)',
      spawnPoint: [0, 0, 4],
      playableBounds: [-14, 14, -14, 14],
      colliders: [],
      portals: [],
      sceneAssetIds: [],
      interactionIds: ['hs-z2-pier-slot'],
      connectsTo: ['z0-pelataran', 'z1-taman-bunga'],
    },
    {
      id: 'z3-hutan-lentera',
      status: 'draft',
      navigationLabel: 'Hutan Lentera',
      subtitle: 'Jalur pepohonan berpendar hangat. (Scene 3D dijadwalkan di Fase 2)',
      kind: 'zone',
      icon: 'tree',
      has3DScene: false,
      mapCoords: [306, 252],
      backdropGradient: 'linear-gradient(160deg, #DDE9DB 0%, #C6D8C8 50%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 4],
      playableBounds: [-14, 14, -14, 14],
      colliders: [],
      portals: [],
      sceneAssetIds: [],
      interactionIds: ['hs-z3-lantern-slot'],
      connectsTo: ['z0-pelataran', 'z4-kastel-harapan'],
    },
    {
      id: 'z4-kastel-harapan',
      status: 'draft',
      navigationLabel: 'Kastel Harapan',
      subtitle: 'Halaman kastel menjelang puncak cerita. (Scene 3D dijadwalkan di Fase 2)',
      kind: 'zone',
      icon: 'castle',
      has3DScene: false,
      mapCoords: [308, 108],
      backdropGradient: 'linear-gradient(160deg, #E9E2F2 0%, #E8A8B8 55%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 4],
      playableBounds: [-14, 14, -14, 14],
      colliders: [],
      portals: [],
      sceneAssetIds: [],
      interactionIds: ['hs-z4-courtyard-slot'],
      connectsTo: ['z0-pelataran', 'z3-hutan-lentera', 'z5-puncak-rahasia'],
    },
    {
      id: 'z5-puncak-rahasia',
      status: 'draft',
      navigationLabel: 'Puncak Rahasia',
      subtitle: 'Tempat perayaan ulang tahun dan surat personal untuk Sayang.',
      kind: 'secret',
      icon: 'sparkle',
      has3DScene: false,
      mapCoords: [204, 42],
      backdropGradient: 'linear-gradient(160deg, #9A4A66 0%, #E8A8B8 52%, #F4E5B2 100%)',
      spawnPoint: [0, 0, 4],
      playableBounds: [-12, 12, -12, 12],
      colliders: [],
      portals: [],
      unlock: {
        requiresInteractionIds: ['hs-hub-signpost', 'hs-z1-memory-bench'],
        lockedHint:
          'Buka temuan awal di Pelataran dan Taman Bunga untuk membuka jalur ke Puncak Rahasia.',
      },
      sceneAssetIds: [],
      interactionIds: ['hs-z5-finale-gate'],
      connectsTo: ['z0-pelataran', 'z4-kastel-harapan'],
    },
  ],
  interactions: [
    {
      id: 'hs-hub-signpost',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Papan penunjuk arah di Pelataran',
      title: 'Penunjuk Arah Pelataran',
      summary:
        'Slot interaksi spike #1. Nantinya berisi pesan sambutan dan catatan perjalanan yang disetujui pemilik project.',
      action: 'unlock-memory',
      targetId: 'mem-slot-01',
      position: [4.5, 0, -3.5],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-hub-lantern',
      zoneId: 'z0-pelataran',
      status: 'draft',
      accessibleLabel: 'Lentera kecil di tepi Pelataran',
      title: 'Lentera Pembuka',
      summary:
        'Slot interaksi spike #2. Menambahkan entri ke jurnal penemuan dan menguji jalur interaksi 3D + DOM.',
      action: 'unlock-journal-entry',
      targetId: 'jr-02',
      position: [-5.2, 0, -5.8],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z1-flower-arch',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      accessibleLabel: 'Gerbang bunga di Taman Bunga',
      title: 'Gerbang Taman Bunga',
      summary:
        'Slot interaksi spike #3 di zona kedua untuk menguji streaming zona, pemuatan ulang, dan pelepasan memori.',
      action: 'unlock-journal-entry',
      targetId: 'jr-03',
      position: [-5.5, 0, 3.2],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z1-memory-bench',
      zoneId: 'z1-taman-bunga',
      status: 'draft',
      accessibleLabel: 'Sudut kenangan di Taman Bunga',
      title: 'Sudut Kenangan Taman',
      summary:
        'Slot interaksi spike #4. Membuka slot kenangan netral ke-2 dan memenuhi syarat akses menuju Puncak Rahasia.',
      action: 'unlock-memory',
      targetId: 'mem-slot-02',
      position: [2.2, 0, -6.4],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z2-pier-slot',
      zoneId: 'z2-danau-awan',
      status: 'draft',
      accessibleLabel: 'Slot interaksi Danau Awan (Fase 2)',
      title: 'Dermaga Danau Awan',
      summary:
        'Slot kenangan untuk zona Danau Awan. Konten asli dan scene 3D akan ditambahkan pada Fase 2 setelah spike lolos.',
      action: 'unlock-memory',
      targetId: 'mem-slot-03',
      position: [0, 0, -3],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z3-lantern-slot',
      zoneId: 'z3-hutan-lentera',
      status: 'draft',
      accessibleLabel: 'Slot interaksi Hutan Lentera (Fase 2)',
      title: 'Pohon Lentera',
      summary:
        'Slot kenangan untuk zona Hutan Lentera. Konten asli dan scene 3D akan ditambahkan pada Fase 2.',
      action: 'unlock-memory',
      targetId: 'mem-slot-04',
      position: [0, 0, -3],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z4-courtyard-slot',
      zoneId: 'z4-kastel-harapan',
      status: 'draft',
      accessibleLabel: 'Slot interaksi Kastel Harapan (Fase 2)',
      title: 'Gerbang Kastel Harapan',
      summary:
        'Slot interaksi menuju Puncak Rahasia. Konten asli dan scene 3D akan ditambahkan pada Fase 2.',
      action: 'unlock-journal-entry',
      targetId: 'jr-05',
      position: [0, 0, -3],
      triggerRadius: 2.8,
    },
    {
      id: 'hs-z5-finale-gate',
      zoneId: 'z5-puncak-rahasia',
      status: 'draft',
      accessibleLabel: 'Buka perayaan ulang tahun di Puncak Rahasia',
      title: 'Momen Ulang Tahun',
      summary:
        'Membuka layar perayaan ulang tahun dan akses menuju surat personal dari pemilik project.',
      action: 'open-finale',
      position: [0, 0, -2],
      triggerRadius: 3,
    },
  ],
  journalEntries: [
    {
      id: 'jr-01',
      zoneId: 'z0-pelataran',
      title: 'Penemuan pertama di Pelataran',
      summary: 'Catatan dibuka dari papan penunjuk arah Pelataran (slot teks pemilik).',
      unlockedByInteractionId: 'hs-hub-signpost',
    },
    {
      id: 'jr-02',
      zoneId: 'z0-pelataran',
      title: 'Cahaya lentera awal',
      summary: 'Catatan dibuka dari lentera di tepi Pelataran (slot teks pemilik).',
      unlockedByInteractionId: 'hs-hub-lantern',
    },
    {
      id: 'jr-03',
      zoneId: 'z1-taman-bunga',
      title: 'Langkah di Taman Bunga',
      summary: 'Catatan dibuka dari gerbang bunga di Taman Bunga (slot teks pemilik).',
      unlockedByInteractionId: 'hs-z1-flower-arch',
    },
    {
      id: 'jr-04',
      zoneId: 'z1-taman-bunga',
      title: 'Kunci menuju Puncak Rahasia',
      summary: 'Catatan dibuka dari sudut kenangan Taman Bunga (slot teks pemilik).',
      unlockedByInteractionId: 'hs-z1-memory-bench',
    },
    {
      id: 'jr-05',
      zoneId: 'z4-kastel-harapan',
      title: 'Jejak di Kastel Harapan',
      summary: 'Catatan zona Kastel Harapan (slot teks pemilik — Fase 2).',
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
    paragraphs: [],
  },
  letter: {
    status: 'draft',
    approvedByOwner: false,
    paragraphs: [],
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
