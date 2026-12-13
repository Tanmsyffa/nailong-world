export type CitizenBehaviorMode = 'greet' | 'roam' | 'idle';

export interface CitizenBehaviorSpec {
  mode: CitizenBehaviorMode;
  /** Local patrol waypoints [x, z] for 'roam' citizens (always on safe walkable ground) */
  waypoints?: ReadonlyArray<[number, number]>;
  /** Friendly one-line wave when a 'greet' citizen trots toward the player */
  greetLine?: string;
}

/**
 * Living village behaviors for Nailong citizens:
 * - 'greet': notices player within ~7m and cheerfully trots closer to say hi, then walks back.
 * - 'roam': strolls leisurely between local waypoints, pausing to look around and stopping if player approaches.
 * - 'idle': stays anchored at its scenic spot (e.g., narrow bridge or cozy reading dock) while chatting with peers.
 */
export const CITIZEN_BEHAVIORS: Record<string, CitizenBehaviorSpec> = {
  // Z0 Pelataran
  'hs-hub-signpost': {
    mode: 'greet',
    greetLine: 'Hai Kia! Sini, aku sudah menunggumu!',
  },
  'hs-hub-lantern': {
    mode: 'greet',
    greetLine: 'Sore yang pas ya, mampir sini yuk!',
  },
  'hs-hub-melet': {
    mode: 'roam',
    waypoints: [
      [-6.4, -3.5],
      [-5.6, -4.2],
      [-7.4, -2.0],
    ],
  },
  'hs-hub-topi': {
    mode: 'roam',
    waypoints: [
      [4.4, 5.2],
      [2.6, 5.8],
      [5.4, 3.6],
    ],
  },
  'hs-hub-koki': {
    mode: 'idle',
  },

  // Z1 Taman Bunga
  'hs-z1-flower-arch': {
    mode: 'greet',
    greetLine: 'Bunga hari ini lagi mekar bagus banget!',
  },
  'hs-z1-memory-bench': {
    mode: 'idle',
  },
  'hs-z1-explorer': {
    mode: 'roam',
    waypoints: [
      [-4.8, -5.8],
      [-2.4, -6.4],
      [-4.4, -3.6],
    ],
  },
  'hs-z1-pelukis': {
    mode: 'roam',
    waypoints: [
      [-3.6, 3.0],
      [-4.4, 3.6],
      [-2.8, 4.2],
    ],
  },

  // Z2 Danau Awan
  'hs-z2-pier-slot': {
    mode: 'idle',
  },
  'hs-z2-cool': {
    mode: 'idle',
  },
  'hs-z2-pemancing': {
    mode: 'roam',
    waypoints: [
      [-6.0, 2.4],
      [-7.2, 3.2],
      [-5.8, 1.4],
    ],
  },

  // Z3 Hutan Lentera
  'hs-z3-lantern-slot': {
    mode: 'greet',
    greetLine: 'Hati-hati jalan di hutan, sini mendekat ke lentera!',
  },
  'hs-z3-sleepy': {
    mode: 'idle',
  },
  'hs-z3-musik': {
    mode: 'roam',
    waypoints: [
      [-2.8, 1.0],
      [-3.6, 2.2],
      [-2.2, -1.6],
    ],
  },

  // Z4 Kastel Harapan
  'hs-z4-courtyard-slot': {
    mode: 'greet',
    greetLine: 'Selamat datang di Kastel Harapan!',
  },
  'hs-z4-ksatria': {
    mode: 'roam',
    waypoints: [
      [2.4, -2.4],
      [4.2, -1.6],
      [2.8, -3.8],
    ],
  },

  // Z5 Puncak Rahasia (Reunion celebration!)
  'hs-z5-finale-gate': {
    mode: 'idle',
  },
  'hs-z5-pesta': {
    mode: 'roam',
    waypoints: [
      [2.2, 0.8],
      [3.2, 1.8],
      [1.4, 2.2],
    ],
  },
  'hs-z5-reuni-bunga': {
    mode: 'greet',
    greetLine: 'Akhirnya kamu sampai di puncak, Kia! Selamat ulang tahun!',
  },
  'hs-z5-reuni-koki': {
    mode: 'idle',
  },
  'hs-z5-reuni-musik': {
    mode: 'roam',
    waypoints: [
      [-2.6, 3.6],
      [-3.2, 4.6],
      [-1.8, 4.8],
    ],
  },
  'hs-z5-reuni-pahlawan': {
    mode: 'greet',
    greetLine: 'Kami semua berkumpul di sini buat merayakan harimu!',
  },
};
