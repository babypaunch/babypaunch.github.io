const MET_PREVIEW_BATCH = 12;
const collection = 'https://collectionapi.metmuseum.org/public/collection';

// The old host redirects without CORS headers. Only request the museum's JPEGs directly.
export function metImageUrl(raw) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || !['images.metmuseum.org', 'images2.metmuseum.org'].includes(url.host) ||
      url.username || url.password || url.search || url.hash || !/^\/CRDImages\/.+\.jpe?g$/i.test(url.pathname)) {
    throw new Error('Invalid artwork image URL.');
  }
  url.hostname = 'images2.metmuseum.org';
  return url.href;
}

async function imageBytes(raw) {
  const response = await fetch(metImageUrl(raw), {
    credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error(`Artwork image download failed (${response.status}).`);
  if (Number(response.headers.get('content-length')) > 100_000_000) throw new Error('Artwork is too large.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > 100_000_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    throw new Error('Invalid artwork image.');
  }
  return bytes;
}

export function createMet({ read, write, exists, clean, localBase }) {
  const metUrl = localBase || `${collection}/v1`;
  const searchUrl = localBase ? `${localBase}/search` : `${collection}/v1.1/search`;
  const items = new Map();

  async function metItem(id, signal) {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Invalid artwork ID.');
    if (items.has(id)) return items.get(id);
    const response = await fetch(`${metUrl}/objects/${id}`, { signal });
    if (!response.ok) throw new Error(`The Met returned ${response.status}.`);
    const item = await response.json();
    if (item.objectID !== id) throw new Error('Invalid artwork response.');
    items.set(id, item);
    if (items.size > 256) items.delete(items.keys().next().value);
    return item;
  }

  return async function met(request) {
    const [action, argument] = request.split('\t');
    if (action === 'download' || action === 'details') {
      const id = Number(argument);
      const signal = action === 'details' ? AbortSignal.timeout?.(12000) : undefined;
      const item = await metItem(id, signal);
      if (item.isPublicDomain !== true || (action === 'download' && !item.primaryImage)) {
        throw new Error('Artwork is unavailable for download.');
      }
      if (action === 'download') write(`library/met-${id}.jpg`, await imageBytes(item.primaryImage));
      try {
        const subjects = (Array.isArray(item.tags) ? item.tags : []).map(tag => tag?.term).filter(Boolean).slice(0, 3);
        const fields = [item.title, item.artistDisplayName, item.objectDate, item.medium,
          item.objectName, item.culture || item.country, subjects.join(', ')];
        write(`library/met-${id}.tsv`, fields.map(clean).join('\t'));
      } catch (error) {
        if (action === 'details') throw error;
        console.warn('Could not save artwork details.');
      }
      return id;
    }
    if (action !== 'search') throw new Error('Unknown artwork request.');
    const query = (read('met-query.txt') || '').trim();
    const fixed = new Set((read('met-fixed-ids.txt') || '').split(/\s+/));
    const installed = new Set();
    for (const entry of (read('library.tsv') || '').split('\n')) {
      if (entry.startsWith('met\t')) installed.add(entry.split('\t')[1]);
    }
    const lines = [];
    let next = Number(argument), total = 0, checked = 0, failed = false;
    if (!Number.isSafeInteger(next) || next < 0) throw new Error('Invalid artwork page.');
    while (lines.length < MET_PREVIEW_BATCH && checked < MET_PREVIEW_BATCH * 2 && next < 10000) {
      const params = new URLSearchParams({ hasImages: 'true', offset: String(next), limit: '100' });
      if (query) params.set('q', query); else params.set('isHighlight', 'true');
      const response = await fetch(`${searchUrl}?${params}`);
      if (!response.ok) throw new Error(`The Met returned ${response.status}.`);
      const page = await response.json();
      total = page.total || 0;
      if (!page.objectIDs?.length) break;
      for (const id of page.objectIDs) {
        if (lines.length >= MET_PREVIEW_BATCH || checked >= MET_PREVIEW_BATCH * 2) break;
        next += 1;
        const bundled = fixed.has(String(id));
        if ((!query && bundled) || installed.has(String(id))) continue;
        checked += 1;
        try {
          const item = await metItem(id);
          if (item.isPublicDomain !== true || !item.primaryImage || (!bundled && !item.primaryImageSmall)) continue;
          const thumbnail = `cache/met-${id}.jpg`;
          if (!bundled && !exists(thumbnail)) write(thumbnail, await imageBytes(item.primaryImageSmall));
          lines.push([id, clean(item.title) || 'Untitled', clean(item.artistDisplayName) || '-'].join('\t'));
          installed.add(String(id));
        } catch { failed = true; }
      }
      if (next >= total) break;
    }
    if (failed && !lines.length) throw new Error('Could not load artwork previews. Please try again.');
    write('met-results.tsv', lines.join('\n'));
    write('met-page.tsv', `${total}\t${next}`);
    return '';
  };
}
