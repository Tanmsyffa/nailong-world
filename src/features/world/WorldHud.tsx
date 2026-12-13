import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { InteractionManifestItem, ZoneManifestItem } from '../../content/types';
import { npcLivePositions, spikeTelemetry, worldInput } from '../../scene/controller/inputStore';
import { useDialogFocus } from '../../utils/useDialogFocus';
import { VirtualJoystick } from './VirtualJoystick';

interface WorldHudProps {
  zone: ZoneManifestItem;
  interactions: InteractionManifestItem[];
  completedIds: readonly string[];
  nearbyInteraction: InteractionManifestItem | null;
  journalUnreadCount: number;
  isStuck: boolean;
  inputDisabled: boolean;
  audioEnabled: boolean;
  photoMode: boolean;
  debugMode: boolean;
  showDiagnostics: boolean;
  contextLost: boolean;
  onActionPress: () => void;
  onCheerPress: () => void;
  onToggleAudio: () => void;
  onTogglePhotoMode: () => void;
  onSelectHotspotFromDom: (interactionId: string) => void;
  onOpenMap: () => void;
  onOpenJournal: () => void;
  onOpenPause: () => void;
  onRespawnSafe: () => void;
  onSwitchTo2D: () => void;
  onToggleDiagnostics: () => void;
  onSimulateLoadFailure: () => void;
}

export function WorldHud({
  zone,
  interactions,
  completedIds,
  nearbyInteraction,
  journalUnreadCount,
  isStuck,
  inputDisabled,
  audioEnabled,
  photoMode,
  debugMode,
  showDiagnostics,
  contextLost,
  onActionPress,
  onCheerPress,
  onToggleAudio,
  onTogglePhotoMode,
  onSelectHotspotFromDom,
  onOpenMap,
  onOpenJournal,
  onOpenPause,
  onRespawnSafe,
  onSwitchTo2D,
  onToggleDiagnostics,
  onSimulateLoadFailure,
}: WorldHudProps) {
  const [showDomObjects, setShowDomObjects] = useState(false);
  const [miniPos, setMiniPos] = useState({ x: 32, y: 32 });
  const [miniNpcs, setMiniNpcs] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const [diag, setDiag] = useState({ ...spikeTelemetry });
  const drawerRef = useRef<HTMLElement>(null);
  useDialogFocus(drawerRef, showDomObjects);

  useEffect(() => {
    if (!showDomObjects) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setShowDomObjects(false);
      }
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, [showDomObjects]);

  // Lightweight 6Hz minimap & debug telemetry poll (never touches 60fps render loop)
  useEffect(() => {
    if (photoMode) return;
    const id = window.setInterval(() => {
      const [minX, maxX, minZ, maxZ] = zone.playableBounds;
      const nx = (worldInput.playerX - minX) / (maxX - minX);
      const nz = (worldInput.playerZ - minZ) / (maxZ - minZ);
      setMiniPos({
        x: 10 + Math.max(0, Math.min(1, nx)) * 44,
        y: 10 + Math.max(0, Math.min(1, nz)) * 44,
      });
      setMiniNpcs(
        interactions.map((item) => {
          const live = npcLivePositions.get(item.id);
          const lx = live ? live.x : item.position[0];
          const lz = live ? live.z : item.position[2];
          return {
            id: item.id,
            x: 10 + Math.max(0, Math.min(1, (lx - minX) / (maxX - minX))) * 44,
            y: 10 + Math.max(0, Math.min(1, (lz - minZ) / (maxZ - minZ))) * 44,
          };
        }),
      );
      if (showDiagnostics) {
        setDiag({ ...spikeTelemetry });
      }
    }, 180);
    return () => window.clearInterval(id);
  }, [zone.playableBounds, interactions, showDiagnostics, photoMode]);

  // Clean unobstructed Photo Mode for taking screenshots with Nailong
  if (photoMode) {
    return (
      <div className="world-hud" aria-label="Mode foto">
        <div className="photo-mode-exit">
          <button type="button" className="icon-pill" onClick={onTogglePhotoMode}>
            <Icon name="close" size={16} />
            <span>Keluar mode foto</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="world-hud" aria-label="Kontrol dunia">
      {/* Top HUD bar */}
      <div className="hud-top">
        <button
          type="button"
          className="zone-chip"
          onClick={onOpenMap}
          aria-label={`Kamu di ${zone.navigationLabel}. Buka peta dunia.`}
        >
          <span className="zone-chip-icon">
            <Icon name="pin" size={16} strokeWidth={2} />
          </span>
          <span className="zone-chip-text">
            <small>Kamu di</small>
            <strong>{zone.navigationLabel}</strong>
          </span>
        </button>

        <div className="hud-top-actions">
          <button
            type="button"
            className="icon-pill"
            onClick={() => setShowDomObjects((prev) => !prev)}
            aria-expanded={showDomObjects}
            aria-label={`Daftar warga di zona ini (${interactions.length} warga)`}
            title="Daftar warga di zona ini"
          >
            <Icon name="users" size={18} />
            <span className="icon-pill-label">Warga</span>
            <span className="icon-pill-count">({interactions.length})</span>
          </button>

          <button
            type="button"
            className="round-btn"
            onClick={onOpenJournal}
            aria-label={`Buka jurnal penemuan (${journalUnreadCount} belum dibaca)`}
            title="Jurnal perjalanan"
          >
            <Icon name="book" size={20} />
            {journalUnreadCount > 0 && <span className="badge-count">{journalUnreadCount}</span>}
          </button>

          <button
            type="button"
            className={`round-btn ${audioEnabled ? 'is-active' : ''}`}
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
            title={audioEnabled ? 'Musik menyala' : 'Nyalakan musik'}
          >
            <Icon name={audioEnabled ? 'volume' : 'volumeOff'} size={20} />
          </button>

          <button
            type="button"
            className="round-btn hud-photo-desktop"
            onClick={onTogglePhotoMode}
            aria-label="Mode foto (sembunyikan tombol untuk mengambil gambar)"
            title="Mode foto"
          >
            <Icon name="camera" size={20} />
          </button>

          {debugMode && (
            <button
              type="button"
              className="round-btn"
              onClick={onToggleDiagnostics}
              aria-label="Tampilkan info performa"
              aria-pressed={showDiagnostics}
              title="Info performa"
            >
              <Icon name="info" size={20} />
            </button>
          )}

          <button
            type="button"
            className="round-btn"
            onClick={onOpenPause}
            aria-label="Jeda dan menu"
            title="Menu jeda"
          >
            <Icon name="pause" size={20} strokeWidth={2.1} />
          </button>
        </div>
      </div>

      {/* Mobile-only compact photo button tucked below top-left chip so top bar never overflows 360px */}
      <button
        type="button"
        className="round-btn hud-photo-mobile"
        onClick={onTogglePhotoMode}
        aria-label="Mode foto (sembunyikan tombol untuk mengambil gambar)"
        title="Mode foto"
      >
        <Icon name="camera" size={19} />
      </button>

      {/* Minimap (top right below buttons) */}
      <button
        type="button"
        className="hud-minimap"
        onClick={onOpenMap}
        aria-label="Peta mini. Ketuk untuk membuka Peta Dunia."
      >
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="30" fill="#F6EEDC" stroke="#E9E0DB" strokeWidth="2" />
          <circle cx="32" cy="32" r="22" fill="#DDE9DB" />
          {interactions.map((item) => {
            const liveDot = miniNpcs.find((n) => n.id === item.id);
            const [minX, maxX, minZ, maxZ] = zone.playableBounds;
            const ix = liveDot ? liveDot.x : 10 + ((item.position[0] - minX) / (maxX - minX)) * 44;
            const iz = liveDot ? liveDot.y : 10 + ((item.position[2] - minZ) / (maxZ - minZ)) * 44;
            const done = completedIds.includes(item.id);
            return (
              <circle
                key={item.id}
                cx={ix}
                cy={iz}
                r="3.2"
                fill={done ? '#6F9F73' : '#E8A8B8'}
                stroke="#342A3D"
                strokeWidth="1"
              />
            );
          })}
          <circle cx={miniPos.x} cy={miniPos.y} r="4.5" fill="#9A4A66" stroke="#fff" strokeWidth="1.8" />
        </svg>
      </button>

      {/* Equivalent DOM object list for accessibility & non-camera interaction */}
      {showDomObjects && (
        <aside
          ref={drawerRef}
          tabIndex={-1}
          className="dom-object-drawer"
          role="dialog"
          aria-label={`Warga di ${zone.navigationLabel}`}
        >
          <div className="dom-drawer-head">
            <strong>Warga di {zone.navigationLabel}</strong>
            <button
              type="button"
              className="text-close-btn"
              onClick={() => setShowDomObjects(false)}
              aria-label="Tutup daftar warga"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <p className="dom-drawer-sub">
            Semua warga Nailong dapat diajak bicara langsung dari sini tanpa harus berjalan.
          </p>
          <ul className="dom-object-list">
            {interactions.map((item) => {
              const done = completedIds.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="dom-object-item"
                    onClick={() => {
                      setShowDomObjects(false);
                      onSelectHotspotFromDom(item.id);
                    }}
                  >
                    {item.citizenPortraitPath ? (
                      <img
                        src={item.citizenPortraitPath}
                        alt=""
                        width={40}
                        height={40}
                        className="citizen-list-thumb"
                      />
                    ) : (
                      <span className={`status-dot ${done ? 'is-done' : ''}`} aria-hidden="true">
                        <Icon name={done ? 'check' : 'users'} size={15} />
                      </span>
                    )}
                    <span className="dom-object-meta">
                      <strong>{item.title}</strong>
                      <small>{done ? 'Sudah disapa' : item.citizenRole ?? 'Tersedia untuk disapa'}</small>
                    </span>
                    <Icon name="next" size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
          {zone.portals.length > 0 && (
            <div className="dom-portal-hint">
              <small>Jalur berjalan ke zona tetangga tersedia lewat gerbang kayu berbunga atau Peta Dunia.</small>
            </div>
          )}
        </aside>
      )}

      {/* Developer Telemetry Drawer (strictly gated behind ?debug=1) */}
      {debugMode && showDiagnostics && (
        <aside className="diag-panel" aria-label="Info performa">
          <div className="diag-head">
            <strong>Info performa</strong>
            <button type="button" className="text-close-btn" onClick={onToggleDiagnostics} aria-label="Tutup info performa">
              <Icon name="close" size={16} />
            </button>
          </div>
          <dl className="diag-grid">
            <div><dt>FPS</dt><dd>{diag.fps}</dd></div>
            <div><dt>p95 frame</dt><dd>{diag.p95FrameMs} ms</dd></div>
            <div><dt>Draw calls</dt><dd>{diag.drawCalls}</dd></div>
            <div><dt>Geometries</dt><dd>{diag.geometries}</dd></div>
            <div><dt>Textures</dt><dd>{diag.textures}</dd></div>
            <div><dt>JS Heap</dt><dd>{diag.jsHeapMb !== null ? `${diag.jsHeapMb} MB` : 'N/A'}</dd></div>
            <div><dt>Muat zona</dt><dd>{diag.lastZoneLoadMs} ms</dd></div>
            <div><dt>Pindah zona</dt><dd>{diag.zoneTransitionsCount}×</dd></div>
          </dl>
          <div className="diag-actions">
            <button type="button" className="btn-mini" onClick={onSimulateLoadFailure}>
              Simulasi gagal muat
            </button>
            <button type="button" className="btn-mini" onClick={onSwitchTo2D}>
              Beralih ke Mode 2D
            </button>
          </div>
        </aside>
      )}

      {/* Context Lost recoverable banner */}
      {contextLost && (
        <div className="hud-alert" role="alert">
          <p>Konteks WebGL 3D terputus sementara. Progres sesimu tetap aman.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onSwitchTo2D}>
            Lanjut di Mode Ringan 2D
          </button>
        </div>
      )}

      {/* Anti-stuck safe respawn banner */}
      {isStuck && (
        <div className="hud-stuck-bar" role="status">
          <span>Terlihat terhalang?</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRespawnSafe}>
            <Icon name="refresh" size={16} />
            Kembali ke titik aman
          </button>
        </div>
      )}

      {/* Proximity Prompt when near a citizen */}
      {nearbyInteraction && (
        <div className="proximity-prompt" role="status" aria-live="polite">
          {nearbyInteraction.citizenPortraitPath ? (
            <img
              src={nearbyInteraction.citizenPortraitPath}
              alt=""
              width={40}
              height={40}
              className="citizen-list-thumb"
            />
          ) : (
            <span className="prompt-icon" aria-hidden="true">
              <Icon name="hand" size={20} strokeWidth={2} />
            </span>
          )}
          <div>
            <strong>{nearbyInteraction.title}</strong>
            <small>Ketuk tombol Buka atau tekan E untuk menyapa</small>
          </div>
        </div>
      )}

      {/* Bottom Controls: Virtual Joystick + Desktop KeyHints + Cheer + Map + Action */}
      <div className="hud-bottom">
        <div className="hud-bottom-left">
          <VirtualJoystick disabled={inputDisabled} />
          <div className="desktop-key-hints" aria-hidden="true">
            <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Jalan</span>
            <span><kbd>E</kbd> Sapa</span>
            <span><kbd>Space</kbd> Lompat</span>
            <span><kbd>M</kbd> Peta</span>
            <span><kbd>J</kbd> Jurnal</span>
            <span><kbd>Esc</kbd> Jeda</span>
          </div>
        </div>

        <div className="hud-bottom-right">
          <button
            type="button"
            className="round-btn map-shortcut-btn"
            onClick={onCheerPress}
            aria-label="Lompat ceria dan sapa"
            title="Lompat ceria (Space)"
          >
            <Icon name="heart" size={20} />
          </button>

          <button
            type="button"
            className="round-btn map-shortcut-btn"
            onClick={onOpenMap}
            aria-label="Buka Peta Dunia"
            title="Peta Dunia (M)"
          >
            <Icon name="map" size={20} />
          </button>

          <button
            type="button"
            className={`action-btn ${nearbyInteraction ? 'has-target' : ''}`}
            disabled={!nearbyInteraction}
            onClick={onActionPress}
            aria-label={
              nearbyInteraction
                ? `Buka ${nearbyInteraction.title}`
                : 'Dekati warga untuk menyapa'
            }
          >
            <Icon name="hand" size={26} strokeWidth={1.9} />
            <small>{nearbyInteraction ? 'Buka' : 'Dekati'}</small>
          </button>
        </div>
      </div>
    </div>
  );
}
