const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const RAW_LIMIT = 10 * 1024 * 1024;
const TARGET_SIZE = 300 * 1024;
const OUTPUT_LIMIT = 2 * 1024 * 1024;

/** Validate, resize proportionally, and encode a browser image as a UUID-named WebP. */
export async function compressImage(file, category) {
  if (!(file instanceof File)) throw new Error('Pilih file gambar yang valid.');
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) throw new Error('Format gambar harus JPEG, PNG, atau WebP.');
  if (file.size > RAW_LIMIT) throw new Error('Ukuran gambar mentah maksimal 10 MB.');
  if (!globalThis.crypto?.randomUUID) throw new Error('Browser ini tidak mendukung pembuatan nama file aman.');

  const maxWidth = category === 'hero' ? 1400 : 1200;
  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, maxWidth / bitmap.width);
    let bestBlob = null;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Browser tidak dapat memproses gambar.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.8));
      if (!blob) throw new Error('Gambar gagal dikonversi ke WebP.');
      if (blob.size <= OUTPUT_LIMIT && (!bestBlob || blob.size < bestBlob.size)) bestBlob = blob;
      if (blob.size <= TARGET_SIZE) {
        return new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' });
      }
      scale *= 0.82;
    }
    if (bestBlob && bestBlob.size <= OUTPUT_LIMIT) {
      return new File([bestBlob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' });
    }
    throw new Error('Gambar hasil kompresi masih lebih dari 2 MB. Gunakan gambar sumber yang lebih kecil.');
  } finally {
    bitmap.close();
  }
}
