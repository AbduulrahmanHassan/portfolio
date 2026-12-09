const DB_NAME = 'aos-wallpaper';
const STORE = 'files';
const KEY = 'custom';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open wallpaper storage.'));
  });
}

export async function saveCustomWallpaper(blob: Blob): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(blob, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save the wallpaper.'));
  });
  db.close();
}

export async function loadCustomWallpaper(): Promise<Blob | null> {
  const db = await openDb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(KEY);
    request.onsuccess = () => {
      const value = request.result;
      resolve(value instanceof Blob ? value : null);
    };
    request.onerror = () => reject(request.error ?? new Error('Could not read the wallpaper.'));
  });
  db.close();
  return blob;
}

export async function deleteCustomWallpaper(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not remove the wallpaper.'));
  });
  db.close();
}

export const MAX_WALLPAPER_BYTES = 8 * 1024 * 1024;
export const WALLPAPER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function wallpaperFileError(file: File): string | null {
  const name = file.name.toLowerCase();
  const extOk = /\.(jpe?g|png|webp)$/.test(name);
  if (!WALLPAPER_TYPES.includes(file.type) && !extOk) {
    return 'Use a JPEG, PNG, or WebP image.';
  }
  if (file.size > MAX_WALLPAPER_BYTES) {
    return 'That image is over 8 MB. Export a smaller file and try again.';
  }
  return null;
}
