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
        className="icon-btn floating-settings-btn"
        onClick={onOpenSettings}
        aria-label="Pengaturan dan aksesibilitas"
      >
        <Icon name="sliders" size={20} />
      </button>

      <section className="entry-content">
        <p className="eyebrow-note" data-motion="enter">
          {releaseDateLabel} · Untuk Najwa Asyifatuzakia
        </p>
        <h1 className="display-title" data-motion="enter">
          Nailong&apos;s
          <br />
          Wonder World
        </h1>
        <p className="lead-text" data-motion="enter">
          Ada hal-hal yang sengaja tidak kutulis di halaman mana pun, melainkan kubangun pelan-pelan
          menjadi ruang kecil ini. Khusus untuk merayakan hari lahirmu, Kia.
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
    <main ref={ref} className="screen-surface editorial-flow-screen">
      <nav className="minimal-top-nav" aria-label="Navigasi pengantar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Kembali ke sampul">
          <Icon name="back" size={20} />
        </button>
        <span className="step-counter">Bagian 1 dari 2</span>
      </nav>

      <div className="editorial-flow-body" data-motion="enter">
        <p className="eyebrow-note">Sebelum kita mulai</p>
        <h1 className="display-title">Hai, Kia.</h1>
        <div className="editorial-rule" aria-hidden="true" />
        <p className="editorial-prose">
          Sebagian besar hal yang pernah kubuat lahir dari pikiran. Tapi dunia kecil yang satu ini
          sengaja kubangun dengan perasaan. Jalanlah pelan-pelan, sapa para Nailong yang menunggumu,
          dan temukan bagian paling akhir yang kusimpan di atas bukit.
        </p>

        <div className="action-row editorial-actions">
          <button type="button" className="btn btn-primary" onClick={onContinue}>
            Lihat cara berkeliling
          </button>
          <button type="button" className="btn btn-secondary" onClick={onSkip}>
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
    <main ref={ref} className="screen-surface editorial-flow-screen">
      <nav className="minimal-top-nav" aria-label="Navigasi panduan">
        <span className="step-counter">Bagian 2 dari 2</span>
        <button type="button" className="btn-link" onClick={onSkip}>
          Lewati
        </button>
      </nav>

      <div className="editorial-flow-body" data-motion="enter">
        <p className="eyebrow-note">Panduan singkat</p>
        <h1 className="display-title">Cara berkeliling</h1>

        <ol className="onboarding-steps">
          <li className="onboarding-step">
            <span className="step-index" aria-hidden="true">01</span>
            <div className="step-copy">
              <strong>Berjalan dengan santai</strong>
              <p>
                Di ponsel atau tablet, geser joystick di kiri bawah. Di komputer, gunakan{' '}
                <kbd className="inline-kbd">W</kbd> <kbd className="inline-kbd">A</kbd>{' '}
                <kbd className="inline-kbd">S</kbd> <kbd className="inline-kbd">D</kbd> atau tombol panah.
              </p>
            </div>
          </li>

          <li className="onboarding-step">
            <span className="step-index" aria-hidden="true">02</span>
            <div className="step-copy">
              <strong>Menyapa warga Nailong</strong>
              <p>
                Dekati Nailong yang kamu temui lalu ketuk tombol Buka atau tekan{' '}
                <kbd className="inline-kbd">E</kbd>. Kamu juga bisa memanggil mereka langsung lewat
                daftar Warga di pojok kanan atas tanpa perlu berjalan.
              </p>
            </div>
          </li>

          <li className="onboarding-step">
            <span className="step-index" aria-hidden="true">03</span>
            <div className="step-copy">
              <strong>Peta Dunia dan Mode Ringan 2D</strong>
              <p>
                Buka Peta (<kbd className="inline-kbd">M</kbd>) untuk berpindah cepat ke zona mana saja.
                Kapan pun terasa berat, beralihlah ke Mode Ringan 2D tanpa kehilangan progres.
              </p>
            </div>
          </li>
        </ol>

        <div className="action-row editorial-actions">
          <button type="button" className="btn btn-primary" onClick={onDone}>
            Masuk ke Pelataran
          </button>
        </div>
      </div>
    </main>
  );
}
