export interface SkyLanternNote {
  id: string;
  title: string;
  message: string;
  /** Position percentage [x%, y%] on the sky canvas for organic lantern drift */
  skyPos: [number, number];
}

export interface PromiseVoucher {
  id: string;
  code: string;
  title: string;
  detail: string;
}

export interface SecretPostscript {
  triggerLabel: string;
  title: string;
  paragraphs: string[];
  closingHint: string;
}

/**
 * Curated Final Chapter surprises written in the same calm, sincere voice
 * as the birthday letter ("Ruang Kecil untuk Satu Nama").
 * Owner can freely customize any line before final release.
 */
export const SKY_LANTERN_NOTES: readonly SkyLanternNote[] = [
  {
    id: 'lantern-01',
    title: 'Cara bercerita',
    message:
      'Aku suka caramu bercerita tentang hal-hal kecil di harimu. Bahkan cerita yang menurutmu biasa saja, buatku selalu terasa layak didengarkan sampai selesai.',
    skyPos: [16, 30],
  },
  {
    id: 'lantern-02',
    title: 'Diam yang tenang',
    message:
      'Bersamamu, hening tidak pernah terasa canggung. Duduk bersebelahan tanpa harus selalu mencari topik obrolan adalah salah satu rasa paling aman yang kutahu.',
    skyPos: [38, 18],
  },
  {
    id: 'lantern-03',
    title: 'Tetap jadi dirimu',
    message:
      'Kamu tidak pernah perlu berusaha keras terlihat sempurna. Versimu yang sedang lelah, sedang bingung, atau sedang tertawa lepas sama-sama berharga.',
    skyPos: [64, 22],
  },
  {
    id: 'lantern-04',
    title: 'Sore yang terasa sanggup',
    message:
      'Ada banyak hari yang sebenarnya melelahkan, tapi entah kenapa terasa jauh lebih ringan begitu mendengar kabarmu di penghujung sore.',
    skyPos: [82, 34],
  },
  {
    id: 'lantern-05',
    title: 'Hal-hal yang kamu jaga',
    message:
      'Aku selalu menghargai caramu peduli dengan tenang, tanpa banyak suara, tapi selalu terasa tulus oleh orang-orang di sekitarmu.',
    skyPos: [28, 56],
  },
  {
    id: 'lantern-06',
    title: 'Alasan ruang ini ada',
    message:
      'Dunia kecil ini mungkin hanya kumpulan warna dan baris kode, tapi setiap sudutnya kubuat supaya kamu tahu bahwa kamu selalu punya ruang untuk pulang.',
    skyPos: [70, 58],
  },
];

export const PROMISE_VOUCHERS: readonly PromiseVoucher[] = [
  {
    id: 'voucher-meal',
    code: 'JANJI 01',
    title: 'Makan di tempat favoritmu',
    detail: 'Berlaku kapan saja. Kamu cukup sebut tempatnya, aku tidak boleh bilang terserah.',
  },
  {
    id: 'voucher-evening',
    code: 'JANJI 02',
    title: 'Jalan sore atau nonton pilihanmu',
    detail: 'Untuk hari-hari ketika kepalamu penuh dan kamu cuma butuh keluar sebentar tanpa mikir apa-apa.',
  },
  {
    id: 'voucher-listen',
    code: 'JANJI 03',
    title: 'Dengarkan ceritamu sampai tuntas',
    detail: 'Tanpa dipotong, tanpa buru-buru memberi solusi, kecuali kamu sendiri yang memintanya.',
  },
  {
    id: 'voucher-treat',
    code: 'JANJI 04',
    title: 'Jajan manis atau minuman favorit',
    detail: 'Kapan pun harimu terasa berat dan butuh penawar kecil, tinggal tunjukkan kartu ini.',
  },
  {
    id: 'voucher-wish',
    code: 'JANJI 05',
    title: 'Satu permintaan bebas darimu',
    detail: 'Satu hal kecil yang sedang kamu inginkan di umur barumu ini, selama masih sanggup kuwujudkan.',
  },
];

export const SECRET_POSTSCRIPT: SecretPostscript = {
  triggerLabel: 'P.S. ada satu hal lagi...',
  title: 'Satu catatan kecil di baris paling akhir',
  paragraphs: [
    'Kalau kamu sampai di baris ini, berarti kamu benar-benar membaca semuanya pelan-pelan. Terima kasih sudah meluangkan waktu untuk berjalan sampai ujung dunia kecil ini.',
    'Di luar layar ini, semua janjiku dan pelukanku selalu berlaku tanpa perlu kupon. Semoga tahun barumu dipenuhi hari-hari yang lembut, dan semoga aku masih selalu boleh ikut menemani langkahmu dari dekat.',
  ],
  closingHint:
    'Sekarang boleh tutup layar pelan-pelan, tarik napas, dan biarkan hari ini jadi milikmu sepenuhnya, Kia.',
};
