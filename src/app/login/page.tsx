'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function LoginPage() {
  const { refreshUser, notify } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تسجيل الدخول');
        return;
      }
      await refreshUser();
      notify(`مرحباً بعودتك، ${data.user.name}!`, 'success');
      if (data.user.role === 'ADMIN' || data.user.role === 'TEACHER') {
        router.push('/admin');
      } else {
        router.push('/student');
      }
      router.refresh();
    } catch {
      setError('حدث خطأ في الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxInlineSize: '500px' }}>
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', marginBlockEnd: '0.5rem' }}>تسجيل الدخول</h1>
          <p className="text-muted" style={{ marginBlockEnd: '1.5rem' }}>
            ادخل إلى حسابك لمتابعة دروس الفيزياء والاختبارات والتقدم الأكاديمي.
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
              <label htmlFor="login-email">البريد الإلكتروني</label>
              <input
                id="login-email"
                name="email"
                type="email"
                className="input"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@physicsacademy.edu"
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">كلمة المرور</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  className="input"
                  autoComplete="current-password"
                  required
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

            <button type="submit" className="btn btn-primary" style={{ inlineSize: '100%' }} disabled={loading}>
              <LogIn size={17} aria-hidden="true" />
              <span>{loading ? 'جارٍ التحقق...' : 'دخول إلى المنصة'}</span>
            </button>
          </form>

          <p className="text-muted" style={{ marginBlockStart: '1.25rem', textAlign: 'center', fontSize: '0.92rem' }}>
            ليس لديك حساب بعد؟{' '}
            <Link href="/register" className="text-electric" style={{ fontWeight: 700 }}>
              إنشاء حساب طالب جديد
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
