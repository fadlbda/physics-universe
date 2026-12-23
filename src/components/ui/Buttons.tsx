'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronDown,
  Download,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';

export type ButtonStatus = 'idle' | 'loading' | 'success' | 'error';

interface BaseBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  status?: ButtonStatus;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

function sizeClass(size?: 'sm' | 'md' | 'lg') {
  if (size === 'sm') return 'btn-sm';
  if (size === 'lg') return 'btn-lg';
  return '';
}

function statusClass(status?: ButtonStatus) {
  if (status === 'success') return 'btn-state-success';
  if (status === 'error') return 'btn-state-error';
  return '';
}

function renderStateIcon(loading: boolean, status: ButtonStatus | undefined, icon: React.ReactNode) {
  if (loading || status === 'loading') return <Loader2 size={18} className="animate-spin" aria-hidden="true" />;
  if (status === 'success') return <Check size={18} aria-hidden="true" />;
  if (status === 'error') return <AlertCircle size={18} aria-hidden="true" />;
  return icon;
}

/** 1. Primary Button — 50px height */
export function PrimaryButton({
  children,
  loading = false,
  status = 'idle',
  disabled,
  icon,
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: BaseBtnProps) {
  const isBusy = loading || status === 'loading';
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`btn btn-primary ${sizeClass(size)} ${statusClass(status)} ${className}`.trim()}
      {...props}
    >
      {renderStateIcon(loading, status, icon)}
      <span>{children}</span>
    </button>
  );
}

/** 2. Secondary Button — 44px height */
export function SecondaryButton({
  children,
  loading = false,
  status = 'idle',
  disabled,
  icon,
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: BaseBtnProps) {
  const isBusy = loading || status === 'loading';
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`btn btn-secondary ${sizeClass(size)} ${statusClass(status)} ${className}`.trim()}
      {...props}
    >
      {renderStateIcon(loading, status, icon)}
      <span>{children}</span>
    </button>
  );
}

/** 3. Outline Button — 44px height */
export function OutlineButton({
  children,
  loading = false,
  status = 'idle',
  disabled,
  icon,
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: BaseBtnProps) {
  const isBusy = loading || status === 'loading';
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`btn btn-outline ${sizeClass(size)} ${statusClass(status)} ${className}`.trim()}
      {...props}
    >
      {renderStateIcon(loading, status, icon)}
      <span>{children}</span>
    </button>
  );
}

/** 4. Icon Button — 42px square */
export function IconButton({
  icon,
  label,
  loading = false,
  status = 'idle',
  disabled,
  active = false,
  className = '',
  type = 'button',
  ...props
}: Omit<BaseBtnProps, 'children'> & { label: string; active?: boolean }) {
  const isBusy = loading || status === 'loading';
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      className={`btn btn-icon ${active ? 'btn-primary' : 'btn-ghost'} ${statusClass(status)} ${className}`.trim()}
      {...props}
    >
      {renderStateIcon(loading, status, icon)}
    </button>
  );
}

/** 5. Navigation Button */
export function NavigationButton({
  href,
  children,
  icon,
  active = false,
  onClick,
  className = '',
}: {
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`nav-link ${className}`.trim()}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}

/** 6. Scientific Action Button */
export function ScientificActionButton({
  children,
  loading = false,
  status = 'idle',
  disabled,
  icon,
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: BaseBtnProps) {
  const isBusy = loading || status === 'loading';
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`btn btn-secondary ${sizeClass(size)} ${statusClass(status)} ${className}`.trim()}
      style={{ borderColor: 'var(--border-gold)' }}
      {...props}
    >
      {renderStateIcon(loading, status, icon || <Sparkles size={18} style={{ color: 'var(--gold)' }} aria-hidden="true" />)}
      <span>{children}</span>
    </button>
  );
}

/** 7. Save Button (Bookmark / Save with instant saved visual state) */
export function SaveButton({
  saved = false,
  loading = false,
  label = 'حفظ في مكتبتي',
  savedLabel = 'محفوظ في مكتبتي',
  onClick,
  size = 'sm',
  className = '',
}: {
  saved?: boolean;
  loading?: boolean;
  label?: string;
  savedLabel?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      aria-pressed={saved}
      onClick={onClick}
      className={`btn ${saved ? 'btn-state-success' : 'btn-outline'} ${sizeClass(size)} ${className}`.trim()}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      )}
      <span>{saved ? savedLabel : label}</span>
    </button>
  );
}

/** 8. Download Button (Anchor or Action) */
export function DownloadButton({
  href,
  children = 'تنزيل',
  size = 'sm',
  className = '',
  external = false,
}: {
  href: string;
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`btn btn-secondary ${sizeClass(size)} ${className}`.trim()}
    >
      <Download size={16} aria-hidden="true" />
      <span>{children}</span>
    </a>
  );
}

/** 9. Search Button — 50px height */
export function SearchButton({
  children = 'بحث',
  loading = false,
  disabled,
  className = '',
  type = 'submit',
  ...props
}: BaseBtnProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`btn btn-primary ${className}`.trim()}
      {...props}
    >
      {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

/** 10. Danger / Delete Button with two-step double-click guard */
export function DangerButton({
  children,
  confirmLabel = 'تأكيد الحذف؟',
  onConfirmedClick,
  loading = false,
  disabled,
  icon,
  size = 'sm',
  className = '',
}: {
  children: React.ReactNode;
  confirmLabel?: string;
  onConfirmedClick: () => void | Promise<void>;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async () => {
    if (busy || loading || disabled) return;
    if (!armed) {
      setArmed(true);
      timerRef.current = setTimeout(() => setArmed(false), 4500);
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setArmed(false);
    setBusy(true);
    try {
      await onConfirmedClick();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || loading || busy}
      aria-busy={loading || busy || undefined}
      onClick={handleClick}
      className={`btn btn-danger ${sizeClass(size)} ${className}`.trim()}
      style={armed ? { borderColor: '#fb7185', boxShadow: '0 0 0 2px rgba(251,113,133,0.35)' } : undefined}
    >
      {loading || busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : icon}
      <span>{armed ? confirmLabel : children}</span>
    </button>
  );
}

/** Dropdown Navigation / Action Button */
export function DropdownButton({
  label,
  icon,
  items,
  align = 'end',
  active = false,
}: {
  label: string;
  icon?: React.ReactNode;
  items: Array<{
    id: string;
    label: string;
    href?: string;
    onSelect?: () => void;
    badge?: string;
    icon?: React.ReactNode;
  }>;
  align?: 'start' | 'end';
  active?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className={`nav-link ${open || active ? 'nav-link-active' : ''}`}
        style={{ background: open || active ? 'var(--gold-soft)' : 'transparent', border: open || active ? '1px solid var(--border-gold)' : '1px solid transparent' }}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="glass-card"
          style={{
            position: 'absolute',
            insetBlockStart: 'calc(100% + 8px)',
            insetInlineEnd: align === 'end' ? 0 : undefined,
            insetInlineStart: align === 'start' ? 0 : undefined,
            minInlineSize: 245,
            padding: 8,
            display: 'grid',
            gap: 4,
            zIndex: 220,
          }}
        >
          {items.map((item) =>
            item.href ? (
              <Link
                key={item.id}
                href={item.href}
                role="menuitem"
                className="nav-link"
                style={{ justifyContent: 'space-between', minBlockSize: 42, paddingInline: 12 }}
                onClick={() => setOpen(false)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge && <span className="badge badge-gold">{item.badge}</span>}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className="nav-link"
                style={{ justifyContent: 'space-between', minBlockSize: 42, paddingInline: 12, border: 0, background: 'transparent', width: '100%' }}
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge && <span className="badge badge-gold">{item.badge}</span>}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
