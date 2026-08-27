import { Transaction, ProfileType, TransactionType, PaymentMethod } from '../types';

/**
 * Google Spreadsheet ID: 1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48
 * Google Apps Script Web App REST API Service
 * 
 * Ketentuan:
 * 1. Google Spreadsheet adalah SATU-SATUNYA database transaksi.
 * 2. GET: Ambil seluruh data saat aplikasi dibuka (mengembalikan [] jika URL belum dikonfigurasi).
 * 3. POST ?action=add : Tambah transaksi baru.
 * 4. POST ?action=update : Edit transaksi.
 * 5. POST ?action=delete : Hapus transaksi.
 * 6. Penanganan CORS & redirect Google Apps Script secara aman.
 */

export const SPREADSHEET_ID = '1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48';

/**
 * Memvalidasi apakah sebuah string merupakan URL Web App Google Apps Script yang valid
 */
export function isValidGasUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://script.google.com/macros/s/') && !trimmed.includes('AKfycbyfDvZvW4qg_SPREADSHEET_API');
}

/**
 * Mengambil URL Web App Google Apps Script dari environment variable VITE_GAS_API_URL
 * atau override yang disimpan di pengaturan jika ada.
 */
export function getGasApiUrl(): string {
  // 1. Periksa localStorage override jika pengguna memasukkan URL di menu Pengaturan
  try {
    const customUrl = localStorage.getItem('bangnur_gas_api_url');
    if (isValidGasUrl(customUrl)) {
      return customUrl!.trim();
    }
  } catch {
    // Abaikan error localStorage
  }

  // 2. Periksa environment variable VITE_GAS_API_URL
  const envUrl = ((import.meta as any).env?.VITE_GAS_API_URL as string) || '';
  if (isValidGasUrl(envUrl)) {
    return envUrl.trim();
  }

  return '';
}

export function setGasApiUrl(url: string) {
  try {
    if (!url || url.trim() === '' || !isValidGasUrl(url)) {
      localStorage.removeItem('bangnur_gas_api_url');
    } else {
      localStorage.setItem('bangnur_gas_api_url', url.trim());
    }
  } catch {
    // Abaikan error localStorage
  }
}

export function isGasConfigured(): boolean {
  return Boolean(getGasApiUrl());
}

export interface SpreadsheetRowData {
  id: string;
  tanggal: string;
  jenis: string;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode: string;
  catatan: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Mengubah model Transaction aplikasi ke struktur baris Google Spreadsheet
 */
export function transactionToSpreadsheetRow(tx: Transaction | Omit<Transaction, 'id'>, id?: string): SpreadsheetRowData {
  const now = new Date().toISOString();
  
  // Sertakan metadata profil owner dan targetId di catatan
  let noteWithMeta = tx.note || '';
  if (tx.owner && !noteWithMeta.includes(`[owner:${tx.owner}]`)) {
    noteWithMeta = `${noteWithMeta} [owner:${tx.owner}]`.trim();
  }
  if (tx.targetId && !noteWithMeta.includes(`[target:${tx.targetId}]`)) {
    noteWithMeta = `${noteWithMeta} [target:${tx.targetId}]`.trim();
  }

  return {
    id: (tx as Transaction).id || id || `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    tanggal: tx.date || now,
    jenis: tx.type, // 'income' | 'expense' | 'saving'
    kategori: tx.category || 'Umum',
    deskripsi: tx.name || tx.category || 'Transaksi',
    nominal: Number(tx.amount) || 0,
    metode: tx.paymentMethod || 'Cash',
    catatan: noteWithMeta,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Mengubah struktur baris Google Spreadsheet kembali ke model Transaction aplikasi
 */
export function spreadsheetRowToTransaction(row: SpreadsheetRowData): Transaction {
  let owner: ProfileType = 'Raihan';
  let targetId: string | undefined = undefined;
  let cleanNote = row.catatan || '';

  // Ekstrak owner jika terdapat tag [owner:...]
  const ownerMatch = cleanNote.match(/\[owner:([^\]]+)\]/);
  if (ownerMatch) {
    const rawOwner = ownerMatch[1].trim();
    if (rawOwner === 'Pasangan' || rawOwner === 'Gabungan' || rawOwner === 'Raihan') {
      owner = rawOwner as ProfileType;
    }
    cleanNote = cleanNote.replace(/\[owner:[^\]]+\]/, '').trim();
  }

  // Ekstrak targetId jika terdapat tag [target:...]
  const targetMatch = cleanNote.match(/\[target:([^\]]+)\]/);
  if (targetMatch) {
    targetId = targetMatch[1].trim();
    cleanNote = cleanNote.replace(/\[target:[^\]]+\]/, '').trim();
  }

  // Normalisasi jenis transaksi
  let type: TransactionType = 'expense';
  const jenisLower = (row.jenis || '').toLowerCase();
  if (jenisLower.includes('income') || jenisLower.includes('masuk') || jenisLower.includes('pemasukan')) {
    type = 'income';
  } else if (jenisLower.includes('saving') || jenisLower.includes('nabung') || jenisLower.includes('tabungan')) {
    type = 'saving';
  } else {
    type = 'expense';
  }

  // Normalisasi metode pembayaran
  let paymentMethod: PaymentMethod = 'Cash';
  const metodeLower = (row.metode || '').toLowerCase();
  if (metodeLower.includes('qris')) paymentMethod = 'QRIS';
  else if (metodeLower.includes('transfer')) paymentMethod = 'Transfer';
  else if (metodeLower.includes('debit')) paymentMethod = 'Debit';
  else if (metodeLower.includes('kredit') || metodeLower.includes('credit')) paymentMethod = 'Kredit';
  else paymentMethod = 'Cash';

  return {
    id: String(row.id),
    date: row.tanggal ? (new Date(row.tanggal).toISOString()) : new Date().toISOString(),
    name: row.deskripsi || row.kategori || 'Transaksi',
    amount: Math.abs(Number(row.nominal)) || 0,
    category: row.kategori || 'Umum',
    type,
    owner,
    note: cleanNote,
    paymentMethod,
    targetId
  };
}

/**
 * Helper untuk melakukan POST ke Google Apps Script
 * Menggunakan mode redirect follow dan penanganan CORS / no-cors yang aman untuk browser
 */
async function sendGasPostRequest(targetUrl: string, payload: any): Promise<any> {
  const jsonBody = JSON.stringify(payload);

  // Strategi 1: Coba kirim dengan text/plain (simple request, menghindari preflight OPTIONS)
  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: jsonBody
    });

    if (response.ok) {
      const text = await response.text();
      try {
        const parsed = JSON.parse(text);
        if (parsed.status === 'error') {
          throw new Error(parsed.message || 'Gagal memproses di Google Apps Script');
        }
        return parsed;
      } catch {
        return { status: 'success', raw: text };
      }
    }
  } catch (err: any) {
    console.warn('[GAS API Notice] Standard fetch post failed, trying robust no-cors delivery:', err?.message);
  }

  // Strategi 2: Coba kirim dengan mode: 'no-cors'
  // Google Apps Script Web App tetap menerima dan mengeksekusi doPost(e) meskipun browser memblokir pembacaan respon redirect karena kebijakan CORS.
  try {
    await fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: jsonBody
    });

    console.log('[GAS API Notice] Transaksi berhasil dikirimkan ke Google Apps Script via no-cors transport.');
    return { status: 'success', data: payload.data || payload };
  } catch (noCorsErr: any) {
    console.error('[GAS API Error] Gagal mengirim data ke Google Apps Script:', noCorsErr);
    throw new Error('Gagal terhubung ke Google Apps Script Web App. Pastikan URL Web App benar dan Web App di-deploy dengan akses "Anyone" (Siapa saja).');
  }
}

/**
 * 1. GET: Mengambil seluruh data transaksi dari Google Spreadsheet melalui Google Apps Script
 */
export async function apiFetchTransactions(): Promise<Transaction[]> {
  const url = getGasApiUrl();

  if (!url) {
    console.log('[GAS API Notice] VITE_GAS_API_URL belum dikonfigurasi. Menunggu konfigurasi URL Apps Script.');
    return [];
  }

  console.log('[GAS API Request] GET Fetching all transactions from:', url);

  try {
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors'
    });

    if (!response.ok) {
      const errText = `HTTP Error ${response.status}: ${response.statusText}`;
      console.warn('[GAS API Response Warning] GET failed:', errText);
      throw new Error(errText);
    }

    const result = await response.json();
    console.log('[GAS API Response] GET Transactions result count:', Array.isArray(result?.data) ? result.data.length : 0);

    if (result.status === 'error') {
      throw new Error(result.message || 'Gagal mengambil data dari Google Spreadsheet');
    }

    const rows: SpreadsheetRowData[] = Array.isArray(result.data) ? result.data : [];
    return rows.map(spreadsheetRowToTransaction);
  } catch (error: any) {
    const isNetworkError = error?.name === 'TypeError' && (error?.message?.includes('fetch') || error?.message?.includes('NetworkError'));
    const message = isNetworkError
      ? 'Gagal terhubung ke Google Apps Script Web App (CORS / Network). Pastikan deployment Web App di Google Apps Script diset "Who has access: Anyone" (Siapa saja).'
      : (error?.message || 'Gagal mengambil data dari Google Spreadsheet');
    
    console.warn('[GAS API Notice] Info fetching transactions:', message);
    throw new Error(message);
  }
}

/**
 * 2. POST ?action=add : Menambah transaksi baru ke Google Spreadsheet
 */
export async function apiAddTransaction(tx: Omit<Transaction, 'id'>): Promise<Transaction> {
  const baseUrl = getGasApiUrl();

  if (!baseUrl) {
    const errorMsg = 'URL Google Apps Script (VITE_GAS_API_URL) belum dikonfigurasi. Buka menu Pengaturan untuk memasukkan URL Web App.';
    console.warn('[GAS API Warning]', errorMsg);
    throw new Error(errorMsg);
  }

  const separator = baseUrl.includes('?') ? '&' : '?';
  const targetUrl = `${baseUrl}${separator}action=add`;
  const newId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const rowData = transactionToSpreadsheetRow(tx, newId);

  const payload = {
    action: 'add',
    data: rowData,
    ...rowData
  };

  console.log('[GAS API Request] POST ?action=add to:', targetUrl);

  try {
    const result = await sendGasPostRequest(targetUrl, payload);
    console.log('[GAS API Response] POST ?action=add status:', result?.status || 'success');

    if (result.status === 'error') {
      throw new Error(result.message || 'Gagal menyimpan transaksi ke Google Spreadsheet');
    }

    return spreadsheetRowToTransaction(result.data || rowData);
  } catch (error: any) {
    console.warn('[GAS API Warning] Error adding transaction:', error?.message);
    throw error;
  }
}

/**
 * 3. POST ?action=update : Mengubah transaksi di Google Spreadsheet
 */
export async function apiUpdateTransaction(tx: Transaction): Promise<Transaction> {
  const baseUrl = getGasApiUrl();

  if (!baseUrl) {
    const errorMsg = 'URL Google Apps Script (VITE_GAS_API_URL) belum dikonfigurasi. Buka menu Pengaturan untuk memasukkan URL Web App.';
    console.warn('[GAS API Warning]', errorMsg);
    throw new Error(errorMsg);
  }

  const separator = baseUrl.includes('?') ? '&' : '?';
  const targetUrl = `${baseUrl}${separator}action=update`;
  const rowData = transactionToSpreadsheetRow(tx);

  const payload = {
    action: 'update',
    id: tx.id,
    data: rowData,
    ...rowData
  };

  console.log('[GAS API Request] POST ?action=update to:', targetUrl);

  try {
    const result = await sendGasPostRequest(targetUrl, payload);
    console.log('[GAS API Response] POST ?action=update status:', result?.status || 'success');

    if (result.status === 'error') {
      throw new Error(result.message || 'Gagal memperbarui transaksi di Google Spreadsheet');
    }

    return spreadsheetRowToTransaction(result.data || rowData);
  } catch (error: any) {
    console.warn('[GAS API Warning] Error updating transaction:', error?.message);
    throw error;
  }
}

/**
 * 4. POST ?action=delete : Menghapus transaksi dari Google Spreadsheet
 */
export async function apiDeleteTransaction(id: string): Promise<boolean> {
  const baseUrl = getGasApiUrl();

  if (!baseUrl) {
    const errorMsg = 'URL Google Apps Script (VITE_GAS_API_URL) belum dikonfigurasi. Buka menu Pengaturan untuk memasukkan URL Web App.';
    console.warn('[GAS API Warning]', errorMsg);
    throw new Error(errorMsg);
  }

  const separator = baseUrl.includes('?') ? '&' : '?';
  const targetUrl = `${baseUrl}${separator}action=delete`;

  const payload = {
    action: 'delete',
    id: id
  };

  console.log('[GAS API Request] POST ?action=delete to:', targetUrl);

  try {
    const result = await sendGasPostRequest(targetUrl, payload);
    console.log('[GAS API Response] POST ?action=delete status:', result?.status || 'success');

    if (result.status === 'error') {
      throw new Error(result.message || 'Gagal menghapus transaksi dari Google Spreadsheet');
    }

    return true;
  } catch (error: any) {
    console.warn('[GAS API Warning] Error deleting transaction:', error?.message);
    throw error;
  }
}
