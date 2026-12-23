'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Layers, Plus, Search, Trash2, Upload, Video } from 'lucide-react';
import { useApp } from './AppProvider';
import { DangerButton } from './ui/Buttons';
import { formatDuration } from '@/lib/format';

export interface AdminCourseRef {
  id: string;
  titleAr: string;
  units: Array<{ id: string; titleAr: string }>;
}

export interface AdminLessonRow {
  id: string;
  titleAr: string;
  description: string;
  term: string;
  difficulty: string;
  sortOrder: number;
  isFree: boolean;
  isPublished: boolean;
  viewCount: number;
  durationSec: number;
  course: { id: string; titleAr: string };
  unit: { id: string; titleAr: string };
  video: { id: string; provider: string; sourceUrl: string } | null;
  parts?: Array<{ id: string; titleAr: string; startSec: number; endSec: number; summary: string }>;
}

interface DraftPart {
  titleAr: string;
  summary: string;
  startSec: number;
  endSec: number;
}

export function AdminVideoManager({
  courses,
  lessons,
  onRefresh,
}: {
  courses: AdminCourseRef[];
  lessons: AdminLessonRow[];
  onRefresh: () => Promise<void>;
}) {
  const { notify } = useApp();
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');

  // Create lesson form state
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const selectedCourse = courses.find((c) => c.id === courseId) || courses[0];
  const [unitId, setUnitId] = useState(selectedCourse?.units[0]?.id || '');
  const [titleAr, setTitleAr] = useState('');
  const [description, setDescription] = useState('');
  const [summary, setSummary] = useState('');
  const [teacherNotes, setTeacherNotes] = useState('');
  const [equationLatex, setEquationLatex] = useState('');
  const [term, setTerm] = useState('الفصل الدراسي الأول');
  const [difficulty, setDifficulty] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'>('INTERMEDIATE');
  const [sortOrder, setSortOrder] = useState(1);
  const [isPublished, setIsPublished] = useState(true);
  const [provider, setProvider] = useState<'LOCAL' | 'HLS' | 'EXTERNAL' | 'YOUTUBE' | 'VIMEO'>('LOCAL');
  const [sourceUrl, setSourceUrl] = useState('');
  const [source360, setSource360] = useState('');
  const [source1080, setSource1080] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('/images/course-quantum.jpg');
  const [durationSec, setDurationSec] = useState(600);
  const [parts, setParts] = useState<DraftPart[]>([
    { titleAr: 'الجزء 1: المقدمة وتأصيل المفهوم الفيزيائي', summary: '', startSec: 0, endSec: 200 },
    { titleAr: 'الجزء 2: الاشتقاق الرياضي والمعادلات', summary: '', startSec: 200, endSec: 450 },
    { titleAr: 'الجزء 3: أمثلة وحلول تطبيقية', summary: '', startSec: 450, endSec: 600 },
  ]);
  const [pdfAttachment, setPdfAttachment] = useState<{
    titleAr: string;
    fileUrl: string;
    fileName: string;
    fileSizeBytes: number;
  } | null>(null);

  const [uploading, setUploading] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCourseChange = (newCourseId: string) => {
    setCourseId(newCourseId);
    const found = courses.find((c) => c.id === newCourseId);
    setUnitId(found?.units[0]?.id || '');
  };

  const addPartRow = () => {
    const lastEnd = parts[parts.length - 1]?.endSec || 0;
    setParts((prev) => [
      ...prev,
      { titleAr: `الجزء ${prev.length + 1}: `, summary: '', startSec: lastEnd, endSec: lastEnd + 180 },
    ]);
  };

  const updatePartRow = (index: number, patch: Partial<DraftPart>) => {
    setParts((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const removePartRow = (index: number) => {
    setParts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async (file: File | undefined, kind: 'video' | 'image' | 'pdf') => {
    if (!file) return;
    setUploading(kind);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'فشل رفع الملف', 'error');
        return;
      }
      if (kind === 'video') {
        setProvider('LOCAL');
        setSourceUrl(data.relativePath);
        notify(`تم رفع الفيديو بنجاح (${data.fileName})`, 'success');
      } else if (kind === 'image') {
        setThumbnailUrl(data.publicUrl);
        notify('تم رفع الصورة المصغرة بنجاح', 'success');
      } else if (kind === 'pdf') {
        setPdfAttachment({
          titleAr: `ملف مرفق: ${file.name.replace(/\.pdf$/i, '')}`,
          fileUrl: data.relativePath,
          fileName: data.fileName,
          fileSizeBytes: data.sizeBytes,
        });
        notify('تم رفع ملف PDF المرفق للدرس بنجاح', 'success');
      }
    } finally {
      setUploading('');
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCourseId = courseId || courses[0]?.id;
    const targetUnitId = unitId || selectedCourse?.units[0]?.id;
    if (!targetCourseId || !targetUnitId) {
      notify('يرجى اختيار الدورة والوحدة التعليمية', 'error');
      return;
    }
    if (!sourceUrl.trim()) {
      notify('يرجى رفع ملف فيديو أو إدخال رابط مصدر البث', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const sources: Record<string, string> = { '720p': sourceUrl.trim() };
      if (source360.trim()) sources['360p'] = source360.trim();
      if (source1080.trim()) sources['1080p'] = source1080.trim();

      const cleanParts = parts
        .filter((p) => p.titleAr.trim().length >= 2)
        .map((p) => ({
          titleAr: p.titleAr.trim(),
          summary: p.summary.trim(),
          startSec: Math.max(0, Number(p.startSec) || 0),
          endSec: Math.max(0, Number(p.endSec) || 0),
        }));

      const res = await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: targetCourseId,
          unitId: targetUnitId,
          titleAr,
          description,
          summary,
          teacherNotes,
          equationLatex,
          term,
          difficulty,
          sortOrder: Number(sortOrder) || 1,
          isFree: true,
          isPublished,
          durationSec: Number(durationSec) || 600,
          provider,
          sourceUrl: sourceUrl.trim(),
          sources,
          thumbnailUrl,
          parts: cleanParts,
          ...(pdfAttachment ? { pdfAttachment } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر إضافة الدرس', 'error');
        return;
      }
      notify('تم حفظ ونشر الفيديو وأجزاء الشرح في قاعدة البيانات بنجاح (مجاني 100%)!', 'success');
      setTitleAr('');
      setDescription('');
      setSummary('');
      setTeacherNotes('');
      setEquationLatex('');
      setSourceUrl('');
      setSource360('');
      setSource1080('');
      setPdfAttachment(null);
      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  const togglePublish = async (lesson: AdminLessonRow) => {
    const res = await fetch(`/api/lessons/${lesson.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !lesson.isPublished }),
    });
    if (res.ok) {
      notify(lesson.isPublished ? 'تم إخفاء الدرس عن الطلاب' : 'تم نشر الدرس بنجاح', 'info');
      onRefresh();
    }
  };

  const deleteLesson = async (id: string) => {
    const res = await fetch(`/api/lessons/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('تم حذف الدرس بنجاح', 'info');
      onRefresh();
    }
  };

  const filtered = lessons.filter((l) => {
    if (filterCourse && l.course.id !== filterCourse) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchLesson = l.titleAr.toLowerCase().includes(q);
      const matchPart = (l.parts || []).some((p) => p.titleAr.toLowerCase().includes(q));
      if (!matchLesson && !matchPart) return false;
    }
    return true;
  });

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Add Video / Lesson + Split Explanation Parts Form */}
      <form onSubmit={handleCreateLesson} className="glass-card" style={{ padding: 'clamp(1.1rem, 2.5vw, 1.5rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBlockEnd: '1rem' }}>
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Video size={20} className="text-electric" />
            <span>إضافة فيديو جديد وتقسيمه إلى أجزاء شرح</span>
          </h2>
          <span className="badge badge-green">جميع الدروس مجانية 100%</span>
        </div>

        <div className="grid-2" style={{ gap: '0.9rem' }}>
          <div className="field">
            <label htmlFor="vid-course">الدورة التعليمية</label>
            <select
              id="vid-course"
              className="select"
              value={courseId || courses[0]?.id || ''}
              onChange={(e) => handleCourseChange(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.titleAr}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="vid-unit">الوحدة التعليمية</label>
            <select
              id="vid-unit"
              className="select"
              value={unitId || selectedCourse?.units[0]?.id || ''}
              onChange={(e) => setUnitId(e.target.value)}
            >
              {(selectedCourse?.units || []).map((u) => (
                <option key={u.id} value={u.id}>{u.titleAr}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2" style={{ gap: '0.9rem' }}>
          <div className="field">
            <label htmlFor="vid-title">عنوان الدرس والفيديو</label>
            <input
              id="vid-title"
              className="input"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: حل معادلة شرودنغر للمذبذب التوافقي الكمومي"
            />
          </div>
          <div className="field">
            <label htmlFor="vid-eq">المعادلة الرياضية المحورية (LaTeX — اختياري)</label>
            <input
              id="vid-eq"
              className="input mono"
              dir="ltr"
              value={equationLatex}
              onChange={(e) => setEquationLatex(e.target.value)}
              placeholder="E_n = \hbar\omega(n + 1/2)"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="vid-desc">وصف الدرس</label>
          <textarea
            id="vid-desc"
            className="textarea"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="اشرح محتوى الدرس وأهدافه العلمية..."
          />
        </div>

        <div className="grid-2" style={{ gap: '0.9rem' }}>
          <div className="field">
            <label htmlFor="vid-summary">ملخص الدرس</label>
            <textarea
              id="vid-summary"
              className="textarea"
              style={{ minBlockSize: 80 }}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="الخلاصة الفيزيائية للدرس..."
            />
          </div>
          <div className="field">
            <label htmlFor="vid-notes">ملاحظات الأستاذ Likardo</label>
            <textarea
              id="vid-notes"
              className="textarea"
              style={{ minBlockSize: 80 }}
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="تنبيهات أو توصيات للطلاب..."
            />
          </div>
        </div>

        <div className="grid-4" style={{ gap: '0.85rem' }}>
          <div className="field">
            <label htmlFor="vid-term">الفصل الدراسي</label>
            <input id="vid-term" className="input" value={term} onChange={(e) => setTerm(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="vid-diff">مستوى الصعوبة</label>
            <select
              id="vid-diff"
              className="select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT')}
            >
              <option value="BEGINNER">LEVEL 01 — أساسي (FOUNDATION)</option>
              <option value="INTERMEDIATE">LEVEL 02 — متوسط (INTERMEDIATE)</option>
              <option value="ADVANCED">LEVEL 03 — متقدم (ADVANCED)</option>
              <option value="EXPERT">LEVEL 04 — متخصص (EXPERT)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="vid-order">ترتيب الدرس</label>
            <input
              id="vid-order"
              type="number"
              min={1}
              className="input mono"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="vid-dur">المدة (بالثواني)</label>
            <input
              id="vid-dur"
              type="number"
              min={10}
              className="input mono"
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
            />
          </div>
        </div>

        {/* Video Upload or External Streaming Source */}
        <div className="glass-panel" style={{ padding: '1rem', marginBlockEnd: '1.1rem', display: 'grid', gap: '0.85rem' }}>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="field" style={{ marginBlockEnd: 0 }}>
              <label htmlFor="vid-provider">مصدر استضافة الفيديو</label>
              <select
                id="vid-provider"
                className="select"
                value={provider}
                onChange={(e) => setProvider(e.target.value as typeof provider)}
              >
                <option value="LOCAL">رفع مباشر إلى خادم التخزين (MP4/WebM)</option>
                <option value="HLS">بث تكيفي HLS (.m3u8 — Cloudflare Stream / Mux)</option>
                <option value="EXTERNAL">رابط فيديو خارجي آمن (S3 / R2 / CDN)</option>
                <option value="YOUTUBE">رابط تضمين YouTube</option>
                <option value="VIMEO">رابط تضمين Vimeo</option>
              </select>
            </div>
            <div className="field" style={{ marginBlockEnd: 0 }}>
              <label htmlFor="vid-source">مسار أو رابط الفيديو الرئيسي (720p)</label>
              <input
                id="vid-source"
                className="input mono"
                dir="ltr"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="ارفع فيديو بالأسفل أو ألصق رابط البث الآمن..."
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="field" style={{ marginBlockEnd: 0 }}>
              <label htmlFor="vid-360">رابط جودة 360p (اختياري)</label>
              <input id="vid-360" className="input mono" dir="ltr" value={source360} onChange={(e) => setSource360(e.target.value)} />
            </div>
            <div className="field" style={{ marginBlockEnd: 0 }}>
              <label htmlFor="vid-1080">رابط جودة 1080p HD (اختياري)</label>
              <input id="vid-1080" className="input mono" dir="ltr" value={source1080} onChange={(e) => setSource1080(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>{uploading === 'video' ? 'جارٍ رفع الفيديو...' : 'رفع ملف فيديو (MP4/WebM)'}</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                className="visually-hidden"
                onChange={(e) => handleUpload(e.target.files?.[0], 'video')}
              />
            </label>

            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>{uploading === 'image' ? 'جارٍ رفع الصورة...' : 'رفع صورة مصغرة'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="visually-hidden"
                onChange={(e) => handleUpload(e.target.files?.[0], 'image')}
              />
            </label>

            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>{uploading === 'pdf' ? 'جارٍ رفع PDF...' : pdfAttachment ? `تم إرفاق: ${pdfAttachment.fileName}` : 'إرفاق ملف PDF للدرس'}</span>
              <input
                type="file"
                accept="application/pdf"
                className="visually-hidden"
                onChange={(e) => handleUpload(e.target.files?.[0], 'pdf')}
              />
            </label>
          </div>
        </div>

        {/* Dynamic Video Explanation Parts Builder */}
        <div
          className="glass-panel"
          style={{
            padding: '1rem',
            marginBlockEnd: '1.15rem',
            borderColor: 'rgba(56, 189, 248, 0.3)',
            display: 'grid',
            gap: '0.8rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: 'var(--electric)' }}>
              <Layers size={17} />
              <span>تقسيم الفيديو إلى أجزاء شرح (تظهر في محرك البحث للطلاب)</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addPartRow}>
              <Plus size={14} /> إضافة جزء شرح
            </button>
          </div>

          {parts.map((part, idx) => (
            <div
              key={idx}
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(4, 9, 24, 0.72)',
                border: '1px solid var(--border-subtle)',
                display: 'grid',
                gap: '0.65rem',
              }}
            >
              <div className="grid-2" style={{ gap: '0.65rem' }}>
                <input
                  className="input"
                  value={part.titleAr}
                  onChange={(e) => updatePartRow(idx, { titleAr: e.target.value })}
                  placeholder={`عنوان الجزء ${idx + 1} (مثال: اشتقاق معادلة شرودنغر)`}
                  aria-label={`عنوان الجزء ${idx + 1}`}
                />
                <input
                  className="input"
                  value={part.summary}
                  onChange={(e) => updatePartRow(idx, { summary: e.target.value })}
                  placeholder="وصف مختصر لهذا الجزء (اختياري)"
                  aria-label={`وصف الجزء ${idx + 1}`}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                  <span>يبدأ (ثانية):</span>
                  <input
                    type="number"
                    min={0}
                    className="input mono"
                    style={{ inlineSize: 90, minBlockSize: 36 }}
                    value={part.startSec}
                    onChange={(e) => updatePartRow(idx, { startSec: Number(e.target.value) })}
                  />
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                  <span>ينتهي (ثانية):</span>
                  <input
                    type="number"
                    min={0}
                    className="input mono"
                    style={{ inlineSize: 90, minBlockSize: 36 }}
                    value={part.endSec}
                    onChange={(e) => updatePartRow(idx, { endSec: Number(e.target.value) })}
                  />
                </label>
                {parts.length > 1 && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removePartRow(idx)}>
                    <Trash2 size={13} /> حذف الجزء
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} style={{ accentColor: '#38bdf8' }} />
            <span>نشر الدرس فوراً للطلاب (مجاني 100%)</span>
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting || Boolean(uploading)}>
            <Plus size={16} />
            <span>{submitting ? 'جارٍ حفظ الدرس...' : 'نشر الفيديو وأجزاء الشرح'}</span>
          </button>
        </div>
      </form>

      {/* Lessons Inventory Table */}
      <div className="glass-card" style={{ padding: 'clamp(1.1rem, 2.5vw, 1.4rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBlockEnd: '1rem' }}>
          <h2 style={{ fontSize: '1.15rem' }}>جميع الدروس والفيديوهات ({filtered.length})</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flex: '1 1 280px', justifyContent: 'flex-end' }}>
            <input
              type="search"
              className="input"
              style={{ minBlockSize: 38, flex: '1 1 180px' }}
              placeholder="بحث بعنوان الدرس أو أجزاء الشرح..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="select"
              style={{ minBlockSize: 38, flex: '1 1 160px' }}
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              aria-label="تصفية حسب الدورة"
            >
              <option value="">كل الدورات</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.titleAr}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">الدرس</th>
                <th scope="col">الدورة / الوحدة</th>
                <th scope="col">أجزاء الشرح</th>
                <th scope="col">المشاهدات</th>
                <th scope="col">الحالة</th>
                <th scope="col">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/lessons/${l.id}`} style={{ fontWeight: 700, color: '#7dd3fc' }}>
                      {l.titleAr}
                    </Link>
                    <div className="text-muted mono" style={{ fontSize: '0.75rem' }}>
                      {l.video?.provider || 'LOCAL'} • {formatDuration(l.durationSec)}
                    </div>
                  </td>
                  <td>
                    <div>{l.course.titleAr}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{l.unit.titleAr}</div>
                  </td>
                  <td>
                    <span className="badge badge-purple">{l.parts?.length || 0} أجزاء</span>
                  </td>
                  <td className="mono">{l.viewCount}</td>
                  <td>
                    <span className={`badge ${l.isPublished ? 'badge-green' : 'badge-red'}`}>
                      {l.isPublished ? 'منشور • مجاني' : 'مخفي'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => togglePublish(l)}
                        aria-label={l.isPublished ? 'إخفاء الدرس' : 'نشر الدرس'}
                      >
                        {l.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <DangerButton
                        icon={<Trash2 size={14} aria-hidden="true" />}
                        confirmLabel="تأكيد الحذف؟"
                        onConfirmedClick={() => deleteLesson(l.id)}
                      >
                        حذف
                      </DangerButton>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    <Search size={20} style={{ marginInline: 'auto', marginBlockEnd: '0.4rem' }} />
                    <div>لا توجد دروس مطابقة</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
