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

export async function processUploadedFile(file: File): Promise<AttachmentItem> {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    throw new Error('Only image files are supported. Snap a photo or upload an image of your problem.');
  }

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

export function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
