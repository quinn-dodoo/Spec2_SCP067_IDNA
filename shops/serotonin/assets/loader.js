/* file:// gives local images an opaque origin. Data images preserve canvas pixel
   access and PNG export without relaxing browser security or requiring a server. */
window.SerotoninAssets = (() => {
  let images = {};
  const ready =
    location.protocol === 'file:'
      ? new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'assets/file-assets.js';
          script.onload = () => {
            const pack = window.SEROTONIN_FILE_ASSETS;
            if (!pack) {
              reject(new Error('Local artwork bundle is missing.'));
              return;
            }
            images = pack.images;
            const style = document.createElement('style');
            style.textContent = pack.fontCSS;
            document.head.append(style);
            resolve();
          };
          script.onerror = () => reject(new Error('Could not load assets/file-assets.js.'));
          document.head.append(script);
        })
      : Promise.resolve();
  if (location.protocol !== 'file:') {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '../../shared/fonts.css';
    document.head.append(link);
  }
  // p5 2.4.0 already contains English diagnostic text. Its optional translation
  // fetch cannot read file://; use the library's own cache to avoid an offline wait.
  if (location.protocol === 'file:')
    try {
      const key = `${navigator.language}-2.4.0`;
      if (!localStorage.getItem(key)) localStorage.setItem(key, '{}');
    } catch {
      /* Storage may be disabled; the optional p5 translation fetch will fall back. */
    }
  const cache = new Map(),
    audioClips = [];
  // Keep decoded pictures for later scenes instead of loading them again.
  function image(url) {
    if (!cache.has(url))
      cache.set(
        url,
        (async () => {
          await ready;
          const img = new Image();
          img.src = images[decodeURIComponent(url)] || url;
          await img.decode();
          return img;
        })().catch((error) => {
          cache.delete(url);
          throw error;
        })
      );
    return cache.get(url);
  }
  let audioPack;
  function localSounds() {
    return (audioPack ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/file-audio.js';
      script.onload = () => resolve(window.SEROTONIN_FILE_AUDIO);
      script.onerror = () => {
        audioPack = null;
        reject(new Error('Local sounds missing'));
      };
      document.head.append(script);
    }));
  }
  // Fetch complete audio files, then retain playable URLs for every later scene.
  // AI assisted in decoding every scene sound before releasing the loading screen.
  async function preload(sounds) {
    await ready;
    const pictureJobs = window.SEROTONIN_PRELOAD_IMAGES.map(image);
    const domJobs = [...document.images].map((img) => {
      img.loading = 'eager';
      return img.decode();
    });
    const context = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const pack = location.protocol === 'file:' ? await localSounds() : null;
      const entries = [
        ...Object.entries(sounds),
        ...['hover', 'click', 'confirm', 'panel-open', 'panel-close', 'sound-on', 'sound-off'].map(
          (key) => ['ui-' + key, 'sounds/ui/ui-' + key + '.wav']
        )
      ];
      await Promise.all([
        ...pictureJobs,
        ...domJobs,
        ...entries.map(async ([name, url]) => {
          if (pack && name.startsWith('ui-')) {
            await new Promise((resolve, reject) => {
              const audio = new Audio();
              audio.preload = 'auto';
              audio.oncanplaythrough = resolve;
              audio.onerror = () => reject(new Error(url));
              audio.src = url;
              audioClips.push(audio);
              audio.load();
            });
            return;
          }
          const response = await fetch(pack ? pack[name] : url);
          if (!response.ok) throw new Error(url);
          const bytes = await response.arrayBuffer();
          await context.decodeAudioData(bytes.slice(0));
          if (!name.startsWith('ui-'))
            sounds[name] = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
        })
      ]);
      await Promise.all(
        ['24px Commonsans', '24px Britti', '700 24px Britti'].map((font) =>
          document.fonts.load(font)
        )
      );
      await document.fonts.ready;
    } finally {
      await context.close();
    }
  }
  return { ready, image, preload };
})();
