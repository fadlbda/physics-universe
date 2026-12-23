'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

export function MathFormula({
  latex,
  display = true,
  className = '',
}: {
  latex: string;
  display?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    if (!latex) return '';
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false, // Prevents any XSS commands in LaTeX
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!latex) return null;

  return (
    <div
      className={`${display ? 'formula-box' : ''} ${className}`}
      dir="ltr"
      aria-label={`معادلة رياضية: ${latex}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
