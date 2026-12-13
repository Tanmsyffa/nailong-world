import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { SPIKE_MANIFEST } from '../../content/spike-manifest';
import { useGsapEntrance } from '../../motion/gsapReveal';
import type { TextScale } from '../../services/persistence/storage';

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
  const [skipped, setSkipped] = useState(reducedMotion);
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion || skipped);

  const paragraphs = SPIKE_MANIFEST.finale.paragraphs;

  return (
    <main ref={ref} className="finale-screen">
      <img
        src="/assets/2d/skybox/z5-puncak-rahasia.jpg"
        alt=""
        width={1376}
        height={768}
        className="finale-bg-art"
        aria-hidden="true"
      />
      <div className="finale-scrim" aria-hidden="true" />
      {!reducedMotion && !skipped && (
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

      <section className="finale-paper-sheet" data-motion="enter">
        <div className="finale-sheet-top">
          <p className="eyebrow-note">{SPIKE_MANIFEST.releaseDateLabel}</p>
          {!reducedMotion && !skipped && (
            <button
              type="button"
              className="quiet-inline-btn"
              onClick={() => setSkipped(true)}
            >
              Hentikan kelopak
            </button>
          )}
        </div>
        <h1 className="display-title">Selamat ulang tahun, Sayang.</h1>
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
            Buka surat untukmu
          </button>
          <button type="button" className="btn btn-secondary" onClick={onBackToWorld}>
            Kembali menjelajah
          </button>
        </div>
      </section>
    </main>
  );
}

interface LetterScreenProps {
  textScale: TextScale;
  reducedMotion: boolean;
  onCycleTextScale: () => void;
  onCloseToWorld: () => void;
  onReplayFinale: () => void;
}

export function LetterScreen({
  textScale,
  reducedMotion,
  onCycleTextScale,
  onCloseToWorld,
  onReplayFinale,
}: LetterScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  const paragraphs = SPIKE_MANIFEST.letter.paragraphs;
  const scaleLabel = textScale === 'sm' ? 'Standar' : textScale === 'md' ? 'Besar' : 'Sangat besar';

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

      <article className="letter-stationary" data-motion="enter">
        <header className="letter-head">
          <p className="eyebrow-note">{SPIKE_MANIFEST.releaseDateLabel}</p>
          <h1 className="letter-title">Untuk Sayang,</h1>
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
          <p className="letter-closing">Untuk satu nama yang paling ingin selalu kujaga.</p>
        </footer>
      </article>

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
