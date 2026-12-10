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
          width={1376}
          height={768}
          fetchPriority="high"
          className="entry-art-img"
        />
        <div className="entry-art-scrim" />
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
          Ada hal-hal yang sengaja tidak kutulis di halaman mana pun, melainkan kubangun pelan-pelan
          menjadi ruang kecil ini. Khusus untuk merayakan hari lahirmu.
        </p>
        <div className="entry-cta-group" data-motion="enter">
          <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
            Masuk ke ruang ini
          </button>
          <p className="fine-print">Langsung terbuka di browser, tanpa login atau wajib pasang aplikasi</p>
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
            alt="Warga Nailong menyambut di gerbang Pelataran"
            width={1376}
            height={768}
            className="intro-hero-img"
          />
        </div>

        <h2 className="section-title">Hai, Sayang.</h2>
        <p className="lead-text">
          Sebagian besar hal yang pernah kubuat lahir dari pikiran. Tapi dunia kecil yang satu ini
          sengaja kubangun dengan perasaan. Jalanlah pelan-pelan, sapa para Nailong yang menunggumu,
          dan temukan bagian paling akhir yang kusimpan di atas bukit.
        </p>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onContinue}>
            Lihat cara berkeliling
          </button>
          <button type="button" className="btn-link" onClick={onSkip}>
            Langsung masuk ke Pelataran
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
 * Onboarding Controls (M03) updated per OD-22:
 * Mobile uses virtual joystick + Desktop uses WASD/Arrow keys.
 */
export function OnboardingScreen({ reducedMotion, onDone, onSkip }: OnboardingScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  return (
    <main ref={ref} className="screen-surface centered-flow">
      <header className="screen-header">
        <div>
          <h1>Cara berkeliling</h1>
          <p>Langkah 2 dari 2, singkat dan bisa dilewati</p>
        </div>
      </header>

      <div className="flow-body" data-motion="enter">
        <div className="onboarding-grid">
          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="joystick" size={24} />
            </span>
            <div>
              <strong>Berjalan santai</strong>
              <p>
                Di ponsel atau tablet, geser <strong>joystick</strong> di kiri bawah. Di komputer,
                tekan <strong>W A S D</strong> atau tombol panah.
              </p>
            </div>
          </article>

          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="hand" size={24} />
            </span>
            <div>
              <strong>Menyapa warga Nailong</strong>
              <p>
                Dekati Nailong yang kamu temui lalu ketuk tombol <strong>Buka</strong> (atau tekan{' '}
                <strong>E</strong>). Kamu juga bisa langsung menyapa mereka lewat tombol{' '}
                <strong>Warga</strong> di kanan atas tanpa berjalan.
              </p>
            </div>
          </article>

          <article className="hint-card">
            <span className="hint-icon">
              <Icon name="map" size={24} />
            </span>
            <div>
              <strong>Peta Dunia dan Mode Ringan 2D</strong>
              <p>
                Buka <strong>Peta</strong> (<strong>M</strong>) untuk berpindah cepat ke zona mana
                saja. Kapan pun terasa berat, aktifkan <strong>Mode Ringan 2D</strong> tanpa
                kehilangan progres.
              </p>
            </div>
          </article>
        </div>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onDone}>
            Masuk ke Pelataran
          </button>
          <button type="button" className="btn-link" onClick={onSkip}>
            Lewati panduan
          </button>
        </div>
      </div>
    </main>
  );
}
