'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { VerifiableCredential } from '@/lib/vc/schema';
import { loadCredential } from '@/lib/storage/storage';
import { generateProof } from '@/lib/proof/prover';

export default function ProvePage() {
  const router = useRouter();
  const [vc, setVC] = useState<VerifiableCredential | null>(null);
  const [minAge, setMinAge] = useState('18');
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [stepMessage, setStepMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = loadCredential();
    if (!stored) {
      router.push('/');
      return;
    }
    setVC(stored);
  }, [router]);

  const minAgeNum = parseInt(minAge, 10);
  const isValid = !isNaN(minAgeNum) && minAgeNum >= 1 && minAgeNum <= 150;
  const wouldPass = vc ? vc.birth_year + minAgeNum <= currentYear : false;

  const handleGenerateProof = async () => {
    if (!vc || !isValid) return;

    setLoading(true);
    setError('');
    setStep(0);
    setStepMessage('');

    try {
      const result = await generateProof(
        vc,
        { min_age: minAgeNum, current_year: currentYear },
        (s, msg) => {
          setStep(s);
          setStepMessage(msg);
        }
      );

      // Store proof in sessionStorage
      sessionStorage.setItem('zk_proof', JSON.stringify(result));
      router.push('/proof');
    } catch (err) {
      setStep(0);
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate proof. Please try again.'
      );
      setLoading(false);
    }
  };

  if (!vc) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 pulse-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.2))',
              border: '1px solid rgba(16,185,129,0.25)',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
            Generate ZK Proof
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: '400px', margin: '0 auto' }}>
            Prove properties about your credential without revealing private data
          </p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          {/* Progress indicator */}
          {loading && (
            <div className="animate-fade-in-up" style={{ marginBottom: '24px' }}>
              <div className="progress-container">
                {['Loading', 'Initializing', 'Proving', 'Done'].map((label, i) => (
                  <div key={label} className="progress-segment">
                    <div
                      className="progress-bar"
                      style={{
                        background: step > i
                          ? 'linear-gradient(90deg, #10b981, #06b6d4)'
                          : 'rgba(255,255,255,0.08)',
                      }}
                    />
                    <span
                      className="progress-label"
                      style={{ color: step > i ? '#6ee7b7' : 'var(--color-text-muted)' }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', textAlign: 'center', margin: '8px 0 0' }}>
                {stepMessage}
              </p>
            </div>
          )}

          {/* Credential summary */}
          <div style={{
            padding: '14px 16px', marginBottom: '20px',
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#a5b4fc' }}>Using Credential</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', margin: 0, fontFamily: 'var(--font-geist-mono)' }}>
              ID: {vc.credential_id.slice(0, 16)}…
            </p>
          </div>

          {/* Proof Configuration */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Min Age */}
            <div>
              <label
                htmlFor="min_age"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}
              >
                Minimum Age to Prove
              </label>
              <input
                id="min_age"
                type="number"
                min="1"
                max="150"
                className="form-input"
                value={minAge}
                onChange={(e) => { setMinAge(e.target.value); setError(''); }}
                disabled={loading}
                placeholder="18"
              />
              {isValid && (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', marginTop: '6px' }}>
                  Prove you are at least <strong style={{ color: 'var(--color-text-secondary)' }}>{minAgeNum} years old</strong> without revealing your birth year
                </p>
              )}
            </div>

            {/* Current Year (read-only) */}
            <div>
              <label
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}
              >
                Current Year (public input)
              </label>
              <input
                type="text"
                className="form-input"
                value={currentYear}
                disabled
                style={{ opacity: 0.7 }}
              />
            </div>
          </div>

          {/* Preview */}
          {isValid && (
            <div
              className="animate-fade-in-up"
              style={{
                marginTop: '20px', padding: '14px 16px',
                background: wouldPass ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
                border: `1px solid ${wouldPass ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p style={{
                fontSize: '0.85rem', margin: 0,
                color: wouldPass ? '#6ee7b7' : '#fbbf24',
              }}>
                {wouldPass
                  ? `✓ The proof should succeed — birth year ${vc.birth_year} + ${minAgeNum} ≤ ${currentYear}`
                  : `⚠ The proof may fail — birth year ${vc.birth_year} + ${minAgeNum} > ${currentYear}`
                }
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div
              className="animate-fade-in-up"
              style={{
                marginTop: '16px', padding: '12px 16px',
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p style={{ color: '#fca5a5', fontSize: '0.85rem', margin: 0 }}>
                ⚠ {error}
              </p>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleGenerateProof}
            disabled={loading || !isValid}
            className="btn-success"
            style={{ marginTop: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            {loading ? (
              <>
                <span className="spinner" />
                {stepMessage || 'Preparing…'}
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                Generate ZK Proof
              </>
            )}
          </button>

          {/* Back link */}
          <button
            onClick={() => router.push('/credential')}
            disabled={loading}
            className="btn-secondary"
            style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Credential
          </button>
        </div>

        {/* Info pills */}
        <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {[
            { icon: '🧮', text: 'Client-Side Circuit' },
            { icon: '🔒', text: 'Birth Year Hidden' },
            { icon: '✅', text: 'EdDSA Verified' },
            { icon: '⚡', text: 'WASM Powered' },
          ].map((feature) => (
            <div key={feature.text} className="feature-pill">
              <span style={{ fontSize: '1.1rem' }}>{feature.icon}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)' }}>{feature.text}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
