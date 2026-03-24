'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';

interface FieldErrors {
  full_name?: string;
  birth_year?: string;
  email?: string;
}

export default function HomePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    full_name: '',
    birth_year: '',
    email: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [step, setStep] = useState(0); // 0 = idle, 1 = validating, 2 = signing, 3 = done

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  // --- Client-side field validation ---
  const validateField = useCallback(
    (name: string, value: string): string | undefined => {
      switch (name) {
        case 'full_name': {
          const trimmed = value.trim();
          if (!trimmed) return 'Full name is required';
          if (trimmed.length < 2) return 'Name must be at least 2 characters';
          if (trimmed.length > 100) return 'Name must be 100 characters or fewer';
          if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(trimmed))
            return 'Name can only contain letters, spaces, hyphens and apostrophes';
          return undefined;
        }
        case 'birth_year': {
          if (!value) return 'Birth year is required';
          const year = parseInt(value, 10);
          if (isNaN(year)) return 'Must be a valid number';
          if (year < 1900) return 'Birth year must be 1900 or later';
          if (year > currentYear) return 'Birth year cannot be in the future';
          if (year > currentYear - 1) return 'Must be at least 1 year old to register';
          return undefined;
        }
        case 'email': {
          const trimmed = value.trim();
          if (!trimmed) return 'Email address is required';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
            return 'Please enter a valid email address';
          return undefined;
        }
        default:
          return undefined;
      }
    },
    [currentYear]
  );

  const fieldErrors: FieldErrors = useMemo(() => {
    const errors: FieldErrors = {};
    const nameErr = validateField('full_name', formData.full_name);
    if (nameErr) errors.full_name = nameErr;
    const yearErr = validateField('birth_year', formData.birth_year);
    if (yearErr) errors.birth_year = yearErr;
    const emailErr = validateField('email', formData.email);
    if (emailErr) errors.email = emailErr;
    return errors;
  }, [formData, validateField]);

  const isFormValid = useMemo(
    () => Object.keys(fieldErrors).length === 0 && formData.full_name && formData.birth_year && formData.email,
    [fieldErrors, formData]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ full_name: true, birth_year: true, email: true });

    if (!isFormValid) return;

    setLoading(true);
    setServerError('');

    try {
      // Step 1: Validating
      setStep(1);
      await delay(400);

      // Step 2: Signing
      setStep(2);

      const response = await fetch('/api/issue-vc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          birth_year: parseInt(formData.birth_year, 10),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to issue credential');
      }

      // Step 3: Done
      setStep(3);
      await delay(600);

      // Store VC in sessionStorage
      sessionStorage.setItem('issued_vc', JSON.stringify(data.vc));
      sessionStorage.setItem('issued_vc_name', formData.full_name.trim());

      router.push('/success');
    } catch (err) {
      setStep(0);
      setServerError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const showError = (field: keyof FieldErrors) =>
    touched[field] && fieldErrors[field];

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 pulse-glow"
               style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(99,102,241,0.25)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
            Get Your Digital Credential
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, maxWidth: '400px', margin: '0 auto' }}>
            Receive a tamper-proof digital credential you can use to prove facts about yourself — like your age — without revealing any personal details.
          </p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          {/* Progress indicator */}
          {loading && (
            <div className="animate-fade-in-up" style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                {['Checking', 'Signing', 'Done'].map((label, i) => (
                  <div key={label} style={{ flex: 1 }}>
                    <div style={{
                      height: '3px',
                      borderRadius: '2px',
                      background: step > i ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.08)',
                      transition: 'background 0.4s ease'
                    }} />
                    <span style={{
                      fontSize: '0.7rem',
                      color: step > i ? '#a5b4fc' : 'var(--color-text-muted)',
                      marginTop: '4px',
                      display: 'block'
                    }}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Full Name */}
              <div>
                <label htmlFor="full_name"
                       style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                  Full Name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  aria-describedby={showError('full_name') ? 'full_name-error' : undefined}
                  aria-invalid={!!showError('full_name')}
                  className={`form-input ${showError('full_name') ? 'input-error' : ''}`}
                  value={formData.full_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Augusto Rios"
                  disabled={loading}
                />
                {showError('full_name') && (
                  <p id="full_name-error" role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.78rem', marginTop: '6px' }}>
                    {fieldErrors.full_name}
                  </p>
                )}
              </div>

              {/* Birth Year */}
              <div>
                <label htmlFor="birth_year"
                       style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                  Birth Year
                </label>
                <input
                  id="birth_year"
                  name="birth_year"
                  type="text"
                  inputMode="numeric"
                  autoComplete="bday-year"
                  aria-describedby={showError('birth_year') ? 'birth_year-error' : 'birth_year-hint'}
                  aria-invalid={!!showError('birth_year')}
                  className={`form-input ${showError('birth_year') ? 'input-error' : ''}`}
                  value={formData.birth_year}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="e.g. 1990"
                  disabled={loading}
                />
                {showError('birth_year') ? (
                  <p id="birth_year-error" role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.78rem', marginTop: '6px' }}>
                    {fieldErrors.birth_year}
                  </p>
                ) : (
                  <p id="birth_year-hint" style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Used only to create your credential — never stored or shared.
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email"
                       style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-describedby={showError('email') ? 'email-error' : undefined}
                  aria-invalid={!!showError('email')}
                  className={`form-input ${showError('email') ? 'input-error' : ''}`}
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="augusto@example.com"
                  disabled={loading}
                />
                {showError('email') && (
                  <p id="email-error" role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.78rem', marginTop: '6px' }}>
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Server Error */}
            {serverError && (
              <div
                role="alert"
                aria-live="assertive"
                className="animate-fade-in-up"
                style={{
                  marginTop: '20px', padding: '12px 16px',
                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <p style={{ color: '#fca5a5', fontSize: '0.85rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {serverError}. Please try again or contact support if the problem continues.
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              aria-busy={loading}
              style={{ marginTop: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  {step === 1 && 'Checking your details...'}
                  {step === 2 && 'Creating your credential...'}
                  {step === 3 && 'All done!'}
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  Get My Credential
                </>
              )}
            </button>
          </form>
        </div>

        {/* Features */}
        <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {[
            { icon: '🔒', label: 'Your data stays private', detail: 'EdDSA · BabyJubJub' },
            { icon: '🛡️', label: 'Tamper-proof credential', detail: 'Cryptographic signature' },
            { icon: '✓',  label: 'Prove facts, not secrets', detail: 'Zero-knowledge ready' },
            { icon: '⚡', label: 'Works in your browser', detail: 'Noir · Aztec circuit' },
          ].map((feature) => (
            <div key={feature.label} className="feature-pill" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1rem' }} aria-hidden="true">{feature.icon}</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{feature.label}</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', paddingLeft: '26px' }}>{feature.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}