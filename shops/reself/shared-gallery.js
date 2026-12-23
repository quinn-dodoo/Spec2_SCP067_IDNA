(() => {
  const config = window.RESELF_SUPABASE_CONFIG || {};
  const bucket = 'shared-identities';

  function getConfig() {
    const url = String(config.url || '').replace(/\/$/, '');
    const key = config.publishableKey;
    if (!url.startsWith('https://') || url.includes('YOUR_PROJECT_REF') || !key || key.includes('YOUR_SUPABASE')) {
      throw new Error('Shared gallery is not configured yet. Add your Supabase Project URL and publishable key.');
    }
    return { url, key };
  }

  function decodeImage(dataUrl) {
    const [header, base64] = dataUrl.split(',', 2);
    const mimeType = header.match(/^data:(.*?);base64$/)?.[1];
    if (!mimeType || !base64) throw new Error('The generated artwork could not be prepared for upload.');
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    return { blob: new Blob([bytes], { type: mimeType }), mimeType };
  }

  async function request(path, options = {}) {
    const { url, key } = getConfig();
    const response = await fetch(`${url}${path}`, {
      ...options,
      headers: {
        apikey: key,
        ...(options.body instanceof Blob ? { 'Content-Type': options.body.type } : {}),
        ...options.headers,
      },
    });
    if (!response.ok) {
      const details = await response.text().catch(() => '');
      console.error('Supabase shared gallery request failed:', response.status, details);
      throw new Error('Could not connect to the shared gallery. Check its Supabase setup and try again.');
    }
    // Supabase answers some writes (such as return=minimal inserts) with an empty body.
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  async function saveIdentity(identity, imageDataUrl) {
    const { url } = getConfig();
    const { blob, mimeType } = decodeImage(imageDataUrl);
    const extension = mimeType === 'image/png' ? 'png' : 'webp';
    const imagePath = `${identity.id}.${extension}`;
    await request(`/storage/v1/object/${bucket}/${imagePath}`, {
      method: 'POST',
      body: blob,
      headers: { 'x-upsert': 'false' },
    });
    try {
      await request('/rest/v1/shared_identities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          id: identity.id,
          name: identity.name,
          saved_at: identity.savedAt,
          image_path: imagePath,
        }),
      });
    } catch (error) {
      // Avoid leaving an unreferenced public image when the row could not be created.
      await request(`/storage/v1/object/${bucket}/${imagePath}`, { method: 'DELETE' }).catch(() => {});
      throw error;
    }
    return `${url}/storage/v1/object/public/${bucket}/${imagePath}`;
  }

  async function listIdentities() {
    const { url } = getConfig();
    const rows = await request('/rest/v1/shared_identities?select=id,name,saved_at,image_path&order=saved_at.asc');
    return rows.map((row) => ({
      id: row.id,
      format: 'dna-veins-full-artboard-v2',
      name: row.name,
      savedAt: row.saved_at,
      imageRef: row.image_path,
      image: `${url}/storage/v1/object/public/${bucket}/${row.image_path}`,
      isShared: true,
    }));
  }

  window.ReselfSharedGallery = { saveIdentity, listIdentities };
})();
