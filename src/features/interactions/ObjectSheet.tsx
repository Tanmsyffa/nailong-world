import { useRef } from 'react';
import { Icon } from '../../components/Icon';
import type { InteractionManifestItem } from '../../content/types';
import { useGsapEntrance } from '../../motion/gsapReveal';

interface ObjectSheetProps {
  interaction: InteractionManifestItem;
  alreadyCompleted: boolean;
  reducedMotion: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ObjectSheet({
  interaction,
  alreadyCompleted,
  reducedMotion,
  onConfirm,
  onClose,
}: ObjectSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);

  return (
    <div
      ref={ref}
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="obj-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bottom-sheet" data-motion="enter">
        <div className="sheet-grab" aria-hidden="true" />
        {interaction.citizenPortraitPath ? (
          <div className="citizen-portrait-frame">
            <img
              src={interaction.citizenPortraitPath}
              alt={`Potret ${interaction.title}`}
              className="citizen-portrait-img"
            />
            <span className="citizen-role-pill">{interaction.citizenRole ?? 'Warga Wonder World'}</span>
          </div>
        ) : (
          <div className="neutral-slot-banner">
            <Icon name="sparkle" size={24} />
            <strong>{interaction.citizenRole ?? 'Warga Wonder World'}</strong>
            <small>Dialog personal/foto dapat disesuaikan oleh pemilik project</small>
          </div>
        )}

        <div className="sheet-status-row">
          <span className={`status-badge ${alreadyCompleted ? 'is-read' : 'is-new'}`}>
            <Icon name={alreadyCompleted ? 'check' : 'sparkle'} size={14} />
            {alreadyCompleted ? 'Sudah disapa' : 'Warga baru'}
          </span>
        </div>

        <h2 id="obj-sheet-title" className="section-title">
          {interaction.title}
        </h2>
        <p className="lead-text">{interaction.summary}</p>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onConfirm}>
            {interaction.action === 'unlock-memory'
              ? 'Lihat slot kenangan'
              : interaction.action === 'unlock-journal-entry'
                ? 'Catat ke jurnal'
                : 'Sapa & lanjut jelajah'}
            <Icon name="arrow" size={18} />
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
