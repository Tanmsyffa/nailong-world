import { useRef } from 'react';
import { Icon } from '../../components/Icon';
import {
  getZoneById,
  getZoneInteractions,
  isZoneUnlocked,
  SPIKE_MANIFEST,
} from '../../content/spike-manifest';
import type { ZoneId } from '../../content/types';
import { useGsapEntrance } from '../../motion/gsapReveal';

interface Fallback2DViewProps {
  currentZoneId: ZoneId;
  completedInteractions: readonly string[];
  webglSupported: boolean;
  reducedMotion: boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  onSelectInteraction: (interactionId: string) => void;
  onOpenJournal: () => void;
  onOpenMemories: () => void;
  onOpenSettings: () => void;
  onSwitchTo3D: () => void;
}

/**
 * Full functional 2D Fallback Mode (SRS-FR-011, ADR-006, doc 24 §10).
 * Consumes the exact same manifest and state machine as 3D mode.
 * Allows completing the entire journey (zones -> interactions -> memories -> finale -> letter)
 * with zero WebGL and preserves all session progress when switching 3D <-> 2D (QA-W10, QA-W11).
 */
export function Fallback2DView({
  currentZoneId,
  completedInteractions,
  webglSupported,
  reducedMotion,
  onSelectZone,
  onSelectInteraction,
  onOpenJournal,
  onOpenMemories,
  onOpenSettings,
  onSwitchTo3D,
}: Fallback2DViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion, [currentZoneId]);

  const zone = getZoneById(currentZoneId);
  const interactions = getZoneInteractions(currentZoneId);

  return (
    <main ref={ref} className="screen-surface fallback-screen">
      <header className="screen-header">
        <div>
          <h1>Mode Ringan 2D</h1>
          <p>
            {webglSupported
              ? 'Semua zona, kenangan, dan surat tetap lengkap di sini.'
              : 'Perangkat tidak menjalankan tampilan 3D. Seluruh perjalanan tetap lengkap di mode 2D.'}
          </p>
        </div>
        {webglSupported && zone.has3DScene && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchTo3D}>
            Kembali ke 3D
          </button>
        )}
      </header>

      <div className="page-container" data-motion="enter">
        {/* Current Zone Backdrop Card */}
        <section
          className="fallback-zone-hero"
          style={{
            backgroundImage: `url(${zone.id === 'z0-pelataran' ? '/assets/2d/cover-wonder-world.jpg' : '/assets/2d/skybox-golden-hour.jpg'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          aria-label={`Zona aktif: ${zone.navigationLabel}`}
        >
          <div className="fallback-hero-overlay">
            <span className="status-badge">
              <Icon name={zone.icon} size={15} />
              Zona aktif
            </span>
            <h2>{zone.navigationLabel}</h2>
            <p>{zone.subtitle}</p>
            {!zone.has3DScene && (
              <small className="fase-note">
                Scene 3D zona ini dijadwalkan di Fase 2; seluruh interaksi sudah bisa diuji di mode 2D.
              </small>
            )}
          </div>
        </section>

        {/* Interactions in Current Zone */}
        <section className="fallback-section" aria-labelledby="fb-obj-heading">
          <h3 id="fb-obj-heading">Objek di {zone.navigationLabel}</h3>
          <ul className="dom-object-list">
            {interactions.map((item) => {
              const done = completedInteractions.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="dom-object-item"
                    onClick={() => onSelectInteraction(item.id)}
                  >
                    {item.citizenPortraitPath ? (
                      <img
                        src={item.citizenPortraitPath}
                        alt=""
                        className="citizen-list-thumb"
                      />
                    ) : (
                      <span className={`status-dot ${done ? 'is-done' : ''}`}>
                        <Icon name={done ? 'check' : 'sparkle'} size={16} />
                      </span>
                    )}
                    <span className="dom-object-meta">
                      <strong>{item.title}</strong>
                      <small>{done ? 'Sudah disapa' : item.citizenRole ?? 'Ketuk untuk menyapa'}</small>
                    </span>
                    <Icon name="next" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* All 6 Zones Switcher */}
        <section className="fallback-section" aria-labelledby="fb-zones-heading">
          <h3 id="fb-zones-heading">Pilih zona lain</h3>
          <ul className="zone-list">
            {SPIKE_MANIFEST.zones.map((z) => {
              const unlocked = isZoneUnlocked(z.id, completedInteractions);
              const active = z.id === currentZoneId;
              return (
                <li key={z.id}>
                  <button
                    type="button"
                    className={`zone-list-item ${active ? 'is-selected' : ''} ${!unlocked ? 'is-locked' : ''}`}
                    onClick={() => onSelectZone(z.id)}
                    aria-current={active ? 'location' : undefined}
                  >
                    <span className="zone-list-icon">
                      <Icon name={unlocked ? z.icon : 'lock'} size={18} />
                    </span>
                    <span className="zone-list-meta">
                      <strong>{z.navigationLabel}</strong>
                      <small>
                        {!unlocked
                          ? z.unlock?.lockedHint ?? 'Terkunci'
                          : active
                            ? 'Sedang dibuka'
                            : z.has3DScene
                              ? 'Tersedia (3D & 2D)'
                              : 'Tersedia (Mode 2D)'}
                      </small>
                    </span>
                    <Icon name={unlocked ? 'next' : 'lock'} size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Bottom Tab Bar for non-3D screens (docs/20 §4) */}
      <nav className="bottom-tab-bar" aria-label="Navigasi utama">
        <button type="button" className="tab-item is-active" onClick={() => onSelectZone('z0-pelataran')}>
          <Icon name="home" size={20} />
          <span>Pelataran</span>
        </button>
        <button type="button" className="tab-item" onClick={onOpenJournal}>
          <Icon name="book" size={20} />
          <span>Jurnal</span>
        </button>
        <button type="button" className="tab-item" onClick={onOpenMemories}>
          <Icon name="heart" size={20} />
          <span>Kenangan</span>
        </button>
        <button type="button" className="tab-item" onClick={onOpenSettings}>
          <Icon name="sliders" size={20} />
          <span>Pengaturan</span>
        </button>
      </nav>
    </main>
  );
}
