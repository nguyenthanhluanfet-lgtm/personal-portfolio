/**
 * Sanitizes external and internal URLs to prevent javascript:, vbscript:, data:,
 * or protocol-relative injection attacks in href/src/iframe bindings.
 */
export function sanitizeUrl(
  rawUrl?: string | null,
  options: { allowMailto?: boolean } = {}
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';

  // Strip ASCII control characters and surrounding whitespace
  const cleaned = rawUrl.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return '';

  // Allow safe same-origin relative paths and anchor fragments (block //protocol-relative)
  if (cleaned.startsWith('#')) {
    return cleaned;
  }
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    const protocol = parsed.protocol.toLowerCase();

    if (protocol === 'http:' || protocol === 'https:') {
      return cleaned;
    }

    if (options.allowMailto && protocol === 'mailto:') {
      return cleaned;
    }

    return '';
  } catch {
    return '';
  }
}

/**
 * Sanitizes iframe embed URLs for video blocks.
 */
export function sanitizeEmbedUrl(rawUrl?: string | null): string {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return '';

  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return safe;
  } catch {
    return '';
  }
}
