import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { isZoneUnlocked, SPIKE_MANIFEST } from '../../content/spike-manifest';
import type { ZoneId } from '../../content/types';
import { useGsapEntrance } from '../../motion/gsapReveal';
import { useDialogFocus } from '../../utils/useDialogFocus';

interface WorldMapModalProps {
  currentZoneId: ZoneId;
  visitedZones: readonly ZoneId[];
  completedInteractions: readonly string[];
  reducedMotion: boolean;
  onTravel: (zoneId: ZoneId) => void;
  onClose: () => void;
}

export function WorldMapModal({
  currentZoneId,
  visitedZones,
  completedInteractions,
  reducedMotion,
  onTravel,
  onClose,
}: WorldMapModalProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>(currentZoneId);
  const wrapRef = useRef<HTMLDivElement>(null);
  useGsapEntrance(wrapRef, reducedMotion);
  useDialogFocus(wrapRef);

  const selectedZone =
    SPIKE_MANIFEST.zones.find((z) => z.id === selectedZoneId) ?? SPIKE_MANIFEST.zones[0];
  const selectedUnlocked = isZoneUnlocked(selectedZone.id, completedInteractions);
  const visitedCount = visitedZones.length;

  return (
    <div
      ref={wrapRef}
      tabIndex={-1}
      className="screen-surface map-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-title"
    >
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup peta dunia">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1 id="map-title">Peta dunia</h1>
          <p>
            {visitedCount} dari {SPIKE_MANIFEST.zones.length} zona sudah kamu kunjungi
          </p>
        </div>
      </header>

      <div className="map-layout" data-motion="enter">
        <div className="map-canvas-card">
          <svg
            viewBox="0 0 400 340"
            className="world-map-svg"
            role="img"
            aria-label="Diagram peta enam zona Nailong's Wonder World"
          >
            <rect width="400" height="340" fill="#F8F1E5" />
            {/* Soft watercolor sea & island silhouette */}
            <path
              d="M40 150C20 90 70 40 130 50 170 8 250 6 290 40 350 40 392 100 372 160 392 230 350 300 290 306 240 332 160 330 120 304 60 304 30 240 40 150Z"
              fill="#E5EDE1"
              stroke="#BFCFBA"
              strokeWidth="2"
            />
            {/* Summit contour & ridges around Puncak Rahasia */}
            <path
              d="M150 62Q204 16 258 62Q232 82 204 76Q176 82 150 62Z"
              fill="#EFE6D8"
              stroke="#D3C4B0"
              strokeWidth="1.5"
            />
            {/* Cloud-lake bay */}
            <path
              d="M60 92C80 66 130 70 142 98 150 124 118 142 88 138 62 132 48 112 60 92Z"
              fill="#DCE6EE"
              stroke="#BCCBD8"
              strokeWidth="2"
            />
            {/* Storybook illustrated map vignettes: pine clusters, flower dots, & compass rose */}
            <g fill="#B6CBB1" opacity="0.85">
              <path d="M276 238l7-14 7 14zM290 226l6-12 6 12zM330 236l6-12 6 12z" />
              <path d="M62 216l5-10 5 10zM122 268l5-10 5 10z" />
            </g>
            <g fill="#E8A8B8" opacity="0.75">
              <circle cx="72" cy="256" r="3" />
              <circle cx="114" cy="222" r="2.6" />
              <circle cx="80" cy="218" r="2.2" />
            </g>
            <g transform="translate(356 44)" stroke="#8B7E91" strokeWidth="1.3" fill="none">
              <circle r="15" opacity="0.45" />
              <path d="M0-11L3 0 0 11-3 0Z" fill="#9A4A66" stroke="none" />
              <path d="M-11 0L0-2.5 11 0 0 2.5Z" fill="#C9BFA8" stroke="none" />
              <text y="-18" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6B6173" stroke="none">U</text>
            </g>
            {/* Connecting trails */}
            <g fill="none" stroke="#B6A58A" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round">
              <path d="M200 192C170 205 130 222 92 240" />
              <path d="M200 192C170 160 130 130 100 104" />
              <path d="M200 192C240 210 280 236 306 252" />
              <path d="M200 192C250 170 290 140 308 108" />
              <path d="M200 192C196 130 202 90 204 42" stroke="#C7B9A0" />
            </g>

            {SPIKE_MANIFEST.zones.map((z, idx) => {
              const unlocked = isZoneUnlocked(z.id, completedInteractions);
              const isCurrent = z.id === currentZoneId;
              const isSelected = z.id === selectedZoneId;
              const isVisited = visitedZones.includes(z.id);

              const fill = !unlocked
                ? '#EFE8DE'
                : isCurrent
                  ? '#F4E5B2'
                  : isVisited
                    ? '#FFFDF9'
                    : '#F2ECE4';
              const stroke = !unlocked ? '#8C8394' : isSelected || isCurrent ? '#9A4A66' : '#342A3D';

              return (
                <g
                  key={z.id}
                  transform={`translate(${z.mapCoords[0]} ${z.mapCoords[1]})`}
                  className="map-node"
                  onClick={() => setSelectedZoneId(z.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    r={isSelected ? 28 : 25}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected || isCurrent ? 3 : 2}
                    strokeDasharray={!unlocked ? '4 4' : undefined}
                  />
                  <text
                    y="45"
                    textAnchor="middle"
                    fontFamily="Fraunces, Georgia, serif"
                    fontWeight="600"
                    fontSize="12.5"
                    fill={!unlocked ? '#6B6173' : '#342A3D'}
                  >
                    {z.navigationLabel}
                  </text>
                  {isCurrent && (
                    <>
                      <path
                        d="M0-42c-7 0-12 5-12 12 0 8 12 18 12 18s12-10 12-18c0-7-5-12-12-12z"
                        fill="#9A4A66"
                        transform="translate(0 -6)"
                      />
                      <circle cy="-36" r="4" fill="#fff" />
                    </>
                  )}
                  {!unlocked && (
                    <text
                      y="5"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#6B6173"
                      fontFamily="Nunito Sans, sans-serif"
                    >
                      Terkunci
                    </text>
                  )}
                  {unlocked && (
                    <text
                      y="5"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#342A3D"
                      fontFamily="Fraunces, Georgia, serif"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="map-legend">
            <span><Icon name="pin" size={15} /> Posisimu</span>
            <span><span className="legend-dot" aria-hidden="true" /> Terbuka</span>
            <span><Icon name="lock" size={15} /> Terkunci</span>
          </div>
        </div>

        {/* Zone list & selected zone detail (DOM equivalent + desktop split layout d3-world-map) */}
        <div className="map-sidebar">
          <ul className="zone-list" aria-label="Daftar zona dunia">
            {SPIKE_MANIFEST.zones.map((z) => {
              const unlocked = isZoneUnlocked(z.id, completedInteractions);
              const isCurrent = z.id === currentZoneId;
              const isSelected = z.id === selectedZoneId;
              const doneInZone = z.interactionIds.filter((id) =>
                completedInteractions.includes(id),
              ).length;
              return (
                <li key={z.id}>
                  <button
                    type="button"
                    className={`zone-list-item ${isSelected ? 'is-selected' : ''} ${!unlocked ? 'is-locked' : ''}`}
                    onClick={() => setSelectedZoneId(z.id)}
                    aria-current={isCurrent ? 'location' : undefined}
                  >
                    <span className="zone-list-icon">
                      <Icon name={unlocked ? z.icon : 'lock'} size={18} />
                    </span>
                    <span className="zone-list-meta">
                      <strong>{z.navigationLabel}</strong>
                      <small>
                        {!unlocked
                          ? 'Belum terbuka'
                          : isCurrent
                            ? `Sedang di sini · ${doneInZone}/${z.interactionIds.length} disapa`
                            : `${doneInZone}/${z.interactionIds.length} warga disapa`}
                      </small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="map-action-card">
            <h2>{selectedZone.navigationLabel}</h2>
            <p>{selectedUnlocked ? selectedZone.subtitle : selectedZone.unlock?.lockedHint}</p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!selectedUnlocked}
              onClick={() => onTravel(selectedZone.id)}
            >
              {selectedZone.id === currentZoneId
                ? 'Kembali ke zona ini'
                : selectedUnlocked
                  ? `Pergi ke ${selectedZone.navigationLabel}`
                  : 'Zona masih terkunci'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
