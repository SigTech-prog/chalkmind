import { toPng } from 'html-to-image';
import type { BoardElement, LessonSession } from '../types';
import { escapeHtml, renderLatexToHtml, renderMixedTextToHtml } from './mathEval';

function triggerDownload(filename: string, content: string | Blob, mime = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeSlug(title: string): string {
  return (title || 'chalkmind-lesson')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'chalkmind-lesson';
}

export async function exportBoardAsPng(node: HTMLElement, title: string, isDark: boolean) {
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: isDark ? '#111827' : '#FAF9F5',
    filter: (el) => {
      if (el instanceof HTMLElement && el.dataset.exportIgnore === 'true') return false;
      return true;
    },
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(`${safeSlug(title)}-board.png`, blob, 'image/png');
}

function elementToOfflineHtml(el: BoardElement): string {
  switch (el.type) {
    case 'title':
      return `<h2 class="el-title">${escapeHtml(el.text)}</h2>`;
    case 'text':
      return `<p class="el-text ${el.style === 'handwritten' ? 'hand' : ''}">${renderMixedTextToHtml(el.text)}</p>`;
    case 'equation':
      return `<div class="el-eq ${el.highlight ? 'hl' : ''}">${renderLatexToHtml(el.latex, true)}${el.label ? `<div class="eq-label">${escapeHtml(el.label)}</div>` : ''}</div>`;
    case 'step':
      return `<div class="el-step"><span class="step-num">${el.number}</span><div><strong>${escapeHtml(el.title)}</strong>${el.latex ? `<div class="step-eq">${renderLatexToHtml(el.latex, false)}</div>` : ''}${el.text ? `<p>${renderMixedTextToHtml(el.text)}</p>` : ''}</div></div>`;
    case 'callout':
      return `<div class="el-callout tone-${el.tone || 'insight'}"><strong>${escapeHtml(el.title)}</strong><p>${renderMixedTextToHtml(el.text)}</p></div>`;
    case 'table':
      return `<div class="el-table-wrap">${el.title ? `<h4>${escapeHtml(el.title)}</h4>` : ''}<table><thead><tr>${el.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${el.rows.map((r) => `<tr>${r.map((c) => `<td>${renderMixedTextToHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'graph':
      return `<div class="el-card"><h4>${escapeHtml(el.title || 'Computed Graph')}</h4><p class="muted">Functions: ${el.functions.map((f) => `<code>${escapeHtml(f.expr)}</code>`).join(', ')}</p></div>`;
    case 'diagram':
      return `<div class="el-card"><h4>${escapeHtml(el.title || `${el.diagramType} diagram`)}</h4><p class="muted">Visual diagram type: ${escapeHtml(el.diagramType)}</p></div>`;
    case 'image':
      return `<div class="el-card"><h4>${escapeHtml(el.title || el.alt || 'Illustration')}</h4>${el.src ? `<img src="${escapeHtml(el.src)}" alt="${escapeHtml(el.alt || '')}" style="max-width:100%;border-radius:10px;margin:8px 0" />` : ''}${el.caption ? `<p class="muted">${escapeHtml(el.caption)}</p>` : ''}</div>`;
  }
}

export function exportLessonAsOfflineHtml(session: LessonSession) {
  const pagesHtml = session.pages
    .map(
      (page, i) => `
      <section class="page">
        <div class="page-badge">Page ${i + 1} · ${escapeHtml(page.title)}</div>
        ${page.elements.map(elementToOfflineHtml).join('\n')}
      </section>`
    )
    .join('\n');

  const transcriptHtml = session.messages
    .map(
      (m) => `
      <div class="msg ${m.role}">
        <div class="msg-role">${m.role === 'assistant' ? 'Chalkmind Tutor' : 'Student'}${m.isInterrupt ? ' · Raised Hand' : ''}</div>
        <div>${renderMixedTextToHtml(m.content)}</div>
      </div>`
    )
    .join('\n');

  const recapHtml = session.recap
    ? `
    <section class="recap">
      <h2>Recap Notes &amp; Active-Recall Quiz</h2>
      <p>${renderMixedTextToHtml(session.recap.summary)}</p>
      <h3>Key Takeaways</h3>
      <ul>${session.recap.keyTakeaways.map((t) => `<li>${renderMixedTextToHtml(t)}</li>`).join('')}</ul>
      ${
        session.recap.formulas.length
          ? `<h3>Key Formulas</h3>${session.recap.formulas
              .map(
                (f) => `<div class="el-eq"><strong>${escapeHtml(f.name)}</strong>${renderLatexToHtml(f.latex, true)}${f.note ? `<div class="eq-label">${escapeHtml(f.note)}</div>` : ''}</div>`
              )
              .join('')}`
          : ''
      }
      ${
        session.recap.commonTraps.length
          ? `<h3>Common Exam Traps</h3><ul class="traps">${session.recap.commonTraps.map((t) => `<li>${renderMixedTextToHtml(t)}</li>`).join('')}</ul>`
          : ''
      }
      <h3>Quiz Review</h3>
      ${session.recap.quiz
        .map(
          (q, idx) => `<div class="quiz-item">
          <p><strong>Q${idx + 1}.</strong> ${renderMixedTextToHtml(q.prompt)}</p>
          ${q.options ? `<ol>${q.options.map((o, oi) => `<li class="${oi === q.answerIndex ? 'correct' : ''}">${renderMixedTextToHtml(o)}</li>`).join('')}</ol>` : `<p><em>Sample answer:</em> ${renderMixedTextToHtml(q.sampleAnswer || '')}</p>`}
          <p class="muted">${renderMixedTextToHtml(q.explanation)}</p>
        </div>`
        )
        .join('')}
    </section>`
    : '';

  const html = `<!doctype html>
<html lang="${session.language}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(session.title)} — Chalkmind Offline Export</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#FAF9F5;color:#171923;max-width:900px;margin:0 auto;padding:32px 20px;line-height:1.6}
  header{border-bottom:2px solid #e5e2d8;padding-bottom:16px;margin-bottom:28px}
  .meta{color:#64748b;font-size:14px}
  .page{background:#fff;border:1px solid #e5e2d8;border-radius:16px;padding:24px;margin-bottom:24px;box-shadow:0 4px 14px rgba(15,23,42,.04)}
  .page-badge{display:inline-block;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:14px}
  .el-title{font-family:Georgia,serif;margin:8px 0 12px;border-bottom:3px solid #2563eb;display:inline-block;padding-bottom:4px}
  .el-eq{background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px 16px;margin:12px 0;text-align:center}
  .el-eq.hl{background:#eff6ff;border-color:#93c5fd}
  .eq-label{font-size:12px;color:#64748b;margin-top:4px}
  .el-step{display:flex;gap:12px;margin:12px 0;padding:12px;background:#fafaf9;border-radius:12px;border:1px solid #e7e5e4}
  .step-num{width:28px;height:28px;border-radius:999px;background:#1e293b;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0}
  .el-callout{border-left:4px solid #2563eb;background:#eff6ff;padding:12px 16px;border-radius:8px;margin:12px 0}
  .el-callout.tone-trap{border-color:#e11d48;background:#fff1f2}
  .el-callout.tone-tip{border-color:#059669;background:#ecfdf5}
  .el-card{border:1px solid #e2e8f0;background:#f8fafc;padding:14px;border-radius:12px;margin:12px 0}
  table{width:100%;border-collapse:collapse;margin:10px 0}
  th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left;font-size:14px}
  th{background:#f1f5f9}
  .msg{padding:12px 14px;border-radius:12px;margin:8px 0;border:1px solid #e5e2d8}
  .msg.user{background:#eff6ff}
  .msg.assistant{background:#fff}
  .msg-role{font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:4px}
  .quiz-item{background:#fff;border:1px solid #e5e2d8;padding:14px;border-radius:12px;margin:10px 0}
  .correct{font-weight:700;color:#059669}
  .muted{color:#64748b;font-size:13px}
  footer{text-align:center;color:#94a3b8;font-size:12px;margin-top:40px}
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(session.title)}</h1>
    <div class="meta">${escapeHtml(session.subject)} · ${session.mode.toUpperCase()} Mode · Language: ${session.language.toUpperCase()} · Saved ${new Date(session.updatedAt).toLocaleString()}</div>
  </header>
  ${pagesHtml}
  ${recapHtml}
  <section>
    <h2>Lesson Transcript</h2>
    ${transcriptHtml}
  </section>
  <footer>Exported from Chalkmind — Offline Study Bundle</footer>
</body>
</html>`;

  triggerDownload(`${safeSlug(session.title)}-offline.html`, html, 'text/html;charset=utf-8');
}

export function exportLessonAsMarkdown(session: LessonSession) {
  const lines: string[] = [
    `# ${session.title}`,
    `> Subject: ${session.subject} | Mode: ${session.mode} | Language: ${session.language}`,
    '',
  ];

  session.pages.forEach((page, i) => {
    lines.push(`## Page ${i + 1}: ${page.title}`, '');
    page.elements.forEach((el) => {
      if (el.type === 'title') lines.push(`### ${el.text}`, '');
      else if (el.type === 'text') lines.push(el.text, '');
      else if (el.type === 'equation') lines.push(`$$${el.latex}$$`, el.label ? `*${el.label}*` : '', '');
      else if (el.type === 'step') lines.push(`**Step ${el.number}: ${el.title}**`, el.latex ? `$$${el.latex}$$` : '', el.text || '', '');
      else if (el.type === 'callout') lines.push(`> **${el.title}**: ${el.text}`, '');
      else if (el.type === 'table') {
        if (el.title) lines.push(`**${el.title}**`);
        lines.push(`| ${el.headers.join(' | ')} |`);
        lines.push(`| ${el.headers.map(() => '---').join(' | ')} |`);
        el.rows.forEach((r) => lines.push(`| ${r.join(' | ')} |`));
        lines.push('');
      }
    });
  });

  if (session.recap) {
    lines.push('---', '## Recap Notes', '', session.recap.summary, '');
    lines.push('### Key Takeaways');
    session.recap.keyTakeaways.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
    if (session.recap.commonTraps.length) {
      lines.push('### Common Exam Traps');
      session.recap.commonTraps.forEach((t) => lines.push(`- ${t}`));
      lines.push('');
    }
  }

  triggerDownload(`${safeSlug(session.title)}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
}
