'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, HelpCircle, Plus } from 'lucide-react';
import { useApp } from './AppProvider';
import { PrimaryButton } from './ui/Buttons';

interface AdminBookRow {
  id: string;
  titleAr: string;
  title: string;
  author: string;
  year: number;
  field: string;
  level: string;
  avgRating: number;
}

export function AdminBooksAndQuestionsManager({ mode }: { mode: 'books' | 'questions' }) {
  const { notify } = useApp();
  const [books, setBooks] = useState<AdminBookRow[]>([]);
  const [qbTotal, setQbTotal] = useState(0);
  const [qbBreakdown, setQbBreakdown] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);

  // Add Book Form
  const [bTitle, setBTitle] = useState('');
  const [bTitleAr, setBTitleAr] = useState('');
  const [bAuthor, setBAuthor] = useState('');
  const [bYear, setBYear] = useState(2024);
  const [bField, setBField] = useState('PHYSICS');
  const [bLevel, setBLevel] = useState('INTERMEDIATE');
  const [bLegalUrl, setBLegalUrl] = useState('https://openlibrary.org/');
  const [bDesc, setBDesc] = useState('');

  // Add Question Form
  const [qField, setQField] = useState('PHYSICS');
  const [qTopic, setQTopic] = useState('قوانين نيوتن');
  const [qDiff, setQDiff] = useState('LEVEL_2');
  const [qText, setQText] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qOpt4, setQOpt4] = useState('');
  const [qCorrect, setQCorrect] = useState('');
  const [qEq, setQEq] = useState('F = m a');
  const [qHint, setQHint] = useState('');
  const [qSol, setQSol] = useState('');

  const loadData = useCallback(async () => {
    if (mode === 'books') {
      const res = await fetch('/api/books');
      if (res.ok) {
        const d = await res.json();
        setBooks(d.books || []);
      }
    } else {
      const res = await fetch('/api/question-bank?limit=6');
      if (res.ok) {
        const d = await res.json();
        setQbTotal(d.total || 0);
        setQbBreakdown(d.fieldBreakdown || {});
      }
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bTitle,
          titleAr: bTitleAr,
          author: bAuthor,
          year: Number(bYear),
          field: bField,
          level: bLevel,
          legalUrl: bLegalUrl,
          description: bDesc,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        notify(d.error || 'تعذر إضافة الكتاب', 'error');
        return;
      }
      notify('تمت إضافة الكتاب العلمي إلى المكتبة العالمية بنجاح', 'success');
      setBTitle('');
      setBTitleAr('');
      setBAuthor('');
      setBDesc('');
      loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = [qOpt1, qOpt2, qOpt3, qOpt4].map((x) => x.trim()).filter(Boolean);
    if (options.length < 2) {
      notify('أدخل خيارين على الأقل للسؤال', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/question-bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          field: qField,
          topic: qTopic,
          difficulty: qDiff,
          type: 'MCQ',
          questionText: qText,
          options,
          correctAnswer: qCorrect || options[0],
          equationLatex: qEq,
          hint: qHint,
          detailedSolution: qSol,
          scientificExplanation: qSol,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        notify(d.error || 'تعذر إضافة السؤال', 'error');
        return;
      }
      notify(`تمت إضافة السؤال (${d.question.code}) إلى بنك الأسئلة بنجاح`, 'success');
      setQText('');
      setQOpt1('');
      setQOpt2('');
      setQOpt3('');
      setQOpt4('');
      setQCorrect('');
      setQHint('');
      setQSol('');
      loadData();
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'books') {
    return (
      <div style={{ display: 'grid', gap: 20 }}>
        <form onSubmit={handleAddBook} className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} className="text-gold" aria-hidden="true" />
            إدارة وإضافة الكتب العلمية (1900–2026)
          </h2>
          <div className="grid-3">
            <div className="field">
              <label htmlFor="bk-ar">عنوان الكتاب بالعربية</label>
              <input id="bk-ar" className="input" required value={bTitleAr} onChange={(e) => setBTitleAr(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="bk-en">العنوان الأصلي (English)</label>
              <input id="bk-en" className="input" required value={bTitle} onChange={(e) => setBTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="bk-auth">المؤلف</label>
              <input id="bk-auth" className="input" required value={bAuthor} onChange={(e) => setBAuthor(e.target.value)} />
            </div>
          </div>
          <div className="grid-4">
            <div className="field">
              <label htmlFor="bk-yr">سنة النشر</label>
              <input id="bk-yr" type="number" min={1900} max={2026} className="input" required value={bYear} onChange={(e) => setBYear(Number(e.target.value))} />
            </div>
            <div className="field">
              <label htmlFor="bk-fld">التخصص</label>
              <select id="bk-fld" className="select" value={bField} onChange={(e) => setBField(e.target.value)}>
                <option value="PHYSICS">الفيزياء</option>
                <option value="QUANTUM">ميكانيكا الكم</option>
                <option value="RELATIVITY">النسبية</option>
                <option value="MATHEMATICS">الرياضيات</option>
                <option value="MECHANICS">الميكانيكا</option>
                <option value="ASTRONOMY">الفلك</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="bk-lvl">المستوى</label>
              <select id="bk-lvl" className="select" value={bLevel} onChange={(e) => setBLevel(e.target.value)}>
                <option value="BEGINNER">تأسيسي</option>
                <option value="INTERMEDIATE">متوسط</option>
                <option value="ADVANCED">متقدم</option>
                <option value="EXPERT">متخصص</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="bk-url">الرابط القانوني الرسمي</label>
              <input id="bk-url" type="url" className="input" required value={bLegalUrl} onChange={(e) => setBLegalUrl(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="bk-desc">وصف علمي للكتاب</label>
            <textarea id="bk-desc" className="textarea" required value={bDesc} onChange={(e) => setBDesc(e.target.value)} />
          </div>
          <div>
            <PrimaryButton type="submit" loading={busy} icon={<Plus size={18} aria-hidden="true" />}>
              إضافة الكتاب إلى المكتبة العلمية
            </PrimaryButton>
          </div>
        </form>

        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: '1.05rem', marginBlockEnd: 12 }}>الكتب المسجّلة حالياً ({books.length})</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">الكتاب</th>
                  <th scope="col">المؤلف</th>
                  <th scope="col">السنة</th>
                  <th scope="col">التخصص</th>
                  <th scope="col">التقييم</th>
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.titleAr}</strong></td>
                    <td>{b.author}</td>
                    <td className="mono">{b.year}</td>
                    <td><span className="badge badge-gold">{b.field}</span></td>
                    <td className="mono">{b.avgRating || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={20} className="text-gold" aria-hidden="true" />
            إدارة بنك الأسئلة العلمي ({qbTotal.toLocaleString('en-US')} سؤال في قاعدة البيانات)
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(qbBreakdown).map(([field, count]) => (
            <span key={field} className="badge badge-gold mono">
              {field}: {count}
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleAddQuestion} className="glass-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>إضافة سؤال علمي جديد إلى بنك الأسئلة</h3>
        <div className="grid-3">
          <div className="field">
            <label htmlFor="aq-fld">المجال العلمي</label>
            <select id="aq-fld" className="select" value={qField} onChange={(e) => setQField(e.target.value)}>
              <option value="PHYSICS">الفيزياء</option>
              <option value="MATHEMATICS">الرياضيات</option>
              <option value="MECHANICS">الميكانيكا</option>
              <option value="ASTRONOMY">الفلك</option>
              <option value="QUANTUM">الكم</option>
              <option value="ELECTRICITY">الكهرباء والمغناطيسية</option>
              <option value="THERMO_OPTICS">الحرارة والبصريات</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="aq-top">الموضوع</label>
            <input id="aq-top" className="input" required value={qTopic} onChange={(e) => setQTopic(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="aq-diff">المستوى</label>
            <select id="aq-diff" className="select" value={qDiff} onChange={(e) => setQDiff(e.target.value)}>
              <option value="LEVEL_1">LEVEL 1 — مبتدئ</option>
              <option value="LEVEL_2">LEVEL 2 — أساسي</option>
              <option value="LEVEL_3">LEVEL 3 — متوسط</option>
              <option value="LEVEL_4">LEVEL 4 — متقدم</option>
              <option value="LEVEL_5">LEVEL 5 — خبير</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="aq-txt">نص السؤال العلمي</label>
          <textarea id="aq-txt" className="textarea" required value={qText} onChange={(e) => setQText(e.target.value)} />
        </div>

        <div className="grid-2">
          <div className="field"><label htmlFor="aq-o1">الخيار 1</label><input id="aq-o1" className="input" required value={qOpt1} onChange={(e) => setQOpt1(e.target.value)} /></div>
          <div className="field"><label htmlFor="aq-o2">الخيار 2</label><input id="aq-o2" className="input" required value={qOpt2} onChange={(e) => setQOpt2(e.target.value)} /></div>
          <div className="field"><label htmlFor="aq-o3">الخيار 3</label><input id="aq-o3" className="input" value={qOpt3} onChange={(e) => setQOpt3(e.target.value)} /></div>
          <div className="field"><label htmlFor="aq-o4">الخيار 4</label><input id="aq-o4" className="input" value={qOpt4} onChange={(e) => setQOpt4(e.target.value)} /></div>
        </div>

        <div className="grid-3">
          <div className="field"><label htmlFor="aq-ans">الإجابة الصحيحة (مطابقة لأحد الخيارات)</label><input id="aq-ans" className="input" required value={qCorrect} onChange={(e) => setQCorrect(e.target.value)} /></div>
          <div className="field"><label htmlFor="aq-eq">المعادلة (LaTeX)</label><input id="aq-eq" className="input mono" value={qEq} onChange={(e) => setQEq(e.target.value)} /></div>
          <div className="field"><label htmlFor="aq-hnt">التلميح الواحد</label><input id="aq-hnt" className="input" required value={qHint} onChange={(e) => setQHint(e.target.value)} /></div>
        </div>

        <div className="field">
          <label htmlFor="aq-sol">خطوات الحل والتفسير العلمي</label>
          <textarea id="aq-sol" className="textarea" required value={qSol} onChange={(e) => setQSol(e.target.value)} />
        </div>

        <div>
          <PrimaryButton type="submit" loading={busy} icon={<Plus size={18} aria-hidden="true" />}>
            حفظ السؤال في بنك الأسئلة
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
