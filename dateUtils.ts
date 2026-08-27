import { format, parseISO } from 'date-fns';

/**
 * Mengubah string tanggal YYYY-MM-DD dari <input type="date"> menjadi ISO string lokal yang akurat
 */
export function parseInputDateToISO(dateStr?: string): string {
  if (!dateStr) return new Date().toISOString();
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const now = new Date();
      const localDate = new Date(year, month, day, now.getHours(), now.getMinutes(), now.getSeconds());
      return localDate.toISOString();
    }
  } catch (e) {
    console.warn('Error parsing input date:', e);
  }
  return new Date().toISOString();
}

/**
 * Mendapatkan format tanggal hari ini YYYY-MM-DD sesuai waktu lokal pengguna
 */
export function getTodayInputString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
