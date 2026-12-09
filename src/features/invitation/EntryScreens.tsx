import { useRef } from 'react';
import { Icon } from '../../components/Icon';
import { useGsapEntrance } from '../../motion/gsapReveal';

interface InvitationScreenProps {
  releaseDateLabel: string;
  reducedMotion: boolean;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function InvitationScreen({
  releaseDateLabel,
  reducedMotion,
  onStart,
  onOpenSettings,
}: InvitationScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  return (
    <main ref={ref} className="entry-screen invitation-screen">
      <div className="entry-art" aria-hidden="true">
        <img
          src="/assets/2d/cover-wonder-world.jpg"
          alt=""
          className="entry-art-img"
        />
        <div className="entry-art-scrim" />
        <div className="entry-art-badge">
          <Icon name="sparkle" size={18} />
          <span>Dunia fantasi interaktif · 6 Zona &amp; 12 Warga Nailong</span>
        </div>
      </div>

      <button
        type="button"
        className="round-btn floating-settings-btn"
        onClick={onOpenSettings}
        aria-label="Pengaturan dan aksesibilitas"
      >
        <Icon name="sliders" size={20} />
      </button>

      <section className="entry-content">
        <p className="kicker" data-motion="enter">{releaseDateLabel}</p>
        <h1 className="display-title" data-motion="enter">
          Nailong&apos;s
          <br />
          Wonder World
        </h1>
        <p className="lead-text" data-motion="enter">
          Sebuah dunia kecil yang dibuat khusus untuk merayakan hari spesialmu.
        </p>
        <div className="entry-cta-group" data-motion="enter">
          <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
            Masuk ke dunia kita
            <Icon name="arrow" size={18} />
          </button>
          <p className="fine-print">Dibuka langsung di browser · tanpa login · tanpa wajib instal</p>
        </div>
      </section>
    </main>
  );
}

interface IntroScreenProps {
  reducedMotion: boolean;
  onContinue: () => void;
  onSkip: () => void;
  onBack: () => void;
}

export function IntroScreen({ reducedMotion, onContinue, onSkip, onBack }: IntroScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  return (
    <main ref={ref} className="screen-surface centered-flow">
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Kembali">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1>Sebelum kita mulai</h1>
          <p>Langkah 1 dari 2</p>
        </div>
      </header>

      <div className="flow-body" data-motion="enter">
        <div className="intro-hero-frame">
          <img
            src="/assets/2d/cover-wonder-world.jpg"
            alt="Warga Nailong menyambut di Nailong's Wonder World"
            className="intro-hero-img"
          />
        </div>

        <h2 className="section-title">Hai, Sayang.</h2>
        <p className="lead-text">
          Ada dunia kecil berisi enam zona yang menunggumu. Jalan-jalanlah sesukamu, buka objek
          yang menarik, dan temukan kejutannya satu per satu.
        </p>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onContinue}>
            Mulai petualangan
            <Icon name="arrow" size={18} />
          </button>
          <button type="button" className="btn-link" onClick={onSkip}>
            Lewati pengantar
          </button>
        </div>
      </div>
    </main>
  );
}

interface OnboardingScreenProps {
  reducedMotion: boolean;
  onDone: () => void;
  onSkip: () => void;
}

/**
 * Onboarding Controls (M03) updated per OD-22 (9 Des 2026):
 * Mobile uses virtual joystick + Desktop uses WASD/Arrow keys (no tap-to-move).
 */
export function OnboardingScreen({ reducedMotion, onDone, onSkip }: OnboardingScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  return (
    <main ref={ref} className="screen-surface centered-flow">
      <header className="screen-header">
        <div>
          <h1>Cara berkeliling</h1>
          <p>Langkah 2 dari 2 · Ringkas &amp; bisa dilewati</p>
        </div>
      </header>

      <div className="flow-body" data-motion="enter">
        <div className="onboarding-grid">
          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="joystick" size={24} />
            </span>
            <div>
              <strong>Berjalan bebas</strong>
              <p>
                Di ponsel/tablet, geser <strong>joystick virtual</strong> di kiri bawah. Di
                komputer, gunakan tombol <strong>W A S D</strong> atau panah.
              </p>
            </div>
          </article>

          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="hand" size={24} />
            </span>
            <div>
              <strong>Buka objek interaktif</strong>
              <p>
                Dekati objek berkilau lalu ketuk tombol <strong>Buka</strong> (atau tekan{' '}
                <strong>E</strong>). Kamu juga bisa membuka semua objek lewat menu{' '}
                <strong>Objek</strong> tanpa berjalan.
              </p>
            </div>
          </article>

          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="map" size={24} />
            </span>
            <div>
              <strong>Peta &amp; Mode Ringan 2D</strong>
              <p>
                Gunakan <strong>Peta Dunia</strong> (<strong>M</strong>) untuk berpindah cepat ke
                lima zona yang terbuka. Kapan saja bisa beralih ke <strong>Mode Ringan 2D</strong>{' '}
                tanpa kehilangan progres.
              </p>
            </div>
          </article>
        </div>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onDone}>
            Paham, ayo jalan
            <Icon name="arrow" size={18} />
          </button>
          <button type="button" className="btn-link" onClick={onSkip}>
            Lewati panduan
          </button>
        </div>
      </div>
    </main>
  );
}
