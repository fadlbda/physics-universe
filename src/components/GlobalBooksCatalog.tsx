'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { PrimaryButton, SecondaryButton } from './ui/Buttons';

interface GlobalBook {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  author: string;
  year: number;
  era: string;
  field: string;
  level: string;
  language: string;
  pages?: number | null;
  isbn: string;
  coverUrl: string;
  description: string;
  topics: string[];
  prerequisites: string;
  whyRecommended: string;
  legalUrl: string;
  copyrightStatus: string;
  sourceName: string;
  avgRating: number;
  ratingCount: number;
}

const ERAS = [
  { id: 'ALL', label: 'جميع الفترات (1900–2026)' },
  { id: 'CLASSIC_1900_1950', label: 'الكتب الكلاسيكية (1900–1950)' },
  { id: 'MODERN_1951_2000', label: 'العلم الحديث (1951–2000)' },
  { id: 'CONTEMPORARY_2001_2026', label: 'العلم المعاصر (2001–2026)' },
];

const FIELDS = [
  { id: 'ALL', label: 'كل التخصصات' },
  { id: 'PHYSICS', label: 'الفيزياء الكلاسيكية والحديثة' },
  { id: 'QUANTUM', label: 'ميكانيكا الكم' },
  { id: 'RELATIVITY', label: 'النسبية' },
  { id: 'MATHEMATICS', label: 'الرياضيات' },
  { id: 'MECHANICS', label: 'الهندسة والميكانيكا' },
  { id: 'ASTRONOMY', label: 'الفلك والكونيات' },
  { id: 'CHEMISTRY', label: 'الكيمياء' },
  { id: 'LABS', label: 'التجارب والمختبرات' },
];

const LEVELS = [
  { id: 'ALL', label: 'كل المستويات' },
  { id: 'BEGINNER', label: 'تأسيسي' },
  { id: 'INTERMEDIATE', label: 'متوسط' },
  { id: 'ADVANCED', label: 'متقدم' },
  { id: 'EXPERT', label: 'تخصصي عميق' },
];

const LEVEL_AR: Record<string, string> = {
  BEGINNER: 'تأسيسي',
  INTERMEDIATE: 'متوسط',
  ADVANCED: 'متقدم',
  EXPERT: 'تخصصي عميق',
};

const PAGE_SIZE = 9;

export function GlobalBooksCatalog({ initialQuery = '' }: { initialQuery?: string }) {
  const { user, notify } = useApp();
  const [books, setBooks] = useState<GlobalBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [era, setEra] = useState('ALL');
  const [field, setField] = useState('ALL');
  const [level, setLevel] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [q, setQ] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [selectedBook, setSelectedBook] = useState<GlobalBook | null>(null);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [ratingBusy, setRatingBusy] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) return;
    try {
      const urlQ = new URLSearchParams(window.location.search).get('q');
      if (urlQ) setQ(urlQ);
    } catch {
      // ignore
    }
  }, [initialQuery]);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (era !== 'ALL') params.set('era', era);
      if (field !== 'ALL') params.set('field', field);
      if (level !== 'ALL') params.set('level', level);
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/books?${params.toString()}`);
      const data = await res.json();
      setBooks(data.books || []);
      setPage(1);
    } catch {
      notify('تعذر تحميل قائمة الكتب العلمية', 'error');
    } finally {
      setLoading(false);
    }
  }, [era, field, level, q, notify]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleSaveBook = async (book: GlobalBook) => {
    if (!user) {
      notify('سجّل الدخول لحفظ الكتب داخل مكتبتك العلمية الدائمة', 'info');
      return;
    }
    try {
      const res = await fetch('/api/student/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: 'BOOK',
          itemId: book.id,
          title: book.titleAr,
          subtitle: `${book.author} (${book.year})`,
          url: '/library',
          meta: { isbn: book.isbn, field: book.field, legalUrl: book.legalUrl },
        }),
      });
      if (!res.ok) throw new Error();
      setSavedIds((prev) => ({ ...prev, [book.id]: true }));
      notify(`حُفظ كتاب «${book.titleAr}» في مكتبتك العلمية`, 'success');
    } catch {
      notify('تعذر حفظ الكتاب في مكتبتك', 'error');
    }
  };

  const handleRate = async (book: GlobalBook, rating: number) => {
    if (!user) {
      notify('سجّل الدخول لتقييم الكتب العلمية', 'info');
      return;
    }
    setRatingBusy(book.id);
    try {
      const res = await fetch(`/api/books/${book.id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر حفظ التقييم', 'error');
        return;
      }
      setBooks((prev) =>
        prev.map((b) =>
          b.id === book.id ? { ...b, avgRating: data.avgRating, ratingCount: data.ratingCount } : b
        )
      );
      if (selectedBook?.id === book.id) {
        setSelectedBook((prev) => (prev ? { ...prev, avgRating: data.avgRating, ratingCount: data.ratingCount } : null));
      }
      notify(`تم تسجيل تقييمك (${rating}/5) للكتاب بنجاح`, 'success');
    } finally {
      setRatingBusy(null);
    }
  };

  const authorOptions = Array.from(new Set(books.map((b) => b.author))).sort();
  const visibleBooks = authorFilter === 'ALL' ? books : books.filter((b) => b.author === authorFilter);
  const totalPages = Math.max(1, Math.ceil(visibleBooks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = visibleBooks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Filters Bar */}
      <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} className="text-gold" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', margin: 0 }}>المكتبة العالمية للكتب العلمية (1900–2026)</h2>
          </div>
          <span className="badge badge-gold mono">{visibleBooks.length} كتاب موثّق</span>
        </div>

        <p className="text-muted" style={{ fontSize: '0.86rem', margin: 0 }}>
          مصادر أكاديمية معتمدة من Open Library وOpenStax وMIT Press ودور النشر الجامعية. لا نستضيف نسخ PDF محمية بحقوق النشر — جميع الروابط قانونية وتوضح حالة الحقوق بدقة.
        </p>

        {/* Era Tabs (Year Classification) */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ERAS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn btn-sm ${era === item.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setEra(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Field + Author + Level + Search */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10 }}>
          <div>
            <label htmlFor="book-field" className="visually-hidden">التخصص العلمي</label>
            <select id="book-field" className="select" value={field} onChange={(e) => setField(e.target.value)}>
              {FIELDS.map((f) => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="book-author" className="visually-hidden">تصنيف حسب المؤلف</label>
            <select
              id="book-author"
              className="select"
              value={authorFilter}
              onChange={(e) => {
                setAuthorFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">جميع المؤلفين</option>
              {authorOptions.map((auth) => (
                <option key={auth} value={auth}>{auth}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="book-level" className="visually-hidden">المستوى الدراسي</label>
            <select id="book-level" className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <label htmlFor="book-search" className="visually-hidden">بحث في الكتب</label>
            <input
              id="book-search"
              type="search"
              className="input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="اسم الكتاب، المؤلف، السنة..."
            />
            <button type="button" className="btn btn-icon btn-secondary" style={{ minBlockSize: 50, minInlineSize: 50 }} onClick={loadBooks} aria-label="تطبيق البحث">
              <Search size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Books */}
      {loading ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          جارٍ تحميل فهرس الكتب العلمية...
        </div>
      ) : paginated.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
          <Filter size={28} className="text-muted" aria-hidden="true" />
          <p className="text-muted" style={{ margin: 0 }}>لا توجد كتب مطابقة لهذه الفلاتر حالياً.</p>
          <SecondaryButton
            size="sm"
            onClick={() => {
              setEra('ALL');
              setField('ALL');
              setLevel('ALL');
              setAuthorFilter('ALL');
              setQ('');
            }}
          >
            إعادة ضبط الفلاتر
          </SecondaryButton>
        </div>
      ) : (
        <div className="grid-3">
          {paginated.map((book) => {
            const showFallback = !book.coverUrl || brokenCovers[book.id];
            return (
              <article
                key={book.id}
                className="glass-card glass-card-interactive"
                style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  {/* Strict 2:3 Book Cover Frame */}
                  <div className="card-media-2-3">
                    {!showFallback ? (
                      <img
                        src={book.coverUrl}
                        alt={`غلاف كتاب ${book.title}`}
                        loading="lazy"
                        onError={() => setBrokenCovers((prev) => ({ ...prev, [book.id]: true }))}
                      />
                    ) : (
                      <div className="card-media-fallback" style={{ padding: 8, textAlign: 'center' }}>
                        <BookOpen size={20} className="text-gold" aria-hidden="true" />
                        <span className="mono text-gold" style={{ fontSize: '0.68rem', fontWeight: 700 }}>{book.year}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', lineHeight: 1.2 }}>
                          {book.field}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ minWidth: 0, flex: 1, display: 'grid', gap: 5 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <span className="badge badge-gold mono">{book.year}</span>
                      <span className="badge badge-cyan">{LEVEL_AR[book.level] || book.level}</span>
                    </div>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                      {book.titleAr}
                    </h3>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }} dir="ltr">
                      {book.title}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>{book.author}</div>
                  </div>
                </div>

                <p className="text-muted" style={{ fontSize: '0.84rem', margin: 0, lineHeight: 1.6, flex: 1 }}>
                  {book.description}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>{book.language}</span>
                  {book.pages ? <span>• {book.pages} صفحة</span> : null}
                  <span>• {book.sourceName}</span>
                </div>

                <div
                  style={{
                    fontSize: '0.75rem',
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <ShieldCheck size={14} className="text-gold" aria-hidden="true" />
                  <span>{book.copyrightStatus}</span>
                </div>

                {/* Rating Row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        disabled={ratingBusy === book.id}
                        onClick={() => handleRate(book, star)}
                        aria-label={`تقييم ${star} من 5`}
                        style={{
                          background: 'transparent',
                          border: 0,
                          padding: 2,
                          cursor: 'pointer',
                          color: star <= Math.round(book.avgRating) ? 'var(--gold)' : 'var(--text-muted)',
                        }}
                      >
                        <Star size={15} fill={star <= Math.round(book.avgRating) ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                    <span className="mono text-muted" style={{ fontSize: '0.74rem', marginInlineStart: 4 }}>
                      {book.avgRating > 0 ? `${book.avgRating}/5 (${book.ratingCount})` : 'قيّم الكتاب'}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ minBlockSize: 36, minInlineSize: 36, padding: 6 }}
                    onClick={() => handleSaveBook(book)}
                    aria-label="إضافة الكتاب إلى مكتبتي"
                    title="إضافة إلى مكتبتي"
                  >
                    <Bookmark
                      size={16}
                      style={{ color: savedIds[book.id] ? 'var(--gold)' : 'var(--text-muted)' }}
                      fill={savedIds[book.id] ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                {/* Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                  <SecondaryButton size="sm" onClick={() => setSelectedBook(book)}>
                    تفاصيل الكتاب
                  </SecondaryButton>
                  <a
                    href={book.legalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>المصدر</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          <SecondaryButton
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            icon={<ChevronRight size={16} aria-hidden="true" />}
          >
            السابق
          </SecondaryButton>
          <span className="mono text-muted" style={{ fontSize: '0.86rem' }}>
            صفحة {page} من {totalPages}
          </span>
          <SecondaryButton
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            icon={<ChevronLeft size={16} aria-hidden="true" />}
          >
            التالي
          </SecondaryButton>
        </div>
      )}

      {/* Book Detail Modal */}
      {selectedBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`تفاصيل كتاب ${selectedBook.titleAr}`}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(8, 10, 13, 0.78)',
            zIndex: 240,
            display: 'grid',
            placeItems: 'center',
            padding: 16,
          }}
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="glass-card"
            style={{
              maxInlineSize: 680,
              inlineSize: '100%',
              maxBlockSize: '88vh',
              overflowY: 'auto',
              padding: 24,
              borderRadius: 'var(--radius-modal)',
              display: 'grid',
              gap: 16,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBlockEnd: 6 }}>
                  <span className="badge badge-gold mono">{selectedBook.year}</span>
                  <span className="badge badge-cyan">{selectedBook.field}</span>
                  <span className="badge badge-emerald">{LEVEL_AR[selectedBook.level] || selectedBook.level}</span>
                </div>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{selectedBook.titleAr}</h2>
                <div className="text-muted" style={{ fontSize: '0.86rem', marginBlockStart: 4 }} dir="ltr">
                  {selectedBook.title} — {selectedBook.author}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedBook(null)}
                aria-label="إغلاق نافذة الكتاب"
              >
                إغلاق
              </button>
            </div>

            <p style={{ margin: 0, lineHeight: 1.75 }}>{selectedBook.description}</p>

            {selectedBook.topics.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.94rem', marginBlockEnd: 8 }}>الموضوعات الرئيسية</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedBook.topics.map((topic) => (
                    <span key={topic} className="badge badge-gold">{topic}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid-2">
              <div className="glass-panel" style={{ padding: 14 }}>
                <div className="text-gold" style={{ fontSize: '0.82rem', fontWeight: 700, marginBlockEnd: 4 }}>
                  المتطلبات السابقة
                </div>
                <div style={{ fontSize: '0.86rem' }}>{selectedBook.prerequisites || 'أساسيات الفيزياء والرياضيات'}</div>
              </div>
              <div className="glass-panel" style={{ padding: 14 }}>
                <div className="text-gold" style={{ fontSize: '0.82rem', fontWeight: 700, marginBlockEnd: 4 }}>
                  لماذا ننصح الطالب بهذا الكتاب؟
                </div>
                <div style={{ fontSize: '0.86rem' }}>{selectedBook.whyRecommended}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <span>اللغة: {selectedBook.language}</span>
              {selectedBook.pages ? <span>الصفحات: {selectedBook.pages}</span> : null}
              {selectedBook.isbn ? <span className="mono">ISBN: {selectedBook.isbn}</span> : null}
              <span>حقوق النشر: {selectedBook.copyrightStatus}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a
                href={selectedBook.legalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>القراءة أو الشراء القانوني ({selectedBook.sourceName})</span>
              </a>
              <PrimaryButton
                onClick={() => handleSaveBook(selectedBook)}
                icon={<Bookmark size={16} aria-hidden="true" />}
              >
                حفظ في مكتبتي العلمية
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
