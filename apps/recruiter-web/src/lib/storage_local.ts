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
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true, mode: 0o750 });
  }
}

/**
 * Verifies actual binary magic headers so attackers cannot upload HTML/JS/SVG scripts disguised with a .pdf/.png extension.
 */
function verifyFileMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  switch (ext) {
    case '.pdf':
      return buf.subarray(0, 5).toString('ascii') === '%PDF-';
    case '.png':
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case '.jpg':
    case '.jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case '.webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.doc':
      return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
    case '.docx':
      return buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05);
    default:
      return false;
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
): Promise<{ storedName: string; fileSize: number; mimeType: string; sha256: string; publicPath: string }> {
  if (buffer.byteLength === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.byteLength > MAX_FILE_BYTES) {
    throw new Error('File exceeds maximum allowed size of 15MB.');
  }

  const cleanBase = path.basename(fileName || 'file.pdf');
  const ext = path.extname(cleanBase).toLowerCase();
  if (!ALLOWED_EXTENSIONS[ext]) {
    throw new Error(`Unsupported file type "${ext}". Allowed: PDF, PNG, JPG, WEBP, DOC, DOCX.`);
  }
  if (!verifyFileMagicBytes(ext, buffer)) {
    throw new Error(`File signature mismatch: "${cleanBase}" does not match valid ${ext.toUpperCase()} binary format.`);
  }

  // Reject executable HTML/script smuggling even in malformed headers
  const headText = buffer.subarray(0, Math.min(2048, buffer.byteLength)).toString('utf8').toLowerCase();
  if (headText.includes('<script') || headText.includes('<svg') || headText.includes('<!doctype html')) {
    throw new Error('Active HTML/SVG markup inside uploaded files is blocked for security.');
  }

  ensureUploadDir();
  const storedName = sanitizeStoredFileName(fileName);
  const targetPath = path.join(UPLOAD_ROOT, storedName);
  fs.writeFileSync(targetPath, buffer, { mode: 0o640 });

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return {
    storedName,
    fileSize: buffer.byteLength,
    mimeType: ALLOWED_EXTENSIONS[ext] || 'application/octet-stream',
    sha256,
    publicPath: `/api/v1/storage/files/${encodeURIComponent(storedName)}`,
  };
}

export function readStoredFile(requestedName: string): {
  buffer: Buffer;
  mimeType: string;
  safeName: string;
  isAttachmentPreferred: boolean;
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
    isAttachmentPreferred: ext === '.doc' || ext === '.docx',
  };
}

/**
 * Permanently erases a stored upload from disk (DPDP Right to Erasure).
 */
export function deleteStoredFileByUrlOrName(fileUrlOrName?: string | null): boolean {
  if (!fileUrlOrName) return false;
  const rawName = decodeURIComponent(path.basename(fileUrlOrName.split('?')[0] || ''));
  const safeName = path.basename(rawName);
  if (!safeName || safeName.includes('..') || safeName.startsWith('.')) return false;
  const targetPath = path.join(UPLOAD_ROOT, safeName);
  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
