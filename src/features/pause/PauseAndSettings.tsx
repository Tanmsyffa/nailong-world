import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { SPIKE_MANIFEST } from '../../content/spike-manifest';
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
  const clamped = Math.min(100, Math.max(0, progress));
  return (
    <main className="screen-surface loading-screen" aria-busy="true">
      <div className="loading-plate">
        <p className="eyebrow-note">Menuju zona berikutnya</p>
        <h1 className="display-title">Menyiapkan {zone.navigationLabel}</h1>
        <p className="lead-text">
          Hanya bagian yang kamu kunjungi yang dimuat agar perjalanan tetap ringan di perangkatmu.
        </p>

        <div
          className="loading-progress-block"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres memuat ${zone.navigationLabel}`}
        >
          <div className="loading-progress-meta">
            <span>Menata ruang dan warga</span>
            <strong className="tabular-num">{clamped}%</strong>
          </div>
          <div className="loading-bar-track">
            <div className="loading-bar-fill" style={{ width: `${clamped}%` }} />
          </div>
        </div>

        <div className="loading-footer">
          <button type="button" className="btn btn-secondary" onClick={onUse2D}>
            <Icon name="grid" size={18} />
            Pakai mode ringan 2D
          </button>
        </div>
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
 * Storybook Chapter Plate Transition (replaces AI-slop gradient/letterbox).
 * - Short auto-dismiss (1.1s), tap/Enter/Space skips immediately.
 */
export function ZoneTransitionScreen({ zone, reducedMotion, onDone }: ZoneTransitionScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  const zoneNumber = SPIKE_MANIFEST.zones.findIndex((z) => z.id === zone.id) + 1;

  useEffect(() => {
    const id = window.setTimeout(onDone, reducedMotion ? 260 : 1200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDone, reducedMotion]);

  return (
    <div
      ref={ref}
      className="zone-transition-screen"
      style={{ backgroundColor: zone.backdropGradient }}
      onClick={onDone}
      role="status"
      aria-live="polite"
    >
      <div className="chapter-plate" data-motion="enter">
        <div className="chapter-plate-top">
          <span className="eyebrow-note">
            Zona {String(Math.max(1, zoneNumber)).padStart(2, '0')} · Memasuki ruang
          </span>
          <span className="chapter-plate-icon" aria-hidden="true">
            <Icon name={zone.icon} size={18} />
          </span>
        </div>

        <h1 className="display-title">{zone.navigationLabel}</h1>
        <div className="editorial-rule" aria-hidden="true" />
        <p className="chapter-plate-sub">{zone.subtitle}</p>

        <div className="chapter-plate-footer">
          <span className="chapter-plate-hint">Tekan Enter atau ketuk di mana saja</span>
          <button
            type="button"
            className="btn-link skip-transition-link"
            onClick={(e) => {
              e.stopPropagation();
              onDone();
            }}
          >
            Masuk sekarang
          </button>
        </div>
      </div>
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
  onLockSession: () => void;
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
  onLockSession,
  onResetConfirm,
}: PauseMenuProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const pauseRef = useRef<HTMLDivElement>(null);
  useDialogFocus(pauseRef);

  return (
    <div
      ref={pauseRef}
      tabIndex={-1}
      className="modal-backdrop dark centered"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="pause-sheet">
        <div className="pause-sheet-head">
          <p className="eyebrow-note">Berhenti sejenak</p>
          <h1 id="pause-title" className="section-title">Permainan dijeda</h1>
          <p className="pause-sheet-sub">Gerak dan animasi berhenti sementara. Progresmu tetap aman.</p>
        </div>

        {!confirmingReset ? (
          <>
            <button type="button" className="btn btn-primary btn-block" onClick={onResume}>
              Lanjutkan jelajah
            </button>

            <ul className="pause-menu-list" aria-label="Menu jeda">
              <li>
                <button type="button" className="pause-menu-row" onClick={onOpenMap}>
                  <Icon name="map" size={18} />
                  <span>Peta dunia</span>
                  <Icon name="next" size={16} className="row-chevron" />
                </button>
              </li>
              <li>
                <button type="button" className="pause-menu-row" onClick={onOpenJournal}>
                  <Icon name="book" size={18} />
                  <span>Jurnal perjalanan</span>
                  {journalUnreadCount > 0 && (
                    <span className="row-meta-count">{journalUnreadCount} baru</span>
                  )}
                  <Icon name="next" size={16} className="row-chevron" />
                </button>
              </li>
              <li>
                <button type="button" className="pause-menu-row" onClick={onOpenMemories}>
                  <Icon name="heart" size={18} />
                  <span>Galeri kenangan</span>
                  <Icon name="next" size={16} className="row-chevron" />
                </button>
              </li>
              <li>
                <button type="button" className="pause-menu-row" onClick={onOpenSettings}>
                  <Icon name="sliders" size={18} />
                  <span>Pengaturan &amp; aksesibilitas</span>
                  <Icon name="next" size={16} className="row-chevron" />
                </button>
              </li>
              <li>
                <button type="button" className="pause-menu-row" onClick={onLockSession}>
                  <Icon name="lock" size={18} />
                  <span>Kunci kembali (keluar sesi PIN)</span>
                  <Icon name="next" size={16} className="row-chevron" />
                </button>
              </li>
            </ul>

            <button
              type="button"
              className="btn-link pause-reset-link"
              onClick={() => (hasProgress ? setConfirmingReset(true) : onResetConfirm())}
            >
              Kembali ke halaman awal
            </button>
          </>
        ) : (
          <div className="confirm-reset-box">
            <h2>Kembali ke awal dan atur ulang progres?</h2>
            <p>Penemuan sesi yang tersimpan di browser ini akan dihapus.</p>
            <div className="sheet-actions">
              <button type="button" className="btn btn-primary" onClick={onResetConfirm}>
                Ya, atur ulang
              </button>
              <button
                type="button"
                className="btn btn-secondary"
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
        <section className="settings-section">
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

          <div className="setting-row is-segmented">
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

          <div className="setting-row is-segmented">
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

        <section className="settings-section">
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
            <span className="setting-static-value">Aktif</span>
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
            <span className="setting-static-value">{storageAvailable ? 'Lokal' : 'Sesi'}</span>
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
    <main className="screen-surface editorial-flow-screen">
      <div className="editorial-flow-body">
        <p className="eyebrow-note error-note">
          <Icon name="wifioff" size={16} /> Gangguan memuat ruang 3D
        </p>
        <h1 className="display-title">Gagal memuat {zoneName}</h1>
        <div className="editorial-rule" aria-hidden="true" />
        <p className="lead-text">{errorMessage}</p>
        <div className="action-row editorial-actions">
          {canRetry && (
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              <Icon name="refresh" size={18} />
              Coba muat sekali lagi
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={onUse2D}>
            Lanjut dengan Mode Ringan 2D
          </button>
        </div>
      </div>
    </main>
  );
}
