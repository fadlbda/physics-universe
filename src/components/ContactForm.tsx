'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useApp } from './AppProvider';

export function ContactForm() {
  const { user, notify, locale } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر إرسال الرسالة', 'error');
      } else {
        notify(
          locale === 'ar'
            ? 'تم إرسال رسالتك إلى الأستاذ بنجاح، سنرد عليك قريباً.'
            : 'Message delivered successfully to the professor!',
          'success'
        );
        setSubject('');
        setMessage('');
      }
    } catch {
      notify('حدث خطأ في الاتصال بالخادم', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '1.75rem' }}>
      <div className="grid-2" style={{ gap: '1rem' }}>
        <div className="field">
          <label htmlFor="contact-name">الاسم الكامل</label>
          <input
            id="contact-name"
            name="name"
            className="input"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: أحمد المنصور"
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">البريد الإلكتروني</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            className="input"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-subject">الموضوع</label>
        <input
          id="contact-subject"
          name="subject"
          className="input"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="استفسار حول دورة ميكانيكا الكم أو مسألة فيزيائية"
        />
      </div>

      <div className="field">
        <label htmlFor="contact-message">الرسالة</label>
        <textarea
          id="contact-message"
          name="message"
          className="textarea"
          required
          minLength={8}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="اكتب استفسارك بالتفصيل..."
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        <Send size={16} aria-hidden="true" />
        <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال الرسالة للأستاذ'}</span>
      </button>
    </form>
  );
}
