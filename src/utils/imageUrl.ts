/**
 * Helper to resolve, normalize, and safely validate image URLs.
 * Enforces HTTPS for external links and allows local bundled relative paths ("/...").
 * Rejects unsafe schemes (javascript:, data:, http:// cleartext) for Google Play & security compliance.
 */
export function resolveDirectImageUrl(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();

  // If the user pasted an HTML tag like <img src="..." />
  const imgTagMatch = trimmed.match(/<img[^>]+src=["']([^"']+)["']/i);
  const rawUrl = (imgTagMatch ? imgTagMatch[1] : trimmed).trim();

  // Allow local bundled assets (e.g., /avatars/..., /mapa 1.png)
  if (rawUrl.startsWith('/') && !rawUrl.startsWith('//')) {
    return rawUrl;
  }

  // Only allow valid HTTPS external URLs
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

export function isValidHttpsUrl(input: string): boolean {
  if (!input) return false;
  try {
    const parsed = new URL(input.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
