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
      <div className="finale-scrim" aria-hidden="true" />
      <div className="finale-card" data-motion="enter">
        <p className="kicker light">{SPIKE_MANIFEST.releaseDateLabel}</p>
        <h1 className="display-title light">Selamat ulang tahun, Sayang.</h1>

        {paragraphs.length > 0 ? (
          paragraphs.map((p, idx) => (
            <p key={idx} className="finale-body">
              {p}
            </p>
          ))
        ) : (
          <div className="neutral-slot-banner on-dark">
            <Icon name="heart" size={22} />
            <strong>Ucapan ulang tahun belum diisi pemilik</strong>
            <small>Bagian ini akan terisi saat pemilik melengkapi ucapan final.</small>
          </div>
        )}

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onOpenLetter}>
            Buka surat untukmu
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onBackToWorld}>
            Kembali menjelajah
          </button>
          {!reducedMotion && !skipped && (
            <button type="button" className="btn-link light" onClick={() => setSkipped(true)}>
              Lewati animasi perayaan
            </button>
          )}
        </div>
      </div>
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
      <header className="screen-header">
        <button
          type="button"
          className="icon-btn"
          onClick={onCloseToWorld}
          aria-label="Tutup surat dan lanjut jelajah"
        >
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1>Surat untukmu</h1>
          <p>Baca dengan tenang, tanpa suara otomatis</p>
        </div>
      </header>

      <article className="letter-paper" data-motion="enter">
        <p className="letter-salutation">Untuk Sayang,</p>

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

        <p className="letter-closing">Untuk satu nama yang paling ingin selalu kujaga.</p>
      </article>

      <footer className="letter-footer">
        <button type="button" className="btn btn-secondary" onClick={onCycleTextScale}>
          <Icon name="text" size={18} />
          Ukuran teks: {scaleLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onReplayFinale}>
          Lihat ulang perayaan
        </button>
        <button type="button" className="btn btn-primary" onClick={onCloseToWorld}>
          Kembali ke dunia
        </button>
      </footer>
    </main>
  );
}
