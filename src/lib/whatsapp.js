const ORDER_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Format an integer price using Indonesian Rupiah conventions. */
export function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

/** Normalize Indonesian phone input into the canonical 628… WhatsApp form. */
export function normalizeWhatsapp(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  if (digits.startsWith('8')) digits = `62${digits}`;
  return digits;
}

/** Return a YYYY-MM-DD date using the Asia/Jakarta calendar. */
export function getWibDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

/** Generate a short order reference from the current WIB date and secure random bytes. */
export function generateOrderCode(date = new Date()) {
  const [, month, day] = getWibDateKey(date).split('-');
  const bytes = new Uint8Array(4);
  if (!globalThis.crypto?.getRandomValues) throw new Error('Secure random generator is unavailable.');
  globalThis.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (byte) => ORDER_ALPHABET[byte % ORDER_ALPHABET.length]).join('');
  return `FLK-${day}${month}-${suffix}`;
}

/** Build the human-readable WhatsApp confirmation text from normalized order data. */
export function buildOrderMessage({ code, fullName, whatsapp, date, timeSlot, items, total, notes, mode }) {
  const isBooking = mode === 'booking';
  const lines = [
    'Halo FÓLKI Barbershop,',
    '',
    isBooking ? 'Saya ingin mengajukan reservasi.' : 'Saya ingin memesan layanan berikut.',
    '',
    isBooking ? '*RINCIAN RESERVASI*' : '*RINCIAN PESANAN*',
    `Kode: ${code}`,
    `Nama: ${fullName}`,
    `No. WhatsApp: +${whatsapp}`,
  ];
  if (isBooking) {
    const formattedDate = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(`${date}T00:00:00+07:00`));
    lines.push(`Tanggal: ${formattedDate}`, `Waktu: ${timeSlot} WIB`);
  }
  lines.push('', '*LAYANAN DIPILIH*');
  items.forEach(({ name, quantity, subtotal, isPromo }, index) => {
    lines.push(
      `${index + 1}. ${name} × ${quantity}${isPromo ? ' — PROMO' : ''}`,
      `   Subtotal: ${formatRupiah(subtotal)}`,
    );
  });
  lines.push('', `*TOTAL ESTIMASI: ${formatRupiah(total)}*`);
  if (notes) lines.push(`Catatan: ${notes}`);
  lines.push(
    '',
    isBooking ? 'Mohon konfirmasi ketersediaan jadwal ini.' : 'Mohon konfirmasi pesanan ini.',
    'Pembayaran dilakukan langsung di lokasi setelah konfirmasi.',
  );
  return lines.join('\n');
}

/** Create a WhatsApp deep link with the message safely URL-encoded. */
export function buildWhatsappUrl(adminNumber, message) {
  const phone = normalizeWhatsapp(adminNumber);
  if (!/^628\d{8,11}$/.test(phone)) throw new Error('Nomor WhatsApp admin belum valid.');
  if (/^6280+$/.test(phone)) throw new Error('Nomor WhatsApp admin masih berupa placeholder.');
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
