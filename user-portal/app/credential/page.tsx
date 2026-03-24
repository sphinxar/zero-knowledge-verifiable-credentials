'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { VerifiableCredential } from '@/lib/vc/schema';
import { loadCredential, deleteCredential } from '@/lib/storage/storage';

export default function CredentialPage() {
  const router = useRouter();
  const [vc, setVC] = useState<VerifiableCredential | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const stored = loadCredential();
    if (!stored) {
      router.push('/');
      return;
    }
    setVC(stored);
  }, [router]);

  const truncate = (s: string, len = 24) =>
    s.length > len ? s.slice(0, len) + '…' : s;

  const copyToClipboard = async () => {
    if (!vc) return;
    await navigator.clipboard.writeText(JSON.stringify(vc, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = () => {
    deleteCredential();
    router.push('/');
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
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div
            className="scale-in"
            style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
              border: '1px solid rgba(99,102,241,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
            Your Credential
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Review your verifiable credential before generating a proof
          </p>
        </div>

        {/* Credential Card */}
        <div className="glass-card animate-fade-in-up" style={{ padding: '28px', marginBottom: '16px', animationDelay: '0.15s' }}>
          {/* Card header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
                Verifiable Credential
              </span>
            </div>
            <span className="badge badge-primary">Imported</span>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <DetailRow label="Credential ID" value={vc.credential_id} mono />
            <DetailRow label="Birth Year" value={String(vc.birth_year)} />
            <DetailRow
              label="Issued At"
              value={new Date(vc.issued_at * 1000).toLocaleString('en-US', {
                dateStyle: 'medium', timeStyle: 'short',
              })}
            />
            <DetailRow label="Signature Type" value="EdDSA-Poseidon (BabyJubJub)" />
            <DetailRow label="Issuer PubKey X" value={truncate(vc.issuer_pubkey.x)} mono />
            <DetailRow label="Issuer PubKey Y" value={truncate(vc.issuer_pubkey.y)} mono />
          </div>

          {/* msg_value */}
          <div style={{
            marginTop: '16px', padding: '14px 16px',
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#a5b4fc' }}>
                msg_value (circuit input)
              </span>
              <span className="badge badge-primary" style={{ fontSize: '0.68rem' }}>Required for Noir</span>
            </div>
            <p style={{
              fontFamily: 'var(--font-geist-mono)', fontSize: '0.72rem',
              color: 'var(--color-text-secondary)', wordBreak: 'break-all', lineHeight: 1.5, margin: 0,
            }}>
              {vc.msg_value}
            </p>
          </div>
        </div>

        {/* Signature Details (collapsible) */}
        <div className="glass-card animate-fade-in-up" style={{ padding: '0', marginBottom: '16px', animationDelay: '0.25s' }}>
          <button
            onClick={() => setShowRaw(!showRaw)}
            style={{
              width: '100%', padding: '16px 28px', display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', background: 'transparent', border: 'none',
              color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem',
            }}
          >
            <span style={{ fontWeight: 500 }}>Signature Details</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              style={{ transform: showRaw ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {showRaw && (
            <div style={{ padding: '0 28px 20px' }} className="animate-fade-in-up">
              <DetailRow label="Sig R.x" value={truncate(vc.signature.R.x)} mono />
              <DetailRow label="Sig R.y" value={truncate(vc.signature.R.y)} mono />
              <DetailRow label="Sig S" value={truncate(vc.signature.S)} mono />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: '0.35s' }}>
          <button
            onClick={() => router.push('/prove')}
            className="btn-success"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Generate ZK Proof
          </button>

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
              onClick={() => router.push('/')}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Import New
            </button>
          </div>

          {/* Delete */}
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              style={{
                background: 'transparent', border: 'none', color: 'var(--color-text-muted)',
                fontSize: '0.8rem', cursor: 'pointer', padding: '8px', textAlign: 'center',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#fca5a5')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-muted)')}
            >
              Delete stored credential
            </button>
          ) : (
            <div
              className="animate-fade-in-up"
              style={{
                padding: '12px 16px', background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '0.85rem', color: '#fca5a5' }}>Delete this credential?</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleDelete}
                  style={{
                    padding: '6px 14px', background: '#ef4444', color: 'white', border: 'none',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Yes, delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  style={{
                    padding: '6px 14px', background: 'transparent', color: 'var(--color-text-secondary)',
                    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem', cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="detail-row">
      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', flexShrink: 0, marginRight: 16 }}>
        {label}
      </span>
      <span style={{
        fontSize: '0.82rem',
        color: 'var(--color-text-secondary)',
        fontFamily: mono ? 'var(--font-geist-mono)' : 'inherit',
        textAlign: 'right',
        wordBreak: 'break-all',
      }}>
        {value}
      </span>
    </div>
  );
}
