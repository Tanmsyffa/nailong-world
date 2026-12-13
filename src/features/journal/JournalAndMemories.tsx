import { useRef } from 'react';
import { Icon } from '../../components/Icon';
import { getZoneById, SPIKE_MANIFEST } from '../../content/spike-manifest';
import { useGsapEntrance } from '../../motion/gsapReveal';
import { useDialogFocus } from '../../utils/useDialogFocus';

interface JournalScreenProps {
  completedInteractions: readonly string[];
  readJournalIds: readonly string[];
  reducedMotion: boolean;
  onMarkRead: (journalId: string) => void;
  onOpenMemories: () => void;
  onClose: () => void;
}

export function JournalScreen({
  completedInteractions,
  readJournalIds,
  reducedMotion,
  onMarkRead,
  onOpenMemories,
  onClose,
}: JournalScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);
  useDialogFocus(ref);

  const total = SPIKE_MANIFEST.journalEntries.length;
  const discoveredCount = SPIKE_MANIFEST.journalEntries.filter((entry) =>
    completedInteractions.includes(entry.unlockedByInteractionId),
  ).length;
  const pct = total > 0 ? Math.round((discoveredCount / total) * 100) : 0;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="screen-surface"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-title"
    >
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup jurnal">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1 id="journal-title">Jurnal perjalanan</h1>
          <p>Catatan penemuan di setiap zona</p>
        </div>
      </header>

      <div className="page-container narrow" data-motion="enter">
        <div className="journal-summary-bar">
          <div className="progress-row">
            <strong>Penemuan</strong>
            <span>
              {discoveredCount} dari {total} tercatat
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <ul className="journal-list">
          {SPIKE_MANIFEST.journalEntries.map((entry, idx) => {
            const discovered = completedInteractions.includes(entry.unlockedByInteractionId);
            const isRead = readJournalIds.includes(entry.id);
            const zone = getZoneById(entry.zoneId);
            const stateLabel = !discovered ? 'Belum terbuka' : isRead ? 'Sudah dibaca' : 'Baru dicatat';

            return (
              <li
                key={entry.id}
                className={`journal-item ${!discovered ? 'is-locked' : isRead ? 'is-read' : 'is-new'}`}
              >
                <div className="journal-item-head">
                  <span className="journal-item-meta">
                    <span className="journal-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span>{zone.navigationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className={!discovered ? 'meta-muted' : isRead ? 'meta-muted' : 'meta-accent'}>
                      {stateLabel}
                    </span>
                  </span>
                </div>
                <h3>{discovered ? entry.title : 'Catatan masih menunggu'}</h3>
                <p>
                  {discovered
                    ? entry.summary
                    : `Jelajahi ${zone.navigationLabel} untuk membuka catatan ini.`}
                </p>
                {discovered && !isRead && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm journal-read-btn"
                    onClick={() => onMarkRead(entry.id)}
                  >
                    <Icon name="check" size={15} />
                    Tandai sudah dibaca
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="page-footer-actions">
          <button type="button" className="btn btn-primary" onClick={onOpenMemories}>
            Buka Galeri Kenangan
            <Icon name="heart" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

interface MemoriesGalleryScreenProps {
  unlockedMemoryIds: readonly string[];
  reducedMotion: boolean;
  onSelectMemory: (memoryId: string) => void;
  onClose: () => void;
}

export function MemoriesGalleryScreen({
  unlockedMemoryIds,
  reducedMotion,
  onSelectMemory,
  onClose,
}: MemoriesGalleryScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion);
  useDialogFocus(ref);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="screen-surface"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
    >
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup galeri">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1 id="gallery-title">Galeri kenangan</h1>
          <p>Terbuka seiring kamu menjelajah (slot foto disiapkan untuk pemilik)</p>
        </div>
      </header>

      <div className="page-container" data-motion="enter">
        <div className="memory-grid">
          {SPIKE_MANIFEST.memories.map((mem, idx) => {
            const unlocked = unlockedMemoryIds.includes(mem.id);
            const zone = getZoneById(mem.zoneId);
            return (
              <button
                key={mem.id}
                type="button"
                className={`memory-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}
                disabled={!unlocked}
                onClick={() => onSelectMemory(mem.id)}
              >
                <div className="memory-thumb">
                  <Icon name={unlocked ? 'image' : 'lock'} size={24} />
                  <span>{unlocked ? 'Slot foto pemilik' : 'Belum terbuka'}</span>
                </div>
                <div className="memory-card-body">
                  <small className="memory-slot-tag">
                    {String(idx + 1).padStart(2, '0')} · {zone.navigationLabel} ·{' '}
                    {unlocked ? 'Terbuka' : 'Terkunci'}
                  </small>
                  <strong>{unlocked ? mem.title ?? mem.slotLabel : `Temukan di ${zone.navigationLabel}`}</strong>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface MemoryDetailScreenProps {
  memoryId: string;
  unlockedMemoryIds: readonly string[];
  reducedMotion: boolean;
  onSelectMemory: (memoryId: string) => void;
  onClose: () => void;
}

export function MemoryDetailScreen({
  memoryId,
  unlockedMemoryIds,
  reducedMotion,
  onSelectMemory,
  onClose,
}: MemoryDetailScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapEntrance(ref, reducedMotion, [memoryId]);
  useDialogFocus(ref);

  const unlockedList = SPIKE_MANIFEST.memories.filter((m) => unlockedMemoryIds.includes(m.id));
  const currentIndex = unlockedList.findIndex((m) => m.id === memoryId);
  const memory =
    SPIKE_MANIFEST.memories.find((m) => m.id === memoryId) ?? SPIKE_MANIFEST.memories[0];
  const prevMem = currentIndex > 0 ? unlockedList[currentIndex - 1] : null;
  const nextMem =
    currentIndex >= 0 && currentIndex < unlockedList.length - 1
      ? unlockedList[currentIndex + 1]
      : null;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="screen-surface"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mem-detail-title"
    >
      <header className="screen-header">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Kembali">
          <Icon name="back" size={20} />
        </button>
        <div>
          <h1 id="mem-detail-title">Detail kenangan</h1>
          <p>{memory.slotLabel}</p>
        </div>
      </header>

      <div className="page-container narrow" data-motion="enter">
        <div className="memory-hero-slot">
          {memory.imageUrl ? (
            <img src={memory.imageUrl} alt={memory.altText} />
          ) : (
            <div className="neutral-slot-banner tall">
              <Icon name="image" size={30} />
              <strong>Slot foto kenangan dari pemilik</strong>
              <small>Menunggu foto asli pilihanmu sebelum dirilis</small>
            </div>
          )}
        </div>

        <div className="memory-meta-list">
          <div className="meta-field">
            <small>Judul</small>
            <p>{memory.title ?? 'Belum diisi pemilik'}</p>
          </div>
          <div className="meta-field">
            <small>Tanggal (opsional)</small>
            <p>{memory.date ?? 'Belum diisi pemilik'}</p>
          </div>
          <div className="meta-field">
            <small>Cerita</small>
            <p>{memory.body ?? 'Belum diisi pemilik'}</p>
          </div>
        </div>

        <div className="detail-nav-row">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!prevMem}
            onClick={() => prevMem && onSelectMemory(prevMem.id)}
          >
            <Icon name="back" size={16} />
            Sebelumnya
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!nextMem}
            onClick={() => nextMem && onSelectMemory(nextMem.id)}
          >
            Berikutnya
            <Icon name="next" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
