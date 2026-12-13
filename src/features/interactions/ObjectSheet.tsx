import { useRef } from 'react';
import { Icon } from '../../components/Icon';
import type { InteractionManifestItem } from '../../content/types';
import { useGsapEntrance } from '../../motion/gsapReveal';
import { useDialogFocus } from '../../utils/useDialogFocus';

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
  useDialogFocus(ref);

  const metaParts = [
    interaction.citizenRole ?? 'Warga Wonder World',
    alreadyCompleted ? 'Sudah disapa' : 'Baru ditemui',
  ];

  return (
    <div
      ref={ref}
      tabIndex={-1}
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

        <div className="sheet-citizen-header">
          {interaction.citizenPortraitPath ? (
            <img
              src={interaction.citizenPortraitPath}
              alt={`Potret ${interaction.title}`}
              width={84}
              height={84}
              className="citizen-portrait-compact"
            />
          ) : (
            <span className="citizen-avatar-compact" aria-hidden="true">
              <Icon name="heart" size={24} />
            </span>
          )}
          <div className="sheet-citizen-heading">
            <p className="sheet-citizen-meta">{metaParts.join(' · ')}</p>
            <h2 id="obj-sheet-title" className="section-title">
              {interaction.title}
            </h2>
          </div>
        </div>

        <p className="sheet-citizen-quote">{interaction.summary}</p>

        <div className="button-stack">
          <button type="button" className="btn btn-primary btn-block" onClick={onConfirm}>
            {interaction.action === 'unlock-memory'
              ? 'Buka kenangan'
              : interaction.action === 'unlock-journal-entry'
                ? 'Catat di jurnal'
                : 'Lanjut jalan'}
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
