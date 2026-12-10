import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { ZoneManifestItem } from '../../content/types';
import { useGsapEntrance } from '../../motion/gsapReveal';
import type { CitizenVisualStyle, RenderMode, TextScale } from '../../services/persistence/storage';
import { useDialogFocus } from '../../utils/useDialogFocus';

interface LoadingZoneScreenProps {
  zone: ZoneManifestItem;
  progress: number;
  onUse2D: () => void;
}

export function LoadingZoneScreen({ zone, progress, onUse2D }: LoadingZoneScreenProps) {
  const dashOffset = Math.round(327 - (327 * Math.min(100, Math.max(0, progress))) / 100);
  return (
    <main className="screen-surface loading-screen" aria-busy="true">
      <div className="loading-center">
        <div className="loading-ring" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#E9E0DB" strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="#9A4A66"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="327"
              strokeDashoffset={dashOffset}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <strong>{progress}%</strong>
        </div>
        <h1 className="section-title">Menyiapkan {zone.navigationLabel}</h1>
        <p className="lead-text">
          Hanya bagian yang kamu kunjungi yang dimuat, agar tetap ringan di perangkatmu.
        </p>
      </div>

      <div className="loading-footer">
        <button type="button" className="btn btn-secondary btn-block" onClick={onUse2D}>
          <Icon name="sparkle" size={18} />
          Pakai mode ringan 2D
        </button>
      </div>
    </main>
  );
}

interface ZoneTransitionScreenProps {
  zone: ZoneManifestItem;
  reducedMotion: boolean;
  onDone: () => void;
}

/**
 * Skippable GSAP Zone Transition cinematic (T07, M09, SRS-FR-027).
 */
export function ZoneTransitionScreen({
  zone,
  reducedMotion,
  onDone,
}: ZoneTransitionScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  useEffect(() => {
    const ms = reducedMotion ? 450 : 1400;
    const timer = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(timer);
  }, [onDone, reducedMotion]);

  return (
    <div
      ref={ref}
      className="zone-transition-screen"
      style={{ background: zone.backdropGradient }}
      onClick={onDone}
      role="status"
      aria-live="polite"
    >
      <div className="letterbox top" />
      <div className="letterbox bottom" />
      <div className="transition-scrim" />
      <div className="transition-center" data-motion="enter">
        <p className="kicker light">Memasuki zona</p>
        <h1 className="display-title light">{zone.navigationLabel}</h1>
        <span className="transition-ornament">
          <Icon name={zone.icon} size={28} />
        </span>
      </div>
      <button type="button" className="skip-transition-btn" onClick={onDone}>
        Ketuk untuk lewati
      </button>
    </div>
  );
}

interface PauseMenuProps {
  hasProgress: boolean;
  journalUnreadCount: number;
  onResume: () => void;
  onOpenMap: () => void;
  onOpenJournal: () => void;
  onOpenMemories: () => void;
  onOpenSettings: () => void;
  onResetConfirm: () => void;
}

export function PauseMenu({
  hasProgress,
  journalUnreadCount,
  onResume,
  onOpenMap,
  onOpenJournal,
  onOpenMemories,
  onOpenSettings,
  onResetConfirm,
}: PauseMenuProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const pauseRef = useRef<HTMLDivElement>(null);
  useDialogFocus(pauseRef);

  return (
    <div
      ref={pauseRef}
      tabIndex={-1}
      className="modal-backdrop dark"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="pause-card">
        <h1 id="pause-title" className="display-title light">Dijeda</h1>
        <p className="pause-sub">Gerak dan animasi berhenti sementara.</p>

        {!confirmingReset ? (
          <div className="button-stack">
            <button type="button" className="btn btn-primary btn-block" onClick={onResume}>
              Lanjutkan
            </button>
            <button type="button" className="btn btn-surface btn-block" onClick={onOpenMap}>
              <Icon name="map" size={18} />
              Peta dunia
            </button>
            <button type="button" className="btn btn-surface btn-block" onClick={onOpenJournal}>
              <Icon name="book" size={18} />
              Jurnal perjalanan
              {journalUnreadCount > 0 && <span className="inline-pill">{journalUnreadCount} baru</span>}
            </button>
            <button type="button" className="btn btn-surface btn-block" onClick={onOpenMemories}>
              <Icon name="heart" size={18} />
              Galeri kenangan
            </button>
            <button type="button" className="btn btn-surface btn-block" onClick={onOpenSettings}>
              <Icon name="sliders" size={18} />
              Pengaturan &amp; aksesibilitas
            </button>
            <button
              type="button"
              className="btn btn-surface btn-block"
              onClick={() => (hasProgress ? setConfirmingReset(true) : onResetConfirm())}
            >
              <Icon name="home" size={18} />
              Kembali ke awal
            </button>
          </div>
        ) : (
          <div className="confirm-reset-box">
            <h2>Kembali ke awal dan atur ulang progres?</h2>
            <p>Penemuan sesi yang tersimpan di browser ini akan dihapus.</p>
            <div className="button-stack">
              <button type="button" className="btn btn-primary btn-block" onClick={onResetConfirm}>
                Ya, atur ulang &amp; ke awal
              </button>
              <button
                type="button"
                className="btn btn-surface btn-block"
                onClick={() => setConfirmingReset(false)}
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface SettingsScreenProps {
  reducedMotion: boolean;
  highContrast: boolean;
  textScale: TextScale;
  renderMode: RenderMode;
  citizenVisualStyle: CitizenVisualStyle;
  audioEnabled: boolean;
  webglSupported: boolean;
  storageAvailable: boolean;
  onToggleReducedMotion: (v: boolean) => void;
  onToggleHighContrast: (v: boolean) => void;
  onChangeTextScale: (scale: TextScale) => void;
  onChangeRenderMode: (mode: RenderMode) => void;
  onChangeCitizenVisualStyle: (style: CitizenVisualStyle) => void;
  onToggleAudio: (v: boolean) => void;
  onClose: () => void;
}

export function SettingsScreen({
  reducedMotion,
  highContrast,
  textScale,
  renderMode,
  citizenVisualStyle,
  audioEnabled,
  webglSupported,
  storageAvailable,
  onToggleReducedMotion,
  onToggleHighContrast,
  onChangeTextScale,
  onChangeRenderMode,
  onChangeCitizenVisualStyle,
  onToggleAudio,
  onClose,
}: SettingsScreenProps) {
  const settingsRef = useRef<HTMLDivElement>(null);
  useDialogFocus(settingsRef);

  return (
    <div
      ref={settingsRef}
      tabIndex={-1}
      className="screen-surface"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup pengaturan">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1 id="settings-title">Pengaturan</h1>
          <p>Nyaman untuk matamu dan perangkatmu</p>
        </div>
      </header>

      <div className="page-container narrow">
        <section className="settings-group">
          <h2>Tampilan &amp; gerak</h2>

          <div className="setting-row">
            <div>
              <strong>Kurangi gerakan</strong>
              <small>Kamera dan transisi menjadi tenang tanpa animasi berlebih</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              className={`toggle-pill ${reducedMotion ? 'is-on' : ''}`}
              onClick={() => onToggleReducedMotion(!reducedMotion)}
            >
              {reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div>
              <strong>Mode ringan 2D</strong>
              <small>
                {webglSupported
                  ? 'Hemat baterai & RAM; seluruh progres tetap tersimpan'
                  : 'Aktif otomatis karena perangkat tidak mendukung WebGL'}
              </small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={renderMode === '2d'}
              disabled={!webglSupported}
              className={`toggle-pill ${renderMode === '2d' ? 'is-on' : ''}`}
              onClick={() => onChangeRenderMode(renderMode === '2d' ? '3d' : '2d')}
            >
              {renderMode === '2d' ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div>
              <strong>Tampilan warga Nailong</strong>
              <small>Pilih tampilan 2.5D halus atau model 3D (.glb)</small>
            </div>
            <div className="segmented-control" role="group" aria-label="Pilih gaya tampilan warga Nailong">
              <button
                type="button"
                className={citizenVisualStyle === 'hd-25d' ? 'is-active' : ''}
                aria-pressed={citizenVisualStyle === 'hd-25d'}
                onClick={() => onChangeCitizenVisualStyle('hd-25d')}
              >
                HD 2.5D
              </button>
              <button
                type="button"
                className={citizenVisualStyle === '3d-glb' ? 'is-active' : ''}
                aria-pressed={citizenVisualStyle === '3d-glb'}
                onClick={() => onChangeCitizenVisualStyle('3d-glb')}
              >
                3D GLB
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Kontras tinggi</strong>
              <small>Teks dan garis tombol lebih tegas</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={highContrast}
              className={`toggle-pill ${highContrast ? 'is-on' : ''}`}
              onClick={() => onToggleHighContrast(!highContrast)}
            >
              {highContrast ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div>
              <strong>Ukuran teks</strong>
              <small>Berlaku di seluruh layar dan surat</small>
            </div>
            <div className="segmented-control" role="group" aria-label="Pilih ukuran teks">
              {(['sm', 'md', 'lg'] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  className={textScale === sc ? 'is-active' : ''}
                  aria-pressed={textScale === sc}
                  onClick={() => onChangeTextScale(sc)}
                >
                  {sc === 'sm' ? 'A' : sc === 'md' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="settings-group">
          <h2>Suara &amp; kontrol</h2>

          <div className="setting-row">
            <div>
              <strong>Suara dan efek</strong>
              <small>Mati secara bawaan, hanya menyala saat kamu aktifkan</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={audioEnabled}
              className={`toggle-pill ${audioEnabled ? 'is-on' : ''}`}
              onClick={() => onToggleAudio(!audioEnabled)}
            >
              {audioEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row static">
            <div>
              <strong>Cara menggerakkan karakter</strong>
              <small>Joystick di layar sentuh, W A S D / panah di keyboard, serta daftar warga langsung</small>
            </div>
            <span className="status-badge">Aktif</span>
          </div>

          <div className="setting-row static">
            <div>
              <strong>Penyimpanan progres lokal</strong>
              <small>
                {storageAvailable
                  ? 'Tersimpan lokal di browser ini (tanpa akun)'
                  : 'Mode sesi saja (penyimpanan browser tidak tersedia)'}
              </small>
            </div>
            <span className="status-badge">{storageAvailable ? 'Lokal' : 'Sesi'}</span>
          </div>
        </section>
      </div>
    </div>
  );
}

interface RecoverableErrorScreenProps {
  zoneName: string;
  errorMessage: string;
  retriesUsed: number;
  onRetry: () => void;
  onUse2D: () => void;
}

export function RecoverableErrorScreen({
  zoneName,
  errorMessage,
  retriesUsed,
  onRetry,
  onUse2D,
}: RecoverableErrorScreenProps) {
  const canRetry = retriesUsed < 1;
  return (
    <main className="screen-surface centered-flow">
      <div className="flow-body">
        <div className="offline-icon-circle">
          <Icon name="wifioff" size={30} />
        </div>
        <h1 className="section-title">Gagal memuat {zoneName}</h1>
        <p className="lead-text">{errorMessage}</p>
        <div className="button-stack">
          {canRetry && (
            <button type="button" className="btn btn-primary btn-block" onClick={onRetry}>
              <Icon name="refresh" size={18} />
              Coba muat sekali lagi
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-block" onClick={onUse2D}>
            Lanjut dengan Mode Ringan 2D
          </button>
        </div>
      </div>
    </main>
  );
}
