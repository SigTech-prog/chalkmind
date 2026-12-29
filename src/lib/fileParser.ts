import type { AttachmentItem } from '../types';

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read text file'));
    reader.readAsText(file);
  });
}

async function extractPdfText(file: File): Promise<string> {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    // Disable worker fetch failures in offline/restricted environments cleanly
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
    const buffer = await file.arrayBuffer();
    const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
    const maxPages = Math.min(doc.numPages, 15);
    const chunks: string[] = [];
    for (let p = 1; p <= maxPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();
      const text = content.items
        .map((item: any) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) chunks.push(`[Page ${p}]\n${text}`);
    }
    return chunks.join('\n\n').slice(0, 15000);
  } catch {
    return `(PDF uploaded: ${file.name}. Visual pages can still be sent directly to Gemini Vision.)`;
  }
}

export async function processUploadedFile(file: File): Promise<AttachmentItem> {
  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (isImage) {
    const dataUrl = await readFileAsDataUrl(file);
    return {
      id: uid(),
      name: file.name,
      type: file.type,
      kind: 'image',
      size: file.size,
      dataUrl,
    };
  }

  if (isPdf) {
    const [dataUrl, extractedText] = await Promise.all([
      file.size < 8 * 1024 * 1024 ? readFileAsDataUrl(file) : Promise.resolve(undefined),
      extractPdfText(file),
    ]);
    return {
      id: uid(),
      name: file.name,
      type: 'application/pdf',
      kind: 'pdf',
      size: file.size,
      dataUrl,
      extractedText,
    };
  }

  // Plain text, markdown, CSV, slide exports
  const extractedText = (await readFileAsText(file)).slice(0, 15000);
  return {
    id: uid(),
    name: file.name,
    type: file.type || 'text/plain',
    kind: 'file',
    size: file.size,
    extractedText,
  };
}

export async function fetchUrlAttachment(url: string): Promise<AttachmentItem> {
  const res = await fetch('/api/fetch-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not load URL');
  }
  return {
    id: uid(),
    name: json.title || url,
    type: 'text/html',
    kind: 'url',
    url: json.url || url,
    extractedText: json.text,
  };
}

export function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
