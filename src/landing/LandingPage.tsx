import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import {
  LANDING_CITIZENS,
  LANDING_JOURNEY_STEPS,
  LANDING_MAP_PATHS,
  LANDING_ZONES,
} from './landingData';

export function LandingPage() {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(LANDING_ZONES[0].id);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/session', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { unlocked?: boolean } | null) => {
        if (active && data?.unlocked) {
          setUnlocked(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior, block: 'start' });
    }
  };

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const selectedZone =
    LANDING_ZONES.find((z) => z.id === selectedZoneId) ?? LANDING_ZONES[0];
  const zoneMap = new Map(LANDING_ZONES.map((z) => [z.id, z]));
  const primaryHref = unlocked ? '/play/' : '/unlock/';
  const primaryLabel = unlocked ? 'Lanjutkan ke dunia' : 'Masuk dengan PIN';
  const compactNavLabel = unlocked ? 'Lanjutkan' : 'Masuk PIN';

  return (
    <div className="landing-page">
      {/* Top navigation */}
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <button
            type="button"
            className="landing-brand"
            onClick={() => scrollToSection('top')}
          >
            <span className="landing-brand-dot" aria-hidden="true" />
            <span>Nailong&apos;s Wonder World</span>
          </button>

          <nav className="landing-nav" aria-label="Navigasi halaman">
            <button type="button" onClick={() => scrollToSection('alur')}>
              Alur
            </button>
            <button type="button" onClick={() => scrollToSection('peta')}>
              Peta &amp; Zona
            </button>
            <button type="button" onClick={() => scrollToSection('warga')}>
              Warga
            </button>
            <button type="button" onClick={() => scrollToSection('cara-main')}>
              Cara Main
            </button>
          </nav>

          <a href={primaryHref} className="btn btn-primary btn-sm landing-nav-cta">
            <Icon name={unlocked ? 'sparkle' : 'lock'} size={15} />
            <span className="nav-cta-full">{primaryLabel}</span>
            <span className="nav-cta-compact">{compactNavLabel}</span>
          </a>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="landing-hero">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <p className="eyebrow-note">17 Mei 2027 · Untuk Najwa Asyifatuzakia (Kia)</p>
              <h1 className="landing-display-title">
                Ruang kecil berbentuk dunia untuk satu nama.
              </h1>
              <p className="landing-lead">
                <strong>Nailong&apos;s Wonder World</strong> adalah hadiah ulang tahun interaktif
                berbasis web berisi enam zona 3D, sembilan belas warga Nailong yang hidup,
                catatan perjalanan, dan kejutan penutup di atas bukit yang dibuat khusus untuk Kia.
              </p>

              <div className="landing-hero-actions">
                <a href={primaryHref} className="btn btn-primary">
                  <Icon name={unlocked ? 'sparkle' : 'lock'} size={17} />
                  <span>{primaryLabel}</span>
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => scrollToSection('peta')}
                >
                  <Icon name="map" size={17} />
                  <span>Lihat peta &amp; galeri</span>
                </button>
              </div>

              <div className="landing-trust-note">
                <Icon name="lock" size={15} />
                <span>
                  Halaman depan ini terbuka untuk dilihat. Dunia di dalamnya dilindungi PIN 6
                  digit yang hanya berlaku selama 24 jam per sesi.
                </span>
              </div>
            </div>

            <figure className="landing-hero-media">
              <div className="landing-hero-photo-frame">
                <img
                  src="/assets/2d/cover-wonder-world.jpg"
                  alt="Ilustrasi sampul Nailong's Wonder World saat sore hari"
                  className="landing-hero-img"
                />
              </div>
              <figcaption className="landing-hero-caption">
                <span>6 Zona 3D &amp; 2D</span>
                <span>19 Warga Nailong</span>
                <span>HP, Tablet, &amp; Komputer</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Journey Flow */}
        <section id="alur" className="landing-section">
          <div className="landing-container">
            <header className="landing-section-head">
              <p className="eyebrow-note">Alur perjalanan</p>
              <h2 className="landing-section-title">
                Bagaimana perjalanan di dalam dunia ini berjalan
              </h2>
              <p className="landing-section-lead">
                Tidak ada skor, tidak ada batas waktu, dan tidak perlu terburu-buru. Semua bagian
                dirancang agar Kia bisa berjalan santai mengikuti rasa ingin tahunya sendiri.
              </p>
            </header>

            <ol className="landing-flow-grid">
              {LANDING_JOURNEY_STEPS.map((item) => (
                <li key={item.step} className="landing-flow-card">
                  <span className="landing-step-num" aria-hidden="true">
                    {item.step}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Interactive World Map + 6 Zone Photo Gallery */}
        <section id="peta" className="landing-section landing-section-tinted">
          <div className="landing-container">
            <header className="landing-section-head">
              <p className="eyebrow-note">Peta &amp; potret lokasi</p>
              <h2 className="landing-section-title">Enam zona yang saling terhubung</h2>
              <p className="landing-section-lead">
                Ketuk titik mana saja pada peta di bawah untuk melihat suasana tiap zona. Lima
                zona pertama bebas dijelajahi sejak awal, sementara Puncak Rahasia terbuka seiring
                perjalanan.
              </p>
            </header>

            <div className="landing-map-layout">
              {/* Interactive SVG Map */}
              <div className="landing-map-card">
                <svg
                  viewBox="0 0 400 265"
                  className="landing-map-svg"
                  role="img"
                  aria-label="Peta interaktif enam zona Nailong's Wonder World"
                >
                  <rect width="400" height="265" rx="18" fill="#FBF5EC" />
                  <ellipse cx="200" cy="145" rx="172" ry="104" fill="#EEF4E8" />
                  <ellipse cx="202" cy="108" rx="44" ry="24" fill="#DCECF6" opacity="0.88" />

                  {/* Compass mark */}
                  <g transform="translate(362, 34)" opacity="0.65">
                    <circle cx="0" cy="0" r="14" fill="#FFFDF9" stroke="#D8C9BC" strokeWidth="1" />
                    <path d="M0 -8 L3 0 L0 8 L-3 0 Z" fill="#9A4A66" />
                    <text x="0" y="-17" textAnchor="middle" fontSize="8" fontWeight="700" fill="#706179">
                      U
                    </text>
                  </g>

                  {/* Paths */}
                  {LANDING_MAP_PATHS.map(([fromId, toId]) => {
                    const a = zoneMap.get(fromId);
                    const b = zoneMap.get(toId);
                    if (!a || !b) return null;
                    const isSecretPath =
                      a.lockedInitially || b.lockedInitially;
                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={a.mapCoords[0]}
                        y1={a.mapCoords[1]}
                        x2={b.mapCoords[0]}
                        y2={b.mapCoords[1]}
                        stroke={isSecretPath ? '#C792A4' : '#C9BBAE'}
                        strokeWidth={isSecretPath ? 2.2 : 2.6}
                        strokeDasharray={isSecretPath ? '5 4' : undefined}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Clickable Zone Nodes */}
                  {LANDING_ZONES.map((z) => {
                    const isSelected = z.id === selectedZone.id;
                    const [cx, cy] = z.mapCoords;
                    return (
                      <g
                        key={z.id}
                        className="landing-map-node"
                        onClick={() => setSelectedZoneId(z.id)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Lihat zona ${z.name}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedZoneId(z.id);
                          }
                        }}
                      >
                        {isSelected && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r="20"
                            fill="#9A4A66"
                            opacity="0.16"
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 13 : 10.5}
                          fill={isSelected ? '#9A4A66' : z.lockedInitially ? '#F4E5B2' : '#FFFDF9'}
                          stroke="#9A4A66"
                          strokeWidth={isSelected ? 2.6 : 1.8}
                        />
                        <text
                          x={cx}
                          y={cy + 25}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight={isSelected ? '700' : '600'}
                          fill="#342A3D"
                        >
                          {z.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Selected Zone Photo Spotlight */}
              <article className="landing-zone-spotlight">
                <div className="landing-spotlight-photo-wrap">
                  <img
                    src={selectedZone.photo}
                    alt={selectedZone.photoAlt}
                    width={1376}
                    height={768}
                    className="landing-spotlight-photo"
                  />
                  <span className="landing-photo-badge">{selectedZone.order}</span>
                </div>
                <div className="landing-spotlight-body">
                  <p className="eyebrow-note">{selectedZone.tag}</p>
                  <h3>{selectedZone.name}</h3>
                  <p>{selectedZone.description}</p>
                </div>
              </article>
            </div>

            {/* 6-Zone Panorama Photo Strip */}
            <div className="landing-zone-gallery" aria-label="Galeri foto enam zona">
              {LANDING_ZONES.map((z) => {
                const active = z.id === selectedZone.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    className={`landing-gallery-thumb ${active ? 'is-active' : ''}`}
                    onClick={() => setSelectedZoneId(z.id)}
                    aria-pressed={active}
                  >
                    <span className="landing-thumb-photo-frame">
                      <img
                        src={z.photo}
                        alt={z.photoAlt}
                        loading="lazy"
                      />
                    </span>
                    <span className="landing-thumb-meta">
                      <small>{z.order}</small>
                      <strong>{z.name}</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Nailong Citizens Photo Showcase */}
        <section id="warga" className="landing-section">
          <div className="landing-container">
            <header className="landing-section-head">
              <p className="eyebrow-note">Warga dunia</p>
              <h2 className="landing-section-title">Sembilan belas warga Nailong yang hidup</h2>
              <p className="landing-section-lead">
                Bukan sekadar pajangan. Setiap Nailong punya peran, kebiasaan berjalan, reaksi saat
                didekati, dan obrolan kecil dengan tetangganya. Berikut enam di antaranya yang bisa
                kamu temui di dalam.
              </p>
            </header>

            <div className="landing-citizen-grid">
              {LANDING_CITIZENS.map((c) => (
                <article key={c.name} className="landing-citizen-card">
                  <div className="landing-citizen-photo-wrap">
                    <img
                      src={c.photo}
                      alt={`${c.name}, ${c.role}`}
                      loading="lazy"
                      width={512}
                      height={512}
                    />
                  </div>
                  <div className="landing-citizen-body">
                    <small>{c.zone}</small>
                    <h3>{c.name}</h3>
                    <p>{c.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Controls & Accessibility */}
        <section id="cara-main" className="landing-section landing-section-tinted">
          <div className="landing-container">
            <header className="landing-section-head">
              <p className="eyebrow-note">Cara bermain</p>
              <h2 className="landing-section-title">Nyaman dibuka dari perangkat apa saja</h2>
            </header>

            <div className="landing-guide-grid">
              <article className="landing-guide-card">
                <span className="landing-guide-icon">
                  <Icon name="hand" size={20} />
                </span>
                <h3>Ponsel &amp; Tablet</h3>
                <p>
                  Geser joystick sentuh di kiri bawah untuk berjalan, lalu ketuk tombol Buka saat
                  mendekati warga Nailong, atau pilih langsung dari daftar Warga di kanan atas.
                </p>
              </article>

              <article className="landing-guide-card">
                <span className="landing-guide-icon">
                  <Icon name="grid" size={20} />
                </span>
                <h3>Komputer / Laptop</h3>
                <p>
                  Gunakan <kbd className="inline-kbd">W</kbd> <kbd className="inline-kbd">A</kbd>{' '}
                  <kbd className="inline-kbd">S</kbd> <kbd className="inline-kbd">D</kbd> atau
                  panah untuk berjalan, <kbd className="inline-kbd">E</kbd> untuk menyapa,{' '}
                  <kbd className="inline-kbd">Space</kbd> melompat,{' '}
                  <kbd className="inline-kbd">M</kbd> peta, dan <kbd className="inline-kbd">J</kbd>{' '}
                  jurnal.
                </p>
              </article>

              <article className="landing-guide-card">
                <span className="landing-guide-icon">
                  <Icon name="sliders" size={20} />
                </span>
                <h3>Mode Ringan 2D &amp; Fitur Nyaman</h3>
                <p>
                  Tersedia mode ringan 2D setara bila perangkat tidak mendukung 3D, mode foto tanpa
                  tombol, musik kotak musik opsional, serta simpan progres otomatis saat refresh.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="landing-cta-band">
          <div className="landing-container landing-cta-card">
            <p className="eyebrow-note">Siap masuk?</p>
            <h2 className="landing-section-title">
              Ada satu tempat tenang yang menunggu Kia di atas bukit.
            </h2>
            <p className="landing-section-lead">
              Masukkan PIN 6 digit untuk membuka gerbang menuju Pelataran dan seluruh dunia
              Nailong.
            </p>
            <a href={primaryHref} className="btn btn-primary">
              <Icon name={unlocked ? 'sparkle' : 'lock'} size={17} />
              <span>{primaryLabel}</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <span>Nailong&apos;s Wonder World · Dibuat khusus untuk Najwa Asyifatuzakia (Kia)</span>
          <span>Akses permainan dilindungi PIN 6 digit (sesi 24 jam)</span>
        </div>
      </footer>
    </div>
  );
}
