import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';

const PIN_LEN = 6;

export function UnlockPage() {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LEN).fill(''));
  const [showDigits, setShowDigits] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // If already unlocked within the 24h session window, go straight into /play/
  useEffect(() => {
    let active = true;
    fetch('/api/session', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { unlocked?: boolean } | null) => {
        if (active && data?.unlocked) {
          window.location.replace('/play/');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Focus first PIN box on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer when rate-limited (429)
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const id = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSec]);

  const submitPin = async (pinValue: string) => {
    if (submitting || cooldownSec > 0) return;
    if (!/^\d{6}$/.test(pinValue)) {
      setErrorMessage('Lengkapi 6 digit angka PIN terlebih dahulu.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinValue }),
      });

      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        retryAfterSeconds?: number;
      };

      if (res.ok && body.ok) {
        window.location.replace('/play/');
        return;
      }

      if (res.status === 429 && typeof body.retryAfterSeconds === 'number') {
        setCooldownSec(body.retryAfterSeconds);
      }
      setErrorMessage(body.error ?? 'PIN belum cocok. Coba periksa kembali.');
      setDigits(Array(PIN_LEN).fill(''));
      setShakeKey((k) => k + 1);
      window.setTimeout(() => inputRefs.current[0]?.focus(), 40);
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Support pasting all 6 digits or autofill into any box
    if (clean.length > 1) {
      const pasted = clean.slice(0, PIN_LEN).split('');
      const next = Array(PIN_LEN).fill('');
      pasted.forEach((ch, i) => {
        next[i] = ch;
      });
      setDigits(next);
      setErrorMessage(null);
      const focusIdx = Math.min(pasted.length, PIN_LEN - 1);
      inputRefs.current[focusIdx]?.focus();
      if (pasted.length === PIN_LEN) {
        void submitPin(next.join(''));
      }
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setErrorMessage(null);

    if (index < PIN_LEN - 1) {
      inputRefs.current[index + 1]?.focus();
    } else {
      const joined = next.join('');
      if (joined.length === PIN_LEN) {
        void submitPin(joined);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      e.preventDefault();
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < PIN_LEN - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      void submitPin(digits.join(''));
    }
  };

  const pinCode = digits.join('');

  return (
    <main className="unlock-screen">
      <img
        src="/assets/2d/skybox/z5-puncak-rahasia.jpg"
        alt=""
        width={1376}
        height={768}
        className="unlock-bg-art"
        aria-hidden="true"
      />
      <div className="unlock-bg-scrim" aria-hidden="true" />

      <section className="unlock-card" aria-labelledby="unlock-heading">
        <div className="unlock-card-top">
          <a href="/" className="unlock-back-link">
            <Icon name="back" size={16} />
            <span>Halaman depan</span>
          </a>
          <span className="unlock-badge">
            <Icon name="lock" size={14} />
            <span>Sesi 24 jam</span>
          </span>
        </div>

        <p className="eyebrow-note">Khusus untuk Najwa Asyifatuzakia (Kia)</p>
        <h1 id="unlock-heading" className="unlock-title">
          Masukkan PIN 6 digit
        </h1>
        <div className="editorial-rule" aria-hidden="true" />
        <p className="unlock-subtitle">
          Dunia di balik gerbang ini hanya terbuka untukmu. Masukkan 6 digit PIN untuk masuk ke
          Pelataran.
        </p>

        <form
          className="unlock-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submitPin(pinCode);
          }}
        >
          <div
            key={shakeKey}
            className={`pin-boxes ${shakeKey > 0 && errorMessage ? 'is-shaking' : ''}`}
            role="group"
            aria-label="Enam digit PIN"
          >
            {digits.map((val, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type={showDigits ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                maxLength={6}
                value={val}
                disabled={submitting || cooldownSec > 0}
                aria-label={`Digit PIN ke-${idx + 1}`}
                className={`pin-box ${val ? 'is-filled' : ''}`}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onFocus={(e) => e.currentTarget.select()}
              />
            ))}
          </div>

          <div className="unlock-options-row">
            <button
              type="button"
              className="quiet-inline-btn"
              onClick={() => setShowDigits((prev) => !prev)}
            >
              {showDigits ? 'Sembunyikan angka' : 'Tampilkan angka'}
            </button>
          </div>

          {errorMessage && (
            <p className="unlock-error" role="alert">
              {cooldownSec > 0
                ? `Terlalu banyak percobaan. Coba lagi dalam ${cooldownSec} detik.`
                : errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || cooldownSec > 0 || pinCode.length < PIN_LEN}
          >
            {submitting
              ? 'Memeriksa PIN...'
              : cooldownSec > 0
                ? `Tunggu ${cooldownSec} detik`
                : 'Buka gerbang dunia'}
          </button>
        </form>

        <p className="unlock-footnote">
          Setelah terbuka, perangkat ini tetap masuk selama 24 jam dan bisa dikunci kembali kapan
          saja dari menu Jeda.
        </p>
      </section>
    </main>
  );
}
