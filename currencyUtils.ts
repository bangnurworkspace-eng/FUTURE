/**
 * Utility untuk memformat dan memparsing angka Rupiah dengan pemisah ribuan titik (.)
 * Contoh: 800000 -> "800.000", "800.000" -> 800000
 */

/**
 * Format string angka saat diketik oleh user menjadi format ribuan dengan titik
 * Contoh: "800000" -> "800.000"
 */
export function formatRupiahInput(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // Ambil hanya digit angka
  const digitsOnly = str.replace(/\D/g, '');
  if (!digitsOnly) return '';
  
  // Format dengan titik setiap 3 digit dari belakang
  return digitsOnly.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Mengubah string Rupiah dengan titik menjadi angka number murni (integer)
 * Contoh: "800.000" -> 800000, "15.500.000" -> 15500000
 */
export function parseRupiahToNumber(formattedValue: string | number | null | undefined): number {
  if (formattedValue === null || formattedValue === undefined) return 0;
  if (typeof formattedValue === 'number') return isNaN(formattedValue) ? 0 : formattedValue;
  
  const digitsOnly = String(formattedValue).replace(/\D/g, '');
  if (!digitsOnly) return 0;
  
  const parsed = parseInt(digitsOnly, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format angka ke representasi teks standar Rupiah Indonesia (Rp 800.000)
 */
export function formatRupiahDisplay(amount: number | null | undefined, prefix = 'Rp '): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return `${prefix}0`;
  }
  return `${prefix}${amount.toLocaleString('id-ID')}`;
}
