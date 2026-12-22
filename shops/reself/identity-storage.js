(() => {
  // Keep large artwork images in IndexedDB so localStorage only needs small metadata.
  const DATABASE_NAME = 'reself-identity-gallery';
  const DATABASE_VERSION = 1;
  const IMAGE_STORE = 'identity-artwork';
  let databasePromise;

  // Open the database once and reuse the same promise for later reads and writes.
  function openDatabase() {
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('This browser does not support artwork storage.'));
        return;
      }
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(IMAGE_STORE)) {
          database.createObjectStore(IMAGE_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open artwork storage.'));
      request.onblocked = () => reject(new Error('Artwork storage is busy in another tab. Close the other tab and try again.'));
    }).catch((error) => {
      databasePromise = null;
      throw error;
    });
    return databasePromise;
  }

  // Save one image string under the identity's stable ID.
  async function putImage(id, image) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IMAGE_STORE, 'readwrite');
      transaction.objectStore(IMAGE_STORE).put({ id, image });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('Could not store the artwork.'));
      transaction.onabort = () => reject(transaction.error || new Error('Artwork storage was interrupted.'));
    });
  }

  // Load stored images so the Gallery can pair them with its metadata records.
  async function getAllImages() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IMAGE_STORE, 'readonly');
      const request = transaction.objectStore(IMAGE_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('Could not read saved artwork.'));
    });
  }

  window.ReselfIdentityStorage = { putImage, getAllImages };
})();
