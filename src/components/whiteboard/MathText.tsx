import React, { useMemo } from 'react';
import { renderLatexToHtml, renderMixedTextToHtml } from '../../lib/mathEval';

interface MathBlockProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathBlock: React.FC<MathBlockProps> = ({ latex, display = true, className = '' }) => {
  const html = useMemo(() => renderLatexToHtml(latex, display), [latex, display]);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MixedTextProps {
  text: string;
  className?: string;
}

export const MixedText: React.FC<MixedTextProps> = ({ text, className = '' }) => {
  const html = useMemo(() => renderMixedTextToHtml(text), [text]);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
