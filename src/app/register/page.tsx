'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function RegisterPage() {
  const { refreshUser, notify } = useApp();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gradeLevel, setGradeLevel] = useState('الثانوي المتقدم / جامعي');
  const [country, setCountry] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, gradeLevel, country }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر إنشاء الحساب');
        return;
      }
      await refreshUser();
      notify('تم إنشاء حسابك بنجاح! مرحباً بك في أكاديمية الفيزياء.', 'success');
      router.push('/student');
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxInlineSize: '540px' }}>
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', marginBlockEnd: '0.5rem' }}>إنشاء حساب طالب جديد</h1>
          <p className="text-muted" style={{ marginBlockEnd: '1.5rem' }}>
            انضم إلى أكاديمية الفيزياء لتتبع دروسك، حفظ نقاط المشاهدة، وحل الاختبارات التفاعلية.
          </p>

          {error && (
            <div
              role="alert"
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                color: '#fecaca',
                marginBlockEnd: '1.25rem',
                fontSize: '0.92rem',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="reg-name">الاسم الكامل</label>
              <input
                id="reg-name"
                name="name"
                className="input"
                autoComplete="name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: كريم الشمري"
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">البريد الإلكتروني</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="input"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="reg-password">كلمة المرور</label>
              <span id="reg-pwd-hint" className="text-muted" style={{ fontSize: '0.82rem' }}>
                8 أحرف على الأقل لحماية حسابك.
              </span>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-password"
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  className="input"
                  autoComplete="new-password"
                  aria-describedby="reg-pwd-hint"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingInlineEnd: '3rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-pressed={showPwd}
                  aria-label={showPwd ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  style={{
                    position: 'absolute',
                    insetBlockStart: '50%',
                    insetInlineEnd: '0.65rem',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 0,
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '0.25rem',
                  }}
                >
                  {showPwd ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '0.9rem' }}>
              <div className="field">
                <label htmlFor="reg-grade">المرحلة الدراسية</label>
                <input
                  id="reg-grade"
                  name="gradeLevel"
                  className="input"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="reg-country">الدولة (اختياري)</label>
                <input
                  id="reg-country"
                  name="country"
                  className="input"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="مثال: تركيا / الأردن"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ inlineSize: '100%' }} disabled={loading}>
              <UserPlus size={17} aria-hidden="true" />
              <span>{loading ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب والبدء الآن'}</span>
            </button>
          </form>

          <p className="text-muted" style={{ marginBlockStart: '1.25rem', textAlign: 'center', fontSize: '0.92rem' }}>
            لديك حساب بالفعل؟{' '}
            <Link href="/login" className="text-electric" style={{ fontWeight: 700 }}>
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
