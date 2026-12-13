import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import {
  PROMISE_VOUCHERS,
  SECRET_POSTSCRIPT,
  SKY_LANTERN_NOTES,
} from '../../content/finaleSurprises';
import { getZoneById, SPIKE_MANIFEST } from '../../content/spike-manifest';
import { useGsapEntrance } from '../../motion/gsapReveal';
import { audioService } from '../../services/audio/audioService';
import type { TextScale } from '../../services/persistence/storage';
import { downloadKeepsakeCardPng } from './keepsakeCard';

type FinaleAct = 'candles' | 'lanterns' | 'polaroids' | 'envelope';

const ACT_STEPS: ReadonlyArray<{ id: FinaleAct; label: string }> = [
  { id: 'candles', label: '1. Lilin' },
  { id: 'lanterns', label: '2. Lentera' },
  { id: 'polaroids', label: '3. Kenangan' },
  { id: 'envelope', label: '4. Amplop' },
];

interface FinaleScreenProps {
  reducedMotion: boolean;
  onOpenLetter: () => void;
  onBackToWorld: () => void;
}

export function FinaleScreen({
  reducedMotion,
  onOpenLetter,
  onBackToWorld,
}: FinaleScreenProps) {
  const [act, setAct] = useState<FinaleAct>('candles');
  const [petalsMuted, setPetalsMuted] = useState(reducedMotion);

  // Act 1: Interactive Birthday Candles (hold-to-blow + optional mic blow)
  const [candlesOut, setCandlesOut] = useState(false);
  const [blowProgress, setBlowProgress] = useState(0);
  const [isHoldingBlow, setIsHoldingBlow] = useState(false);
  const [micState, setMicState] = useState<'idle' | 'listening' | 'unavailable'>('idle');
  const micCleanupRef = useRef<(() => void) | null>(null);

  // Act 2: Sky Lanterns ("Hal-hal kecil tentang kamu")
  const [litLanternIds, setLitLanternIds] = useState<string[]>([]);
  const [activeLanternId, setActiveLanternId] = useState<string | null>(null);

  // Act 3: Flip-able Polaroid Stack
  const [polaroidIdx, setPolaroidIdx] = useState(0);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  // Act 4: Wax-Sealed Envelope
  const [sealOpened, setSealOpened] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion || petalsMuted);

  const stopMic = () => {
    if (micCleanupRef.current) {
      micCleanupRef.current();
      micCleanupRef.current = null;
    }
    setMicState((prev) => (prev === 'listening' ? 'idle' : prev));
  };

  const extinguishCandles = () => {
    setCandlesOut((alreadyOut) => {
      if (alreadyOut) return true;
      audioService.playBirthdayChord();
      return true;
    });
    setBlowProgress(100);
    setIsHoldingBlow(false);
    stopMic();
  };

  // Hold-to-blow smooth progress loop
  useEffect(() => {
    if (!isHoldingBlow || candlesOut) return;
    const startedAt = performance.now();
    const startPct = blowProgress;
    const durationMs = 1900;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const next = Math.min(100, startPct + (elapsed / durationMs) * 100);
      setBlowProgress(next);
      if (next >= 100) {
        extinguishCandles();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isHoldingBlow, candlesOut]);

  // Gently decay blow progress if released early
  useEffect(() => {
    if (isHoldingBlow || candlesOut || blowProgress <= 0) return;
    const id = window.setInterval(() => {
      setBlowProgress((p) => (p <= 6 ? 0 : p - 8));
    }, 60);
    return () => window.clearInterval(id);
  }, [isHoldingBlow, candlesOut, blowProgress]);

  // Always clean up mic stream when changing act or unmounting
  useEffect(() => {
    if (act !== 'candles') {
      stopMic();
    }
    return () => {
      if (micCleanupRef.current) {
        micCleanupRef.current();
        micCleanupRef.current = null;
      }
    };
  }, [act]);

  const handleStartMicBlow = async () => {
    if (candlesOut) return;
    if (micState === 'listening') {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicState('unavailable');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        setMicState('unavailable');
        return;
      }

      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);

      let active = true;
      let rafId = 0;
      let sustainedMs = 0;
      let lastTs = performance.now();

      const cleanup = () => {
        active = false;
        window.cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void audioCtx.close().catch(() => {});
      };
      micCleanupRef.current = cleanup;
      setMicState('listening');

      const monitor = (now: number) => {
        if (!active) return;
        const dt = Math.min(100, now - lastTs);
        lastTs = now;
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const norm = (data[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / data.length);
        if (rms > 0.085) {
          sustainedMs += dt * 1.45;
          setBlowProgress(Math.min(100, (sustainedMs / 1100) * 100));
          if (sustainedMs >= 1100) {
            extinguishCandles();
            return;
          }
        } else if (sustainedMs > 0) {
          sustainedMs = Math.max(0, sustainedMs - dt * 0.45);
          setBlowProgress(Math.min(100, (sustainedMs / 1100) * 100));
        }
        rafId = window.requestAnimationFrame(monitor);
      };

      rafId = window.requestAnimationFrame(monitor);
    } catch {
      setMicState('unavailable');
    }
  };

  const handleReleaseLantern = (lanternId: string, idx: number) => {
    setActiveLanternId(lanternId);
    if (!litLanternIds.includes(lanternId)) {
      setLitLanternIds((prev) => [...prev, lanternId]);
      audioService.playLanternChime(idx);
    } else {
      audioService.playChime('toggle');
    }
  };

  const memories = SPIKE_MANIFEST.memories;
  const activeMemory = memories[polaroidIdx] ?? memories[0];
  const activeMemoryZone = activeMemory ? getZoneById(activeMemory.zoneId) : null;
  const isCurrentFlipped = activeMemory ? flippedIds.includes(activeMemory.id) : false;

  const toggleFlipMemory = (id: string) => {
    audioService.playChime('toggle');
    setFlippedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const activeLantern =
    SKY_LANTERN_NOTES.find((l) => l.id === activeLanternId) ?? null;
  const allLanternsReleased = litLanternIds.length >= SKY_LANTERN_NOTES.length;
  const paragraphs = SPIKE_MANIFEST.finale.paragraphs;

  return (
    <main ref={ref} className={`finale-screen ${candlesOut ? 'is-starlit' : ''}`}>
      <img
        src="/assets/2d/skybox/z5-puncak-rahasia.jpg"
        alt=""
        width={1376}
        height={768}
        className="finale-bg-art"
        aria-hidden="true"
      />
      <div className="finale-scrim" aria-hidden="true" />

      {/* Gentle twinkling stars that awaken once candles are blown out */}
      {candlesOut && (
        <div className="finale-starfield" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className="finale-star"
              style={{
                left: `${5 + ((i * 19) % 90)}%`,
                top: `${4 + ((i * 13) % 52)}%`,
                animationDelay: `${(i * 0.4) % 3.2}s`,
              }}
            />
          ))}
        </div>
      )}

      {!reducedMotion && !petalsMuted && (
        <div className="finale-petals" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="finale-petal"
              style={{
                left: `${6 + ((i * 7) % 88)}%`,
                animationDelay: `${(i * 0.55) % 4.5}s`,
                animationDuration: `${6.5 + (i % 4) * 1.4}s`,
              }}
            />
          ))}
        </div>
      )}

      <section className="finale-paper-sheet finale-stage-sheet" data-motion="enter">
        {/* Top bar: date + step navigation + subtle back */}
        <div className="finale-sheet-top">
          <p className="eyebrow-note">{SPIKE_MANIFEST.releaseDateLabel}</p>
          <div className="finale-top-controls">
            {!reducedMotion && !petalsMuted && (
              <button
                type="button"
                className="quiet-inline-btn"
                onClick={() => setPetalsMuted(true)}
              >
                Hentikan kelopak
              </button>
            )}
            <button
              type="button"
              className="quiet-inline-btn"
              onClick={onBackToWorld}
            >
              Kembali menjelajah
            </button>
          </div>
        </div>

        <nav className="finale-stepper" aria-label="Tahapan babak akhir">
          {ACT_STEPS.map((step) => {
            const active = act === step.id;
            return (
              <button
                key={step.id}
                type="button"
                className={`finale-step-pill ${active ? 'is-active' : ''}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => setAct(step.id)}
              >
                {step.label}
              </button>
            );
          })}
        </nav>

        {/* ACT 1: TIUP LILIN INTERAKTIF */}
        {act === 'candles' && (
          <div className="finale-act-panel">
            <h1 className="display-title">
              {candlesOut ? 'Selamat ulang tahun, Kia.' : 'Buat satu harapan dulu.'}
            </h1>
            <div className="editorial-rule" aria-hidden="true" />
            <p className="finale-body">
              {candlesOut
                ? 'Semoga semua yang baru saja kamu doakan dalam diam, satu per satu menemukan jalannya pulang kepadamu.'
                : 'Pejamkan mata sebentar, simpan satu doa di dalam hati, lalu tiup tiga lilin kecil di bawah ini.'}
            </p>

            {/* Handcrafted Editorial Birthday Cake SVG */}
            <div className={`cake-stage ${candlesOut ? 'is-extinguished' : ''}`}>
              <svg
                className="cake-illustration"
                viewBox="0 0 260 200"
                role="img"
                aria-label={
                  candlesOut
                    ? 'Kue ulang tahun dengan lilin yang baru saja ditiup'
                    : 'Kue ulang tahun dengan tiga lilin menyala'
                }
              >
                {/* Ceramic plate */}
                <ellipse cx="130" cy="176" rx="98" ry="15" fill="#EDE3D8" />
                <ellipse cx="130" cy="173" rx="84" ry="10" fill="#FFFDF9" stroke="#DFD3C6" strokeWidth="1.5" />

                {/* Cake base layer */}
                <rect x="64" y="106" width="132" height="62" rx="14" fill="#F4DFC8" stroke="#E0C3A4" strokeWidth="1.5" />
                {/* Berry jam middle stripe */}
                <rect x="65" y="135" width="130" height="10" fill="#D98CA3" opacity="0.72" />
                {/* Cream frosting top drip */}
                <path
                  d="M64 114 C64 102, 196 102, 196 114 L196 122 C188 128, 178 128, 172 121 C166 128, 154 128, 148 120 C140 129, 124 129, 116 120 C108 128, 96 128, 90 121 C82 128, 72 128, 64 121 Z"
                  fill="#FFF9F2"
                  stroke="#EADBD0"
                  strokeWidth="1.4"
                />
                {/* Little strawberry dots on top */}
                <circle cx="88" cy="108" r="5" fill="#B75775" />
                <circle cx="172" cy="108" r="5" fill="#B75775" />
                <circle cx="130" cy="112" r="4.5" fill="#D47490" />

                {/* Three candles */}
                {[98, 130, 162].map((cx, i) => (
                  <g key={cx}>
                    <rect
                      x={cx - 4.5}
                      y={i === 1 ? 62 : 68}
                      width="9"
                      height={i === 1 ? 42 : 36}
                      rx="3"
                      fill={i === 1 ? '#9A4A66' : '#E8A8B8'}
                    />
                    {/* Wick */}
                    <line
                      x1={cx}
                      y1={i === 1 ? 62 : 68}
                      x2={cx}
                      y2={i === 1 ? 56 : 62}
                      stroke="#4D3D4F"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    {!candlesOut ? (
                      <g
                        className="candle-flame-group"
                        style={{
                          transformOrigin: `${cx}px ${i === 1 ? 54 : 60}px`,
                          opacity: Math.max(0.25, 1 - blowProgress / 120),
                          transform: `scale(${Math.max(0.45, 1 - blowProgress / 180)})`,
                        }}
                      >
                        <ellipse
                          cx={cx}
                          cy={i === 1 ? 45 : 51}
                          rx="11"
                          ry="13"
                          fill="#FFD77A"
                          opacity="0.34"
                        />
                        <path
                          d={`M${cx} ${i === 1 ? 35 : 41} C${cx + 7} ${i === 1 ? 45 : 51}, ${cx + 5} ${i === 1 ? 55 : 61}, ${cx} ${i === 1 ? 55 : 61} C${cx - 5} ${i === 1 ? 55 : 61}, ${cx - 7} ${i === 1 ? 45 : 51}, ${cx} ${i === 1 ? 35 : 41} Z`}
                          fill="#F6A63B"
                        />
                        <path
                          d={`M${cx} ${i === 1 ? 42 : 48} C${cx + 3.5} ${i === 1 ? 48 : 54}, ${cx + 2.5} ${i === 1 ? 54 : 60}, ${cx} ${i === 1 ? 54 : 60} C${cx - 2.5} ${i === 1 ? 54 : 60}, ${cx - 3.5} ${i === 1 ? 48 : 54}, ${cx} ${i === 1 ? 42 : 48} Z`}
                          fill="#FFF2B2"
                        />
                      </g>
                    ) : (
                      <path
                        className="candle-smoke"
                        d={`M${cx} ${i === 1 ? 54 : 60} Q${cx - 6} ${i === 1 ? 40 : 46} ${cx + 4} ${i === 1 ? 26 : 32}`}
                        fill="none"
                        stroke="#A89AA8"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                ))}
              </svg>

              {!candlesOut && blowProgress > 0 && (
                <div className="blow-meter" aria-hidden="true">
                  <div className="blow-meter-fill" style={{ width: `${blowProgress}%` }} />
                </div>
              )}
            </div>

            {!candlesOut ? (
              <div className="candle-controls">
                <button
                  type="button"
                  className={`btn btn-primary blow-hold-btn ${isHoldingBlow ? 'is-blowing' : ''}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (reducedMotion) {
                      extinguishCandles();
                    } else {
                      setIsHoldingBlow(true);
                    }
                  }}
                  onPointerUp={() => setIsHoldingBlow(false)}
                  onPointerLeave={() => setIsHoldingBlow(false)}
                  onPointerCancel={() => setIsHoldingBlow(false)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      if (reducedMotion) {
                        extinguishCandles();
                      } else {
                        setIsHoldingBlow(true);
                      }
                    }
                  }}
                  onKeyUp={() => setIsHoldingBlow(false)}
                >
                  {reducedMotion
                    ? 'Tiup lilin sekarang'
                    : isHoldingBlow
                      ? 'Terus tiup pelan-pelan...'
                      : 'Tahan untuk meniup lilin'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleStartMicBlow()}
                >
                  <Icon name="mic" size={16} />
                  <span>
                    {micState === 'listening'
                      ? 'Mikrofon aktif, tiup ke arah layar...'
                      : 'Atau tiup lewat mikrofon'}
                  </span>
                </button>

                {micState === 'unavailable' && (
                  <p className="quiet-helper-text">
                    Mikrofon tidak diizinkan atau tidak tersedia. Cukup tekan dan tahan tombol utama di atas.
                  </p>
                )}
              </div>
            ) : (
              <div className="action-row finale-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setAct('lanterns')}
                >
                  Lepaskan lentera ke langit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setCandlesOut(false);
                    setBlowProgress(0);
                  }}
                >
                  Nyalakan lagi lilinnya
                </button>
              </div>
            )}
          </div>
        )}

        {/* ACT 2: LANGIT LENTERA (HAL-HAL KECIL TENTANG KAMU) */}
        {act === 'lanterns' && (
          <div className="finale-act-panel">
            <h1 className="display-title">Hal-hal kecil tentang kamu.</h1>
            <div className="editorial-rule" aria-hidden="true" />
            <p className="finale-body">
              Ketuk setiap lentera di langit malam ini untuk melepaskannya dan membaca catatan kecil yang sering diam-diam kusimpan tentangmu.
            </p>

            <div className="lantern-sky-canvas" role="group" aria-label="Langit lentera">
              {SKY_LANTERN_NOTES.map((item, idx) => {
                const isLit = litLanternIds.includes(item.id);
                const isSelected = activeLanternId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sky-lantern-btn ${isLit ? 'is-lit' : ''} ${isSelected ? 'is-selected' : ''}`}
                    style={{
                      left: `${item.skyPos[0]}%`,
                      top: `${item.skyPos[1]}%`,
                    }}
                    onClick={() => handleReleaseLantern(item.id, idx)}
                    aria-pressed={isLit}
                    aria-label={`Lentera ${idx + 1}: ${item.title}`}
                  >
                    <span className="lantern-body" aria-hidden="true">
                      <span className="lantern-glow" />
                      <span className="lantern-num">{idx + 1}</span>
                    </span>
                    <span className="lantern-caption">{item.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="lantern-reading-card" aria-live="polite">
              {activeLantern ? (
                <>
                  <p className="eyebrow-note">{activeLantern.title}</p>
                  <p className="lantern-reading-text">"{activeLantern.message}"</p>
                </>
              ) : (
                <p className="lantern-reading-placeholder">
                  Ketuk salah satu lentera di atas untuk membaca pesan di dalamnya.
                </p>
              )}
              <span className="lantern-counter">
                {litLanternIds.length} dari {SKY_LANTERN_NOTES.length} lentera dilepas
              </span>
            </div>

            <div className="action-row finale-actions">
              <button
                type="button"
                className={allLanternsReleased ? 'btn btn-primary' : 'btn btn-secondary'}
                onClick={() => setAct('polaroids')}
              >
                {allLanternsReleased ? 'Lihat tumpukan foto kenangan' : 'Lanjut ke foto kenangan'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAct('candles')}
              >
                Kembali ke lilin
              </button>
            </div>
          </div>
        )}

        {/* ACT 3: TUMPUKAN POLAROID YANG BISA DIBALIK */}
        {act === 'polaroids' && activeMemory && (
          <div className="finale-act-panel">
            <h1 className="display-title">Tumpukan kenangan kecil.</h1>
            <div className="editorial-rule" aria-hidden="true" />
            <p className="finale-body">
              Ketuk kartu foto di bawah untuk membaliknya dan membaca catatan kecil di sisi belakangnya.
            </p>

            <div className="polaroid-stage">
              <button
                type="button"
                className={`polaroid-card ${isCurrentFlipped ? 'is-flipped' : ''}`}
                onClick={() => toggleFlipMemory(activeMemory.id)}
                aria-pressed={isCurrentFlipped}
                aria-label={`${activeMemory.title ?? activeMemory.slotLabel}. Ketuk untuk ${isCurrentFlipped ? 'lihat bagian depan' : 'balik dan baca catatan belakang'}.`}
              >
                <div className="polaroid-inner">
                  {/* Front side */}
                  <div className="polaroid-face polaroid-front">
                    <div className="polaroid-photo-frame">
                      {activeMemory.imageUrl ? (
                        <img
                          src={activeMemory.imageUrl}
                          alt={activeMemory.altText}
                          className="polaroid-photo-img"
                        />
                      ) : (
                        <div className="polaroid-empty-frame">
                          <Icon name="image" size={26} />
                          <strong>{activeMemory.slotLabel}</strong>
                          <small>Ruang foto asli dari {activeMemoryZone?.navigationLabel ?? 'dunia ini'}</small>
                        </div>
                      )}
                    </div>
                    <div className="polaroid-front-footer">
                      <span className="polaroid-caption">
                        {activeMemory.title ?? activeMemory.slotLabel}
                      </span>
                      <span className="polaroid-flip-hint">Ketuk untuk membalik</span>
                    </div>
                  </div>

                  {/* Back side */}
                  <div className="polaroid-face polaroid-back">
                    <p className="eyebrow-note">
                      {activeMemory.date ?? activeMemoryZone?.navigationLabel ?? 'Catatan Kenangan'}
                    </p>
                    <h2 className="polaroid-back-title">
                      {activeMemory.title ?? `Catatan di balik ${activeMemory.slotLabel}`}
                    </h2>
                    <p className="polaroid-back-body">
                      {activeMemory.body ??
                        'Foto dan cerita pribadi untuk slot ini belum diunggah pemilik. Nanti saat sudah dilengkapi, catatan tangan di balik foto ini akan muncul tepat di sini.'}
                    </p>
                    <span className="polaroid-flip-hint">Ketuk lagi untuk balik ke depan</span>
                  </div>
                </div>
              </button>

              <div className="polaroid-nav">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={polaroidIdx === 0}
                  onClick={() => setPolaroidIdx((i) => Math.max(0, i - 1))}
                >
                  <Icon name="back" size={16} />
                  <span>Sebelumnya</span>
                </button>
                <span className="polaroid-index-label">
                  {polaroidIdx + 1} / {memories.length}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={polaroidIdx >= memories.length - 1}
                  onClick={() => setPolaroidIdx((i) => Math.min(memories.length - 1, i + 1))}
                >
                  <span>Berikutnya</span>
                  <Icon name="next" size={16} />
                </button>
              </div>
            </div>

            <div className="action-row finale-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAct('envelope')}
              >
                Buka amplop surat
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAct('lanterns')}
              >
                Kembali ke lentera
              </button>
            </div>
          </div>
        )}

        {/* ACT 4: AMPLOP SEGEL LILIN -> PENGANTAR SURAT */}
        {act === 'envelope' && (
          <div className="finale-act-panel">
            {!sealOpened ? (
              <>
                <h1 className="display-title">Satu amplop untuk namamu.</h1>
                <div className="editorial-rule" aria-hidden="true" />
                <p className="finale-body">
                  Di dalam amplop ini ada ucapan dan satu surat yang kutulis pelan-pelan hanya untukmu. Ketuk segel lilinnya untuk membuka.
                </p>

                <button
                  type="button"
                  className="wax-envelope-btn"
                  onClick={() => {
                    audioService.playChime('discover');
                    setSealOpened(true);
                  }}
                  aria-label="Pecahkan segel lilin untuk membuka amplop surat"
                >
                  <span className="envelope-flap" aria-hidden="true" />
                  <span className="envelope-address">
                    <small>{SPIKE_MANIFEST.releaseDateLabel}</small>
                    <strong>Untuk Najwa Asyifatuzakia</strong>
                  </span>
                  <span className="wax-seal-crest" aria-hidden="true">
                    <Icon name="heart" size={22} />
                  </span>
                  <span className="envelope-open-hint">Ketuk segel lilin untuk membuka</span>
                </button>
              </>
            ) : (
              <>
                <h1 className="display-title">Selamat ulang tahun, Kia.</h1>
                <div className="editorial-rule" aria-hidden="true" />

                {paragraphs.length > 0 ? (
                  <div className="finale-prose">
                    {paragraphs.map((p, idx) => (
                      <p key={idx} className="finale-body">
                        {p}
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="neutral-slot-banner">
                    <Icon name="heart" size={22} />
                    <strong>Ucapan ulang tahun belum diisi pemilik</strong>
                    <small>Bagian ini akan terisi saat pemilik melengkapi ucapan final.</small>
                  </div>
                )}

                <div className="action-row finale-actions">
                  <button type="button" className="btn btn-primary" onClick={onOpenLetter}>
                    <Icon name="mail" size={17} />
                    <span>Baca surat lengkapnya</span>
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={onBackToWorld}>
                    Kembali menjelajah
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

interface LetterScreenProps {
  textScale: TextScale;
  reducedMotion: boolean;
  claimedVouchers: readonly string[];
  birthdayWish: string;
  onToggleVoucher: (voucherId: string) => void;
  onSaveWish: (wish: string) => void;
  onCycleTextScale: () => void;
  onCloseToWorld: () => void;
  onReplayFinale: () => void;
}

export function LetterScreen({
  textScale,
  reducedMotion,
  claimedVouchers,
  birthdayWish,
  onToggleVoucher,
  onSaveWish,
  onCycleTextScale,
  onCloseToWorld,
  onReplayFinale,
}: LetterScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const psSentinelRef = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  const [wishDraft, setWishDraft] = useState(birthdayWish);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const [psVisible, setPsVisible] = useState(false);
  const [psOpened, setPsOpened] = useState(false);

  useEffect(() => {
    setWishDraft(birthdayWish);
  }, [birthdayWish]);

  // Gently reveal the hidden P.S. trigger once the reader reaches the bottom of the page
  useEffect(() => {
    const el = psSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setPsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const paragraphs = SPIKE_MANIFEST.letter.paragraphs;
  const scaleLabel = textScale === 'sm' ? 'Standar' : textScale === 'md' ? 'Besar' : 'Sangat besar';

  const handleSaveWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audioService.playChime('discover');
    onSaveWish(wishDraft);
    setDownloadStatus('idle');
  };

  const handleDownloadCard = () => {
    const ok = downloadKeepsakeCardPng({
      dateLabel: SPIKE_MANIFEST.releaseDateLabel,
      wishText: wishDraft || birthdayWish,
      claimedCount: claimedVouchers.length,
      totalVouchers: PROMISE_VOUCHERS.length,
    });
    setDownloadStatus(ok ? 'saved' : 'error');
  };

  return (
    <main ref={ref} className="screen-surface letter-screen">
      <nav className="letter-topbar" aria-label="Navigasi surat">
        <button
          type="button"
          className="letter-back-btn"
          onClick={onCloseToWorld}
          aria-label="Kembali ke dunia"
        >
          <Icon name="back" size={18} />
          <span>Kembali ke dunia</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onCycleTextScale}
          aria-label={`Ubah ukuran teks. Saat ini ${scaleLabel}`}
        >
          <Icon name="text" size={16} />
          <span>Teks: {scaleLabel}</span>
        </button>
      </nav>

      {/* Main Personal Letter */}
      <article className="letter-stationary" data-motion="enter">
        <header className="letter-head">
          <p className="eyebrow-note">{SPIKE_MANIFEST.releaseDateLabel}</p>
          <h1 className="letter-title">Untuk Najwa Asyifatuzakia,</h1>
        </header>

        {paragraphs.length > 0 ? (
          paragraphs.map((p, idx) =>
            p === '···' ? (
              <p key={idx} className="letter-divider" aria-hidden="true">
                ···
              </p>
            ) : (
              <p key={idx} className="letter-paragraph">
                {p}
              </p>
            ),
          )
        ) : (
          <div className="neutral-slot-banner tall">
            <Icon name="text" size={26} />
            <strong>Surat personal belum diisi pemilik</strong>
            <small>Isi surat akan ditambahkan langsung oleh pemilik sebelum rilis.</small>
          </div>
        )}

        <footer className="letter-signoff">
          <div className="editorial-rule" aria-hidden="true" />
          <p className="letter-closing">Untuk satu nama yang paling ingin selalu kujaga, Kia.</p>
        </footer>
      </article>

      {/* SURPRISE 5: KARTU JANJI KECIL (KUPON DUNIA NYATA) */}
      <section className="letter-bonus-section" aria-labelledby="vouchers-heading">
        <header className="bonus-section-head">
          <p className="eyebrow-note">Hadiah kecil untuk di luar layar</p>
          <h2 id="vouchers-heading" className="section-title">Kartu Janji Kecil</h2>
          <p className="bonus-section-lead">
            Ketuk kartu mana saja yang ingin kamu simpan atau klaim. Semua pilihanmu otomatis tersimpan di perangkat ini.
          </p>
        </header>

        <div className="voucher-grid">
          {PROMISE_VOUCHERS.map((voucher) => {
            const isClaimed = claimedVouchers.includes(voucher.id);
            return (
              <button
                key={voucher.id}
                type="button"
                className={`voucher-card ${isClaimed ? 'is-claimed' : ''}`}
                aria-pressed={isClaimed}
                onClick={() => {
                  audioService.playChime(isClaimed ? 'toggle' : 'discover');
                  onToggleVoucher(voucher.id);
                }}
              >
                <div className="voucher-card-top">
                  <span className="voucher-code">{voucher.code}</span>
                  <span className={`voucher-stamp ${isClaimed ? 'is-claimed' : ''}`}>
                    {isClaimed ? 'Diklaim' : 'Ketuk untuk klaim'}
                  </span>
                </div>
                <strong className="voucher-title">{voucher.title}</strong>
                <p className="voucher-detail">{voucher.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* SURPRISE 6: KAPSUL HARAPAN + KARTU KENANGAN PNG */}
      <section className="letter-bonus-section" aria-labelledby="capsule-heading">
        <header className="bonus-section-head">
          <p className="eyebrow-note">Kapsul harapan</p>
          <h2 id="capsule-heading" className="section-title">Simpan satu harapanmu hari ini</h2>
          <p className="bonus-section-lead">
            Tulis satu hal yang ingin kamu jaga atau wujudkan di umur barumu. Kamu bisa menyimpannya jadi kartu kenangan berbentuk gambar.
          </p>
        </header>

        <form className="wish-capsule-form" onSubmit={handleSaveWishSubmit}>
          <label htmlFor="birthday-wish-input" className="sr-only">
            Tulis satu harapanmu untuk umur barumu hari ini
          </label>
          <textarea
            id="birthday-wish-input"
            className="wish-textarea"
            rows={3}
            maxLength={500}
            value={wishDraft}
            onChange={(e) => setWishDraft(e.target.value)}
            placeholder="Contoh: Semoga tahun ini lebih sering merasa tenang, sehat selalu, dan makin banyak sore baik bersama..."
          />
          <div className="wish-form-actions">
            <button type="submit" className="btn btn-primary">
              <Icon name="check" size={16} />
              <span>Simpan harapan</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDownloadCard}
            >
              <Icon name="download" size={16} />
              <span>Unduh kartu kenangan (.png)</span>
            </button>
          </div>
          {downloadStatus === 'saved' && (
            <p className="quiet-helper-text">
              Kartu kenangan berhasil diunduh ke perangkatmu.
            </p>
          )}
          {downloadStatus === 'error' && (
            <p className="quiet-helper-text">
              Browser ini membatasi unduhan otomatis. Kamu tetap bisa pakai tombol Simpan / cetak di bawah.
            </p>
          )}
        </form>

        {/* Live Keepsake Preview Card */}
        <div className="keepsake-preview-card" aria-label="Pratinjau kartu kenangan hari ini">
          <p className="eyebrow-note">{SPIKE_MANIFEST.releaseDateLabel}</p>
          <strong className="keepsake-preview-title">Kartu Kenangan Hari Ini</strong>
          <p className="keepsake-preview-quote">
            "{wishDraft.trim() || 'Semoga tahun ini membawa kepala yang lebih ringan, tubuh yang sehat, dan banyak hari tenang untuk dijalani bersama.'}"
          </p>
          <div className="keepsake-preview-meta">
            <span>
              {claimedVouchers.length} / {PROMISE_VOUCHERS.length} janji kecil diklaim
            </span>
            <span>Untuk Najwa Asyifatuzakia</span>
          </div>
        </div>
      </section>

      {/* SURPRISE 7: P.S. RAHASIA DI BAGIAN PALING BAWAH */}
      <div ref={psSentinelRef} className={`secret-ps-wrap ${psVisible ? 'is-visible' : ''}`}>
        {!psOpened ? (
          <button
            type="button"
            className="secret-ps-trigger"
            onClick={() => {
              audioService.playLanternChime(5);
              setPsOpened(true);
            }}
          >
            <Icon name="heart" size={16} />
            <span>{SECRET_POSTSCRIPT.triggerLabel}</span>
          </button>
        ) : (
          <aside className="secret-ps-card" aria-live="polite">
            <p className="eyebrow-note">P.S. Rahasia</p>
            <h2 className="secret-ps-title">{SECRET_POSTSCRIPT.title}</h2>
            {SECRET_POSTSCRIPT.paragraphs.map((p, idx) => (
              <p key={idx} className="secret-ps-body">
                {p}
              </p>
            ))}
            <div className="editorial-rule" aria-hidden="true" />
            <p className="secret-ps-closing">{SECRET_POSTSCRIPT.closingHint}</p>
          </aside>
        )}
      </div>

      <footer className="letter-footer">
        <div className="letter-footer-secondary">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => window.print()}
          >
            <Icon name="printer" size={16} />
            Simpan / cetak
          </button>
          <button type="button" className="btn btn-secondary" onClick={onReplayFinale}>
            Lihat ulang perayaan
          </button>
        </div>
        <button type="button" className="btn btn-primary letter-footer-primary" onClick={onCloseToWorld}>
          Kembali ke dunia
        </button>
      </footer>
    </main>
  );
}
