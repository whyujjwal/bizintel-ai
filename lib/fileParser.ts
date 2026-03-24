/**
 * Server-side file text extraction.
 * Handles PDF (via pdf-parse), DOCX (via mammoth), and plain text.
 */

export async function extractTextFromBuffer(
  buffer: Buffer,
  mimeType: string,
  filename: string
): Promise<string> {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';

  // ── Plain text ──────────────────────────────────────────────────────────────
  if (mimeType === 'text/plain' || ext === 'txt' || ext === 'md') {
    return buffer.toString('utf-8');
  }

  // ── PDF ─────────────────────────────────────────────────────────────────────
  if (mimeType === 'application/pdf' || ext === 'pdf') {
    try {
      // Dynamic import to avoid issues in edge runtime
      const pdfParse = (await import('pdf-parse')).default;
      const data = await pdfParse(buffer);
      return data.text;
    } catch {
      throw new Error('Failed to parse PDF. Ensure the file is not password-protected.');
    }
  }

  // ── DOCX ────────────────────────────────────────────────────────────────────
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ext === 'docx'
  ) {
    try {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch {
      throw new Error('Failed to parse DOCX file.');
    }
  }

  throw new Error(`Unsupported file type: ${ext || mimeType}`);
}
