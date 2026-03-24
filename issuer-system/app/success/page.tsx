'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface VCData {
  birth_year: number;
  msg_value: string;
  issued_at: number;
  credential_id: string;
  issuer_pubkey: { x: string; y: string };
  signature: { R: { x: string; y: string }; S: string };
}

export default function SuccessPage() {
  const router = useRouter();
  const [vc, setVC] = useState<VCData | null>(null);
  const [userName, setUserName] = useState('');
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    const storedVC = sessionStorage.getItem('issued_vc');
    const storedName = sessionStorage.getItem('issued_vc_name');
    if (!storedVC) {
      router.push('/');
      return;
    }
    setVC(JSON.parse(storedVC));
    if (storedName) setUserName(storedName);
  }, [router]);

  const downloadVC = () => {
    if (!vc) return;
    const blob = new Blob([JSON.stringify(vc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credential-${vc.credential_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    if (!vc) return;
    await navigator.clipboard.writeText(JSON.stringify(vc, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncate = (s: string, len = 24) =>
    s.length > len ? s.slice(0, len) + '…' : s;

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
        {/* Success Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="scale-in"
               style={{
                 width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
                 background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.2))',
                 border: '1px solid rgba(16,185,129,0.3)',
                 display: 'flex', alignItems: 'center', justifyContent: 'center'
               }}>
            <svg className="check-icon" width="32" height="32" viewBox="0 0 24 24" fill="none"
                 stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
            Your credential is ready{userName ? `, ${userName.split(' ')[0]}` : ''}!
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Your credential has been verified and cryptographically signed. Download it and keep it safe.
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
            <span className="badge badge-success">Verified</span>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <DetailRow label="Credential ID" value={vc.credential_id} mono />
            <DetailRow label="Birth Year" value={String(vc.birth_year)} />
            <DetailRow
              label="Issued on"
              value={new Date(vc.issued_at * 1000).toLocaleString('en-US', {
                dateStyle: 'medium', timeStyle: 'short'
              })}
            />
            <DetailRow label="Security method" value="Cryptographic signature (EdDSA · BabyJubJub)" />
            <DetailRow label="Issuer public key (X)" value={truncate(vc.issuer_pubkey.x)} mono />
            <DetailRow label="Issuer public key (Y)" value={truncate(vc.issuer_pubkey.y)} mono />
          </div>

          {/* Proof fingerprint block */}
          <div style={{
            marginTop: '16px', padding: '14px 16px',
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 'var(--radius-md)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#a5b4fc' }}>
                Proof fingerprint
              </span>
              <span className="badge badge-primary" style={{ fontSize: '0.68rem' }}>Included in credential file</span>
            </div>
            <p style={{
              fontFamily: 'var(--font-geist-mono)', fontSize: '0.72rem',
              color: 'var(--color-text-secondary)', wordBreak: 'break-all', lineHeight: 1.5, margin: '0 0 8px'
            }}>
              {vc.msg_value}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
              This is a cryptographic fingerprint of your birth year. It is mathematically linked to your credential but does not reveal the year itself — your device uses it to generate zero-knowledge proofs.
            </p>
          </div>
        </div>

        {/* Cryptographic details (collapsible — for technical / thesis audience) */}
        <div className="glass-card animate-fade-in-up" style={{ padding: '0', marginBottom: '16px', animationDelay: '0.25s' }}>
          <button
            onClick={() => setShowRaw(!showRaw)}
            aria-expanded={showRaw}
            aria-controls="crypto-details-panel"
            style={{
              width: '100%', padding: '16px 28px', display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', background: 'transparent', border: 'none',
              color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem'
            }}
          >
            <span style={{ fontWeight: 500 }}>Technical details</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"
                 style={{ transform: showRaw ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {showRaw && (
            <div id="crypto-details-panel" style={{ padding: '0 28px 20px' }} className="animate-fade-in-up">
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '12px', marginTop: 0 }}>
                These values are components of the EdDSA signature embedded in your credential file.
              </p>
              <DetailRow label="Signature point R.x" value={truncate(vc.signature.R.x)} mono />
              <DetailRow label="Signature point R.y" value={truncate(vc.signature.R.y)} mono />
              <DetailRow label="Signature scalar S" value={truncate(vc.signature.S)} mono />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '10px', animationDelay: '0.35s' }}>
          <button onClick={downloadVC} className="btn-success"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Save My Credential File
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button onClick={copyToClipboard} className="btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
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

            <button onClick={() => router.push('/')} className="btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Issue Another
            </button>
          </div>
        </div>

        {/* Next Steps */}
        <div className="glass-card animate-fade-in-up"
             style={{ padding: '24px 28px', marginTop: '16px', animationDelay: '0.45s' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '16px' }}>
            What to do next
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              {
                num: '1',
                title: 'Save your credential file',
                desc: 'Keep the downloaded file in a safe place — treat it like a password. Anyone who has it can generate proofs on your behalf.',
              },
              {
                num: '2',
                title: 'Open the User Portal to generate a proof',
                desc: 'Visit the User Portal, import your credential file, and generate a zero-knowledge proof — your birth year stays on your device the entire time.',
              },
              {
                num: '3',
                title: 'Share the proof, not the secret',
                desc: 'Send the proof to whoever needs to verify you — they will learn only what you chose to prove, nothing more.',
              },
            ].map((s) => (
              <div key={s.num} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  minWidth: 28, height: 28, borderRadius: '50%',
                  background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 700, color: '#a5b4fc'
                }}>
                  {s.num}
                </div>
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