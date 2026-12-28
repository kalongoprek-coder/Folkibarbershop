'use client';

import { useState } from 'react';
import * as tus from 'tus-js-client';
import { compressImage } from '@/lib/imageCompression';
import { createClient } from '@/lib/supabase/client';

const VIDEO_LIMIT = 1024 * 1024 * 1024;
const VIDEO_TYPES = new Map([
  ['video/mp4', 'mp4'],
  ['video/webm', 'webm'],
]);

function getResumableEndpoint(value) {
  const url = new URL(value);
  if (url.hostname.endsWith('.storage.supabase.co')) {
    return `${url.origin}/storage/v1/upload/resumable`;
  }
  if (url.hostname.endsWith('.supabase.co')) {
    const projectRef = url.hostname.slice(0, -'.supabase.co'.length);
    return `https://${projectRef}.storage.supabase.co/storage/v1/upload/resumable`;
  }
  return `${url.origin}/storage/v1/upload/resumable`;
}

async function uploadVideo(file, supabase, folder, onProgress) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error(`Sesi upload tidak dapat diperiksa: ${sessionError.message}`);
  if (!session?.access_token) throw new Error('Sesi admin berakhir. Silakan masuk kembali.');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !apiKey) throw new Error('Konfigurasi Supabase untuk upload video belum tersedia.');
  if (!globalThis.crypto?.randomUUID) throw new Error('Browser ini tidak mendukung pembuatan nama file aman.');

  const path = `${folder}/${crypto.randomUUID()}.${VIDEO_TYPES.get(file.type)}`;
  const endpoint = getResumableEndpoint(supabaseUrl);
  return new Promise((resolve, reject) => {
    let savedPath = path;
    const upload = new tus.Upload(file, {
      endpoint,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${session.access_token}`,
        apikey: apiKey,
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: {
        bucketName: 'folki-media',
        objectName: path,
        contentType: file.type,
        cacheControl: '31536000',
      },
      onError: (error) => reject(new Error(`Upload video gagal: ${error.message}`)),
      onProgress: (bytesUploaded, bytesTotal) => {
        onProgress(Math.floor((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => resolve(savedPath),
    });

    upload.findPreviousUploads().then((previousUploads) => {
      const previous = previousUploads.find((item) => (
        item.metadata?.bucketName === 'folki-media'
        && item.metadata?.objectName?.startsWith(`${folder}/`)
        && item.metadata?.contentType === file.type
      ));
      if (previous) {
        upload.resumeFromPreviousUpload(previous);
        savedPath = previous.metadata.objectName;
      }
      upload.start();
    }).catch(reject);
  });
}

export default function ImageUploader({ label, category, value, onUploaded, allowVideo = false }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setStatus(file.type.startsWith('video/') ? 'Memvalidasi video…' : 'Memvalidasi dan mengompresi gambar…');
    try {
      const supabase = createClient();
      const folder = category === 'gallery_bw' ? 'gallery' : category === 'motion_color' ? 'motion' : category;
      if (file.type.startsWith('video/')) {
        if (!allowVideo) throw new Error('Video hanya dapat diunggah pada kategori In Motion.');
        if (!VIDEO_TYPES.has(file.type)) throw new Error('Format video harus MP4 atau WebM.');
        if (file.size === 0) throw new Error('File video kosong.');
        if (file.size > VIDEO_LIMIT) throw new Error('Ukuran video maksimal 1 GB.');
        setStatus('Menyiapkan unggahan video resumable…');
        const path = await uploadVideo(file, supabase, folder, (progress) => {
          setStatus(`Mengunggah video… ${progress}%`);
        });
        const { data } = supabase.storage.from('folki-media').getPublicUrl(path);
        if (!data.publicUrl) throw new Error('URL publik video tidak tersedia.');
        onUploaded(data.publicUrl, 'video');
        setStatus('Upload video selesai. Simpan perubahan untuk menerbitkannya.');
      } else {
        const compressed = await compressImage(file, category);
        setStatus(`Kompresi selesai (${Math.ceil(compressed.size / 1024)} KB). Mengunggah WebP…`);
        const path = `${folder}/${compressed.name}`;
        const { error } = await supabase.storage.from('folki-media').upload(path, compressed, {
          cacheControl: '31536000',
          contentType: 'image/webp',
          upsert: false,
        });
        if (error) throw new Error(`Upload gagal: ${error.message}`);
        const { data } = supabase.storage.from('folki-media').getPublicUrl(path);
        if (!data.publicUrl) throw new Error('URL publik media tidak tersedia.');
        onUploaded(data.publicUrl, 'image');
        setStatus('Upload selesai. Simpan perubahan untuk menerbitkan gambar baru.');
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Media gagal diproses.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-w-0">
      <label className="block">
        <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">{label} / {allowVideo ? 'WEBP, MP4, WEBM' : 'WEBP'}</span>
        <input type="file" accept={allowVideo ? 'image/jpeg,image/png,image/webp,video/mp4,video/webm' : 'image/jpeg,image/png,image/webp'} disabled={busy} onChange={upload} className="block min-h-[44px] w-full min-w-0 border border-[#141414] bg-transparent p-2 text-xs file:mr-3 file:min-h-[30px] file:border-0 file:bg-[#141414] file:px-2 file:font-mono file:text-[10px] file:text-[#EFECE5]" />
      </label>
      {value && <p className="mt-2 break-all text-xs text-[#57554F]">Aktif: {value}</p>}
      {allowVideo && <p className="mt-2 text-xs leading-5 text-[#57554F]">Video MP4/WebM maksimal 1 GB. Batas global Storage Supabase harus mendukung 1 GB.</p>}
      {status && <p role="status" className="mt-2 break-words text-xs text-[#57554F]">{status}</p>}
    </div>
  );
}
