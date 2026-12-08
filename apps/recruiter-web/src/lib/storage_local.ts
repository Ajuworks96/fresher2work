import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const UPLOAD_ROOT = path.join(process.cwd(), 'data', 'uploads');

const ALLOWED_EXTENSIONS: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_ROOT)) {
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  }
}

export function sanitizeStoredFileName(rawName: string): string {
  const base = path.basename(rawName || 'file.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_EXTENSIONS[ext]) {
    throw new Error(`Unsupported file type "${ext}". Allowed: PDF, PNG, JPG, WEBP, DOC, DOCX.`);
  }
  const stem = path.basename(base, ext).slice(0, 60) || 'document';
  const suffix = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}_${suffix}_${stem}${ext}`;
}

export async function saveUploadedBuffer(
  fileName: string,
  buffer: Buffer
): Promise<{ storedName: string; fileSize: number; mimeType: string; publicPath: string }> {
  if (buffer.byteLength === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.byteLength > MAX_FILE_BYTES) {
    throw new Error('File exceeds maximum allowed size of 15MB.');
  }

  ensureUploadDir();
  const storedName = sanitizeStoredFileName(fileName);
  const targetPath = path.join(UPLOAD_ROOT, storedName);
  fs.writeFileSync(targetPath, buffer);

  const ext = path.extname(storedName).toLowerCase();
  return {
    storedName,
    fileSize: buffer.byteLength,
    mimeType: ALLOWED_EXTENSIONS[ext] || 'application/octet-stream',
    publicPath: `/api/v1/storage/files/${encodeURIComponent(storedName)}`,
  };
}

export function readStoredFile(requestedName: string): {
  buffer: Buffer;
  mimeType: string;
  safeName: string;
} | null {
  const safeName = path.basename(requestedName || '');
  if (!safeName || safeName.includes('..') || safeName.startsWith('.')) {
    return null;
  }
  const ext = path.extname(safeName).toLowerCase();
  if (!ALLOWED_EXTENSIONS[ext]) {
    return null;
  }
  const targetPath = path.join(UPLOAD_ROOT, safeName);
  if (!fs.existsSync(targetPath)) {
    return null;
  }
  return {
    buffer: fs.readFileSync(targetPath),
    mimeType: ALLOWED_EXTENSIONS[ext] || 'application/octet-stream',
    safeName,
  };
}
