/** Convert public Drive sharing links into embeddable images; preserve other HTTPS URLs. */
export function productImageUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    if (url.hostname !== 'drive.google.com') return value;
    const id = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get('id');
    if (!id || !/^[\w-]+$/.test(id)) return null;
    const image = new URL('https://drive.google.com/thumbnail');
    image.searchParams.set('id', id);
    image.searchParams.set('sz', 'w1200');
    const resourceKey = url.searchParams.get('resourcekey');
    if (resourceKey) image.searchParams.set('resourcekey', resourceKey);
    return image.toString();
  } catch {
    return null;
  }
}
