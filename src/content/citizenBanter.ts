import type { ZoneId } from './types';

export interface BanterTurn {
  speakerId: string;
  listenerId: string;
  text: string;
}

/**
 * Ambient Nailong-to-Nailong conversations per zone.
 * Citizens take turns exchanging short, warm remarks in 3D space while the player explores.
 * (No em dashes per antislop R-02; matches warm everyday Indonesian voice.)
 */
export const ZONE_BANTER_SCRIPTS: Record<ZoneId, readonly BanterTurn[]> = {
  'z0-pelataran': [
    {
      speakerId: 'hs-hub-koki',
      listenerId: 'hs-hub-melet',
      text: 'Jangan colek krim kuenya dulu dong, nanti berantakan!',
    },
    {
      speakerId: 'hs-hub-melet',
      listenerId: 'hs-hub-koki',
      text: 'Wleee, cuma nyicip sedikit kok, beneran enak!',
    },
    {
      speakerId: 'hs-hub-signpost',
      listenerId: 'hs-hub-lantern',
      text: 'Langit sorenya pas banget ya buat menyambut tamu kita.',
    },
    {
      speakerId: 'hs-hub-lantern',
      listenerId: 'hs-hub-signpost',
      text: 'Iya, sejak tadi aku ikut senang nunggu di dekat gazebo.',
    },
  ],
  'z1-taman-bunga': [
    {
      speakerId: 'hs-z1-pelukis',
      listenerId: 'hs-z1-flower-arch',
      text: 'Warna bunga hari ini susah ditiru pakai cat, terlalu cantik.',
    },
    {
      speakerId: 'hs-z1-flower-arch',
      listenerId: 'hs-z1-pelukis',
      text: 'Pelan-pelan saja melukisnya, bunganya tidak lari ke mana-mana kok.',
    },
    {
      speakerId: 'hs-z1-explorer',
      listenerId: 'hs-z1-memory-bench',
      text: 'Ranselku sudah penuh catatan, kamu ikut jalan ke puncak nanti?',
    },
    {
      speakerId: 'hs-z1-memory-bench',
      listenerId: 'hs-z1-explorer',
      text: 'Umm, aku jaga di sini saja sambil bantu buka jalannya.',
    },
  ],
  'z2-danau-awan': [
    {
      speakerId: 'hs-z2-pemancing',
      listenerId: 'hs-z2-pier-slot',
      text: 'Tadi kailku malah menyangkut awan lembut, bukan ikan.',
    },
    {
      speakerId: 'hs-z2-pier-slot',
      listenerId: 'hs-z2-pemancing',
      text: 'Hahaha, memangnya di Danau Awan ada ikan selain bintang jatuh?',
    },
    {
      speakerId: 'hs-z2-cool',
      listenerId: 'hs-z2-pemancing',
      text: 'Angin di tengah jembatan hari ini adem banget ya.',
    },
    {
      speakerId: 'hs-z2-pemancing',
      listenerId: 'hs-z2-cool',
      text: 'Setuju, rasanya betah duduk di tepi dermaga sampai sore.',
    },
  ],
  'z3-hutan-lentera': [
    {
      speakerId: 'hs-z3-musik',
      listenerId: 'hs-z3-sleepy',
      text: 'Laguku kelewat pelan ya? Matamu mulai merem lagi tuh.',
    },
    {
      speakerId: 'hs-z3-sleepy',
      listenerId: 'hs-z3-musik',
      text: 'Huaaah... bukan bosan kok, cuma nada ukulelenya bikin tenang.',
    },
    {
      speakerId: 'hs-z3-lantern-slot',
      listenerId: 'hs-z3-musik',
      text: 'Kalau main satu lagu lagi, kunang-kunangnya pasti ikut berkumpul.',
    },
    {
      speakerId: 'hs-z3-musik',
      listenerId: 'hs-z3-lantern-slot',
      text: 'Siap, nada yang paling hangat buat menemani jalan di hutan ini.',
    },
  ],
  'z4-kastel-harapan': [
    {
      speakerId: 'hs-z4-ksatria',
      listenerId: 'hs-z4-courtyard-slot',
      text: 'Jubahmu berkibar keren banget hari ini, siap jaga gerbang?',
    },
    {
      speakerId: 'hs-z4-courtyard-slot',
      listenerId: 'hs-z4-ksatria',
      text: 'Siap! Begitu tamu kita lewat, kita antar sampai jalur puncak.',
    },
  ],
  'z5-puncak-rahasia': [
    {
      speakerId: 'hs-z5-pesta',
      listenerId: 'hs-z5-finale-gate',
      text: 'Lilin kuenya sudah menyala, semua teman dari zona lain juga sudah kumpul!',
    },
    {
      speakerId: 'hs-z5-reuni-koki',
      listenerId: 'hs-z5-pesta',
      text: 'Kuenya aman sampai puncak! Jangan sampai ada yang nyolek krimnya sebelum ditiup ya.',
    },
    {
      speakerId: 'hs-z5-reuni-bunga',
      listenerId: 'hs-z5-reuni-musik',
      text: 'Nadanya pas banget sama angin bukit sore ini, rasanya ikut terharu.',
    },
    {
      speakerId: 'hs-z5-reuni-pahlawan',
      listenerId: 'hs-z5-finale-gate',
      text: 'Semua sudah siap. Tinggal menunggu dia menyapa Tuan Rumah untuk membuka kejutan terakhir.',
    },
  ],
};
