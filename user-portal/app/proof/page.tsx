'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface ProofData {
  proof: string;
  publicInputs: {
    min_age: number;
    current_year: number;
  };
  generatedAt: number;
  verified: boolean;
}

export default function ProofResultPage() {
  const router = useRouter();
  const [proofData, setProofData] = useState<ProofData | null>(null);
  const [copied, setCopied] = useState(false);
  const [showFullProof, setShowFullProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('zk_proof');
    if (!stored) {
      router.push('/');
      return;
    }
    setProofData(JSON.parse(stored));
  }, [router]);

  const downloadProof = () => {
    if (!proofData) return;
    const blob = new Blob([JSON.stringify(proofData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zk-proof-${proofData.generatedAt}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    if (!proofData) return;
    await navigator.clipboard.writeText(JSON.stringify(proofData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitToVerifier = async () => {
    if (!proofData) return;
    setSubmitting(true);
    setSubmitResult(null);

    try {
      const formattedProof = proofData.proof.startsWith('0x')
        ? proofData.proof
        : `0x${proofData.proof}`;

      const toBytes32Hex = (num: number) => `0x${num.toString(16).padStart(64, '0')}`;
      const formattedPublicInputs = [
        toBytes32Hex(proofData.publicInputs.min_age),
        toBytes32Hex(proofData.publicInputs.current_year)
      ];

      const verifierUrl = process.env.NEXT_PUBLIC_VERIFIER_URL || 'http://localhost:3002';

      const response = await fetch(`${verifierUrl}/api/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proof: formattedProof,
          publicInputs: formattedPublicInputs
        }),
      });
      const data = await response.json();
      setSubmitResult({
        success: response.ok && data.valid,
        message: data.message || (response.ok ? 'Proof verified on-chain!' : 'Verification failed'),
      });
    } catch (err) {
      console.error(err);
      setSubmitResult({ success: false, message: 'Failed to connect to verifier backend' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!proofData) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </main>
    );
  }

  const truncatedProof = proofData.proof.slice(0, 128) + '…';

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Success Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div
            className="scale-in"
            style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
              background: proofData.verified
                ? 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.2))'
                : 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(239,68,68,0.2))',
              border: `1px solid ${proofData.verified ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {proofData.verified ? (
              <svg className="check-icon" width="32" height="32" viewBox="0 0 24 24" fill="none"
                stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            )}
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
            {proofData.verified ? 'Proof Generated!' : 'Proof Generated (Unverified)'}
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            {proofData.verified
              ? 'Your zero-knowledge proof has been generated and self-verified'
              : 'Proof was generated but self-verification failed'}
          </p>
        </div>

        {/* Proof Card */}
        <div className="glass-card animate-fade-in-up" style={{ padding: '28px', marginBottom: '16px', animationDelay: '0.15s' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
                ZK Proof
              </span>
            </div>
            <span className={`badge ${proofData.verified ? 'badge-success' : 'badge-warning'}`}>
              {proofData.verified ? 'Verified ✓' : 'Unverified'}
            </span>
          </div>

          {/* Public Inputs */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <DetailRow label="Minimum Age" value={String(proofData.publicInputs.min_age)} />
            <DetailRow label="Current Year" value={String(proofData.publicInputs.current_year)} />
            <DetailRow
              label="Generated At"
              value={new Date(proofData.generatedAt * 1000).toLocaleString('en-US', {
                dateStyle: 'medium', timeStyle: 'short',
              })}
            />
            <DetailRow label="Proof Size" value={`${Math.ceil(proofData.proof.length / 2)} bytes`} />
          </div>

          {/* Proof hex */}
          <div style={{ marginTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#a5b4fc' }}>
                Proof Data (hex)
              </span>
              <button
                onClick={() => setShowFullProof(!showFullProof)}
                style={{
                  background: 'transparent', border: 'none', color: '#a5b4fc',
                  fontSize: '0.75rem', cursor: 'pointer', padding: '2px 8px',
                }}
              >
                {showFullProof ? 'Collapse' : 'Expand'}
              </button>
            </div>
            <div className="proof-display">
              {showFullProof ? proofData.proof : truncatedProof}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: '0.25s' }}>
          <button
            onClick={downloadProof}
            className="btn-success"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Proof (JSON)
          </button>

          {/* Submit to verifier */}
          <button
            onClick={handleSubmitToVerifier}
            disabled={submitting}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            {submitting ? (
              <>
                <span className="spinner" />
                Submitting…
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Submit to Verifier
              </>
            )}
          </button>

          {/* Submit result */}
          {submitResult && (
            <div
              className="animate-fade-in-up"
              style={{
                padding: '12px 16px',
                background: submitResult.success ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                border: `1px solid ${submitResult.success ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p style={{ fontSize: '0.85rem', margin: 0, color: submitResult.success ? '#6ee7b7' : '#fbbf24' }}>
                {submitResult.success ? '✓' : '⚠'} {submitResult.message}
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              onClick={copyToClipboard}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {copied ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="2">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                  Copy JSON
                </>
              )}
            </button>

            <button
              onClick={() => router.push('/prove')}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
              </svg>
              New Proof
            </button>
          </div>
        </div>

        {/* What was proven */}
        <div className="glass-card animate-fade-in-up"
          style={{ padding: '24px 28px', marginTop: '16px', animationDelay: '0.35s' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '16px' }}>
            What This Proof Demonstrates
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              {
                icon: '✅',
                title: 'Age verification',
                desc: `You are at least ${proofData.publicInputs.min_age} years old (as of ${proofData.publicInputs.current_year})`,
              },
              {
                icon: '🔒',
                title: 'Birth year is hidden',
                desc: 'Your exact birth year is never revealed to the verifier',
              },
              {
                icon: '🔑',
                title: 'Issuer signature verified',
                desc: 'The proof includes EdDSA-Poseidon signature verification from a trusted issuer',
              },
            ].map((s) => (
              <div key={s.title} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{s.icon}</span>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0, marginBottom: '2px' }}>
                    {s.title}
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-row">
      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', flexShrink: 0, marginRight: 16 }}>
        {label}
      </span>
      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', textAlign: 'right' }}>
        {value}
      </span>
    </div>
  );
}
