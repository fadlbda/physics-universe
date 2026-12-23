'use client';

import React, { useState } from 'react';
import { CheckCircle2, Eye, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { useApp } from './AppProvider';
import { PrimaryButton, SecondaryButton } from './ui/Buttons';

interface PreviewRow {
  index: number;
  titleAr: string;
  courseTitle: string;
  topicLabel: string;
  difficulty: string;
  partsCount: number;
  durationSec: number;
  willPublish: boolean;
}

interface ImportedSummary {
  id: string;
  titleAr: string;
  courseTitle: string;
  topicLabel: string;
  difficulty: string;
  partsCount: number;
  isPublished?: boolean;
}

export function AdminSmartImporter({ onImported }: { onImported: () => void }) {
  const { notify } = useApp();
  const [bulkText, setBulkText] = useState(
    'الطاقة المظلمة والمادة المظلمة — الجزء (2): عدسة الجاذبية وانحناء الضوء | /media/videos/sample-physics.mp4 | 360\nالكائنات الفضائية بين العلم والخرافة — الجزء (3): مفارقة فيرمي | /media/videos/sample-physics.mp4 | 300'
  );
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [publishImmediately, setPublishImmediately] = useState(false);
  const [previewReport, setPreviewReport] = useState<PreviewRow[]>([]);
  const [results, setResults] = useState<ImportedSummary[]>([]);

  const parseItems = () => {
    const rawLines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    return rawLines.map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const titleAr = parts[0] || 'درس علمي جديد';
      const sourceUrl = parts[1] || '/media/videos/sample-physics.mp4';
      const durationSec = Math.max(30, parseInt(parts[2] || '300', 10) || 300);
      const isExternal = /^https?:\/\//i.test(sourceUrl);
      const isYoutube = /youtube\.com|youtu\.be/i.test(sourceUrl);
      return {
        titleAr,
        description: '',
        sourceUrl,
        provider: isYoutube ? 'YOUTUBE' : isExternal ? 'EXTERNAL' : 'LOCAL',
        durationSec,
      };
    });
  };

  const handleMultiFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingFiles(true);
    try {
      const lines: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('kind', 'video');
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        if (res.ok) {
          const data = await res.json();
          const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
          lines.push(`${cleanTitle} | ${data.fileUrl} | 360`);
        }
      }
      if (lines.length > 0) {
        setBulkText((prev) => (prev.trim() ? `${prev.trim()}\n${lines.join('\n')}` : lines.join('\n')));
        setPreviewReport([]);
        notify(`تم رفع ${lines.length} فيديو بنجاح وإضافتها لقائمة التحليل`, 'success');
      }
    } finally {
      setUploadingFiles(false);
    }
  };

  const handlePreview = async () => {
    const items = parseItems();
    if (items.length === 0) {
      notify('أضف سطراً واحداً على الأقل للمعاينة', 'error');
      return;
    }
    setPreviewing(true);
    try {
      const res = await fetch('/api/lessons/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, dryRun: true, publishImmediately }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر إنشاء تقرير المعاينة', 'error');
        return;
      }
      setPreviewReport(data.preview || []);
      notify(`تم إنشاء تقرير المعاينة لعدد ${data.count} درساً — راجعه قبل الاعتماد والحفظ`, 'info');
    } finally {
      setPreviewing(false);
    }
  };

  const handleRunImport = async () => {
    const items = parseItems();
    if (items.length === 0) {
      notify('أضف سطراً واحداً على الأقل للاستيراد', 'error');
      return;
    }
    setImporting(true);
    try {
      const res = await fetch('/api/lessons/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, dryRun: false, publishImmediately }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر استيراد المقاطع', 'error');
        return;
      }
      setResults(data.imported || []);
      setPreviewReport([]);
      notify(
        publishImmediately
          ? `تم حفظ ونشر ${(data.imported || []).length} درساً بنجاح`
          : `تم حفظ ${(data.imported || []).length} درساً كمسودات (غير منشورة) بانتظار مراجعة الأستاذ Likardo`,
        'success'
      );
      onImported();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14, borderColor: 'var(--border-gold)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <span className="badge badge-gold">
            <Sparkles size={13} aria-hidden="true" /> أداة الاستيراد الجماعي الآمن (حتى 120 فيديو دفعة واحدة)
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBlockStart: 6 }}>
            معاينة وتحليل وتقسيم مقاطع الأستاذ Likardo قبل الحفظ
          </h3>
        </div>

        <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
          <Upload size={15} aria-hidden="true" />
          <span>{uploadingFiles ? 'جارٍ رفع الملفات...' : 'رفع عدة ملفات MP4 من جهازك'}</span>
          <input
            type="file"
            accept="video/mp4,video/webm"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => handleMultiFileUpload(e.target.files)}
          />
        </label>
      </div>

      <p className="text-muted" style={{ fontSize: '0.86rem', margin: 0 }}>
        ضع كل مقطع في سطر واحد: <code className="mono">عنوان المقطع | رابط الفيديو أو مساره | المدة بالثواني</code>. الخطوة 1 تعرض تقرير التصنيف والمستوى قبل الحفظ، ولا يُنشر أي درس تلقائياً للطلاب إلا بعد مراجعة الأستاذ.
      </p>

      <label htmlFor="bulk-import-textarea" className="visually-hidden">قائمة المقاطع للاستيراد والتحليل</label>
      <textarea
        id="bulk-import-textarea"
        className="textarea mono"
        style={{ fontSize: '0.84rem', minBlockSize: 110 }}
        value={bulkText}
        onChange={(e) => {
          setBulkText(e.target.value);
          setPreviewReport([]);
        }}
      />

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={publishImmediately}
          onChange={(e) => setPublishImmediately(e.target.checked)}
        />
        <span>نشر الدروس المستوردة فوراً (افتراضياً: تُحفظ كمسودة للمراجعة ولا تُنشر تلقائياً)</span>
      </label>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <SecondaryButton loading={previewing} onClick={handlePreview} icon={<Eye size={16} aria-hidden="true" />}>
          1. معاينة وتقرير التحليل قبل الحفظ
        </SecondaryButton>
        <PrimaryButton
          loading={importing}
          disabled={previewReport.length === 0}
          onClick={handleRunImport}
          icon={<ShieldCheck size={16} aria-hidden="true" />}
        >
          2. اعتماد وحفظ {previewReport.length > 0 ? `(${previewReport.length} درس)` : '(عاين التقرير أولاً)'}
        </PrimaryButton>
      </div>

      {/* Step 1: Preview-Before-Save Report Table */}
      {previewReport.length > 0 && (
        <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 10 }}>
          <strong style={{ color: 'var(--gold)', fontSize: '0.92rem' }}>
            تقرير المعاينة قبل الحفظ ({previewReport.length} درس — لم يُحفظ شيء في قاعدة البيانات بعد):
          </strong>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">العنوان</th>
                  <th scope="col">الدورة المقترحة</th>
                  <th scope="col">المستوى</th>
                  <th scope="col">الأجزاء</th>
                  <th scope="col">حالة النشر</th>
                </tr>
              </thead>
              <tbody>
                {previewReport.map((row) => (
                  <tr key={row.index}>
                    <td className="mono">{row.index}</td>
                    <td><strong>{row.titleAr}</strong></td>
                    <td>{row.courseTitle}</td>
                    <td><span className="badge badge-gold mono">{row.difficulty}</span></td>
                    <td className="mono">{row.partsCount}</td>
                    <td>
                      <span className={`badge ${row.willPublish ? 'badge-emerald' : 'badge-cyan'}`}>
                        {row.willPublish ? 'نشر مباشر' : 'مسودة للمراجعة'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Step 2: Saved Results */}
      {results.length > 0 && (
        <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--emerald)', fontWeight: 700, fontSize: '0.9rem' }}>
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>تم حفظ الدروس التالية في قاعدة البيانات:</span>
          </div>
          {results.map((r) => (
            <div key={r.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, fontSize: '0.84rem', paddingBlock: 6, borderBlockStart: '1px solid var(--border-subtle)' }}>
              <strong>{r.titleAr}</strong>
              <span className="text-muted">
                {r.topicLabel} • <span className="mono text-gold">{r.difficulty}</span> • {r.isPublished ? 'منشور' : 'مسودة للمراجعة'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
