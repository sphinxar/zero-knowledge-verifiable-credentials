'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { validateVC } from '@/lib/vc/schema';
import { saveCredential, loadCredential } from '@/lib/storage/storage';

type ImportTab = 'upload' | 'paste';

export default function ImportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<ImportTab>('upload');
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Check for existing credential on mount
  const existingVC = typeof window !== 'undefined' ? loadCredential() : null;

  const processJSON = useCallback((jsonString: string, source: string) => {
    setError('');
    setLoading(true);

    try {
      const parsed = JSON.parse(jsonString);
      const vc = validateVC(parsed);
      saveCredential(vc);
      router.push('/credential');
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? `Invalid JSON format in ${source}`
          : err instanceof Error
          ? err.message
          : 'Failed to process credential'
      );
      setLoading(false);
    }
  }, [router]);

  const handleFileRead = useCallback((file: File) => {
    if (!file.name.endsWith('.json')) {
      setError('Please upload a .json file');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      processJSON(content, file.name);
    };
    reader.onerror = () => setError('Failed to read file');
    reader.readAsText(file);
  }, [processJSON]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileRead(file);
  }, [handleFileRead]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handlePasteSubmit = () => {
    if (!jsonText.trim()) {
      setError('Please paste your credential JSON');
      return;
    }
    processJSON(jsonText.trim(), 'pasted text');
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 pulse-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
              border: '1px solid rgba(99,102,241,0.25)',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
            ZK User Portal
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: '400px', margin: '0 auto' }}>
            Import your verifiable credential to generate zero-knowledge proofs
          </p>
        </div>

        {/* Existing credential banner */}
        {existingVC && (
          <div
            className="glass-card animate-fade-in-up"
            style={{ padding: '16px 20px', marginBottom: '16px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.1rem' }}>📄</span>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
                    Credential loaded
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                    ID: {existingVC.credential_id.slice(0, 8)}…
                  </p>
                </div>
              </div>
              <button
                onClick={() => router.push('/credential')}
                className="btn-secondary"
                style={{ width: 'auto', padding: '8px 16px', fontSize: '0.8rem' }}
              >
                View →
              </button>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          {/* Tab bar */}
          <div className="tab-bar">
            <button
              className={`tab-btn ${tab === 'upload' ? 'active' : ''}`}
              onClick={() => { setTab('upload'); setError(''); }}
            >
              📁 Upload File
            </button>
            <button
              className={`tab-btn ${tab === 'paste' ? 'active' : ''}`}
              onClick={() => { setTab('paste'); setError(''); }}
            >
              📋 Paste JSON
            </button>
          </div>

          {/* Upload tab */}
          {tab === 'upload' && (
            <div className="animate-fade-in-up">
              <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''} ${fileName ? 'has-file' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileRead(file);
                  }}
                />
                {fileName ? (
                  <>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 12px' }}>
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 4px' }}>
                      {fileName}
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', margin: 0 }}>
                      Processing…
                    </p>
                  </>
                ) : (
                  <>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 12px' }}>
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <p style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--color-text-secondary)', margin: '0 0 4px' }}>
                      Drop your credential file here
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', margin: 0 }}>
                      or click to browse • .json files only
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Paste tab */}
          {tab === 'paste' && (
            <div className="animate-fade-in-up">
              <textarea
                className="form-textarea"
                placeholder='Paste your credential JSON here...

{
  "birth_year": 1990,
  "msg_value": "...",
  "credential_id": "...",
  ...
}'
                value={jsonText}
                onChange={(e) => { setJsonText(e.target.value); setError(''); }}
                disabled={loading}
              />
              <button
                onClick={handlePasteSubmit}
                disabled={loading || !jsonText.trim()}
                className="btn-primary"
                style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    Validating…
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    Import Credential
                  </>
                )}
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div
              className="animate-fade-in-up"
              style={{
                marginTop: '16px',
                padding: '12px 16px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p style={{ color: '#fca5a5', fontSize: '0.85rem', margin: 0 }}>
                ⚠ {error}
              </p>
            </div>
          )}
        </div>

        {/* Feature pills */}
        <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {[
            { icon: '🔐', text: 'Client-Side Only' },
            { icon: '🛡️', text: 'ZK Proof Generation' },
            { icon: '📦', text: 'Local Storage' },
            { icon: '⚡', text: 'Noir WASM Powered' },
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
