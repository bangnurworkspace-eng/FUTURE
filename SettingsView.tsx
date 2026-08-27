import React, { useState } from 'react';
import { ProfileType, ThemeType } from '../types';
import { 
  Download, Upload, FileText, Database, Shield, Award, Sparkles, 
  Image as ImageIcon, Trash2, RefreshCw, CheckCircle2, AlertCircle, 
  ExternalLink, Key, Code
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useFinance } from '../context/FinanceContext';
import { getGasApiUrl, setGasApiUrl, SPREADSHEET_ID } from '../services/api';

interface SettingsViewProps {
  profile: ProfileType;
  theme: ThemeType;
  setThemeMode: (theme: ThemeType) => void;
  logo?: string | null;
  saveLogo?: (logo: string | null) => void;
  onNavigate?: (view: string) => void;
}

export function SettingsView({ profile, theme, setThemeMode, logo, saveLogo, onNavigate }: SettingsViewProps) {
  const { 
    transactions, targets, categories, setTargets, 
    isLoading, isSyncing, apiError, refreshTransactions, resetAllData 
  } = useFinance();
  
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [gasUrlInput, setGasUrlInput] = useState(getGasApiUrl());
  const [testingConnection, setTestingConnection] = useState(false);
  const [showGasCodeModal, setShowGasCodeModal] = useState(false);

  // Dynamic achievement level calculation based on total net balance
  const totalBalance = transactions.reduce((acc, t) => {
    if (t.type === 'income') return acc + t.amount;
    if (t.type === 'expense') return acc - t.amount;
    return acc;
  }, 0);

  const levels = [
    { name: 'Pemula (Beginner)', threshold: 0, color: 'bg-slate-400', achieved: totalBalance >= 0 },
    { name: 'Perak (Silver)', threshold: 10000000, color: 'bg-slate-300 text-slate-900', achieved: totalBalance >= 10000000 },
    { name: 'Emas (Gold)', threshold: 50000000, color: 'bg-warning text-white', achieved: totalBalance >= 50000000 },
    { name: 'Berlian (Diamond)', threshold: 100000000, color: 'bg-info text-white', achieved: totalBalance >= 100000000 },
  ];

  const handleSaveGasUrl = async () => {
    setGasApiUrl(gasUrlInput);
    toast.success('URL Google Apps Script berhasil disimpan!');
    await refreshTransactions();
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setGasApiUrl(gasUrlInput);
    try {
      await refreshTransactions();
      toast.success('Koneksi ke Google Apps Script & Spreadsheet Berhasil!');
    } catch (err: any) {
      toast.error(`Koneksi Gagal: ${err.message || 'Error'}`);
    } finally {
      setTestingConnection(false);
    }
  };

  const handleBackup = () => {
    const data = { 
      spreadsheetId: SPREADSHEET_ID,
      transactions, 
      targets, 
      categories,
      exportDate: new Date().toISOString(),
      app: 'Bangnur Finance'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bangnur_finance_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Backup data berhasil diunduh!');
  };

  const handleRestoreJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const content = evt.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed.targets)) {
          setTargets(parsed.targets);
        }
        toast.success('Data target berhasil dipulihkan dari file JSON!');
      } catch (err) {
        toast.error('Format file backup tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = async () => {
    await resetAllData();
    setShowResetConfirm(false);
    toast.success('Data lokal berhasil direset.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 print:hidden">
      {/* Header */}
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
          <div className="w-12 h-12 rounded-[16px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Shield size={24} strokeWidth={2.5} />
          </div>
          <span>Pengaturan & Database</span>
        </h1>
        <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
          Kelola koneksi Google Spreadsheet, REST API Apps Script, personalisasi, dan pemeliharaan data.
        </p>
      </div>

      {/* Google Spreadsheet Integration Card */}
      <div className="card-base p-6 sm:p-8 border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-surface-light dark:via-card-dark to-transparent">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-border-light dark:border-border-dark">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
              <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
                <Database className="text-primary" size={20} />
                Database Utama: Google Spreadsheet
              </h2>
            </div>
            <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark">
              Seluruh transaksi dibaca dan disimpan langsung ke Google Spreadsheet via REST API Google Apps Script.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a 
              href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-[12px] font-bold transition-colors"
            >
              <span>Buka Spreadsheet</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark">Spreadsheet ID</p>
              <p className="text-[14px] font-mono font-bold text-text-light dark:text-text-dark mt-0.5 break-all">
                {SPREADSHEET_ID}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {apiError ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 text-rose-500 text-[11px] font-bold">
                  <AlertCircle size={13} />
                  Perlu Konfigurasi URL
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-[11px] font-bold">
                  <CheckCircle2 size={13} />
                  {transactions.length} Transaksi Terhubung
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide flex items-center justify-between">
              <span>URL Web App Google Apps Script (REST API Endpoint)</span>
              <button 
                onClick={() => setShowGasCodeModal(true)}
                className="text-primary hover:underline lowercase font-medium flex items-center gap-1"
              >
                <Code size={12} /> lihat kode & petunjuk deploy
              </button>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="text" 
                value={gasUrlInput} 
                onChange={(e) => setGasUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-2.5 text-[13px] text-text-light dark:text-text-dark font-mono focus:outline-none focus:border-primary"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveGasUrl}
                  className="px-4 py-2.5 rounded-xl bg-primary hover:bg-[#5244E0] text-white font-bold text-[13px] transition-colors shrink-0"
                >
                  Simpan URL
                </button>
                <button
                  onClick={handleTestConnection}
                  disabled={testingConnection || isLoading}
                  className="px-4 py-2.5 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-card-dark hover:bg-hover-light dark:hover:bg-bg-dark text-text-light dark:text-text-dark font-bold text-[13px] transition-colors shrink-0 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw size={14} className={testingConnection || isLoading ? 'animate-spin' : ''} />
                  <span>{testingConnection ? 'Menguji...' : 'Tes / Muat Ulang'}</span>
                </button>
              </div>
            </div>
            {apiError && (
              <p className="text-[12px] text-rose-500 font-medium mt-1">
                Status: {apiError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Code Modal */}
      {showGasCodeModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="card-base p-6 w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center pb-3 mb-3 border-b border-border-light dark:border-border-dark">
              <h3 className="font-bold text-[16px] text-text-light dark:text-text-dark font-display flex items-center gap-2">
                <Code className="text-primary" size={18} />
                Kode Google Apps Script & Petunjuk
              </h3>
              <button 
                onClick={() => setShowGasCodeModal(false)}
                className="p-1 rounded-lg text-text-muted-light hover:text-text-light"
              >
                ✕
              </button>
            </div>
            
            <div className="overflow-y-auto space-y-4 text-[13px] text-text-muted-light dark:text-text-muted-dark pr-2">
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 text-text-light dark:text-text-dark space-y-1">
                <p className="font-bold text-primary">Langkah Penerapan (Deployment):</p>
                <ol className="list-decimal list-inside space-y-1 text-[12px]">
                  <li>Buka Spreadsheet <strong className="font-mono">{SPREADSHEET_ID}</strong></li>
                  <li>Klik menu <strong>Ekstensi &gt; Apps Script</strong></li>
                  <li>Paste kode berikut pada file <strong className="font-mono">Code.gs</strong> lalu Simpan</li>
                  <li>Klik tombol <strong>Deploy &gt; New deployment &gt; Pilih jenis Web app</strong></li>
                  <li>Set <em>Execute as:</em> <strong>Me</strong> dan <em>Who has access:</em> <strong>Anyone (Siapa saja)</strong></li>
                  <li>Klik <strong>Deploy</strong>, lalu salin <strong>Web App URL</strong> ke form pengaturan</li>
                </ol>
              </div>

              <div>
                <p className="font-bold text-text-light dark:text-text-dark mb-1 text-[12px]">File: google-apps-script/Code.gs</p>
                <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-[220px]">
{`const SPREADSHEET_ID = "${SPREADSHEET_ID}";
const SHEET_NAME = "Transaksi";
const HEADERS = ["id", "tanggal", "jenis", "kategori", "deskripsi", "nominal", "metode", "catatan", "createdAt", "updatedAt"];

function doGet(e) {
  // Mengambil seluruh data transaksi
}

function doPost(e) {
  // Menangani add, update, delete
}`}
                </pre>
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-border-light dark:border-border-dark flex justify-end">
              <button 
                onClick={() => setShowGasCodeModal(false)}
                className="px-5 py-2 rounded-xl bg-primary text-white font-bold text-[13px]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="card-base p-6 w-full max-w-sm">
            <h3 className="text-[18px] font-bold text-expense mb-2">Hapus Seluruh Data Lokal?</h3>
            <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark mb-6">
              Tindakan ini akan mereset cache lokal dan target finansial Anda.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl font-bold text-[13px] border border-border-light dark:border-border-dark text-text-muted-light"
              >
                Batal
              </button>
              <button 
                onClick={handleResetData}
                className="flex-1 py-2.5 rounded-xl font-bold text-[13px] bg-expense hover:bg-[#dc2626] text-white"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Achievements Section */}
        <div className="card-base p-6 sm:p-8 col-span-1 md:col-span-2">
          <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark mb-2 flex items-center gap-2 font-display">
            <Award className="text-warning" size={20} />
            Pencapaian Finansial (Financial Milestones)
          </h2>
          <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark mb-6">
            Level pencapaian dihitung otomatis dari total kekayaan bersih (Net Worth): <strong className="text-primary font-bold">Rp {totalBalance.toLocaleString('id-ID')}</strong>
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {levels.map(level => (
              <div 
                key={level.name} 
                className={`p-5 rounded-[20px] border transition-all ${
                  level.achieved 
                    ? 'border-primary bg-primary/5 shadow-sm' 
                    : 'border-border-light dark:border-border-dark opacity-40 grayscale'
                }`}
              >
                <div className={`w-12 h-12 rounded-[14px] mb-4 flex items-center justify-center ${level.color}`}>
                  <Sparkles size={20} className={level.achieved ? 'text-white' : 'text-slate-600'} />
                </div>
                <h3 className="font-bold text-text-light dark:text-text-dark text-[14px]">{level.name}</h3>
                <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark mt-1 font-medium">
                  {level.threshold === 0 ? 'Mulai Mencatat' : `Min. Rp ${level.threshold.toLocaleString()}`}
                </p>
                <div className="mt-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${level.achieved ? 'bg-income/10 text-income' : 'bg-hover-light dark:bg-card-dark text-text-muted-light'}`}>
                    {level.achieved ? '✓ Tercapai' : 'Terkunci'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Logo */}
        <div className="card-base p-6 sm:p-8 col-span-1 md:col-span-2">
          <h2 className="text-[16px] font-bold text-text-light dark:text-text-dark mb-4 flex items-center gap-2 font-display">
            <ImageIcon className="text-primary" size={20} />
            Kustomisasi Logo Aplikasi
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-[20px] bg-bg-light dark:bg-bg-dark border-2 border-dashed border-border-light dark:border-border-dark flex items-center justify-center overflow-hidden relative group shrink-0">
              {logo ? (
                <>
                  <img src={logo} alt="Custom Logo" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => saveLogo && saveLogo(null)} className="p-2 text-white hover:text-expense transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </>
              ) : (
                <Shield size={32} className="text-text-muted-light dark:text-text-muted-dark opacity-50" />
              )}
            </div>
            
            <div className="flex-1 space-y-3 w-full text-center sm:text-left">
              <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark">
                Unggah logo kustom Anda sendiri untuk mempersonalisasi sidebar dan favicon aplikasi. Gunakan format PNG atau JPEG.
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-primary text-white font-bold text-[13px] hover:bg-[#5244E0] cursor-pointer transition-colors shadow-sm">
                  <Upload size={16} />
                  Pilih Gambar
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 2 * 1024 * 1024) {
                        toast.error('Ukuran gambar maksimal 2MB');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (saveLogo) {
                          saveLogo(reader.result as string);
                          toast.success('Logo berhasil diperbarui!');
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                </label>
                {logo && (
                  <button 
                    onClick={() => saveLogo && saveLogo(null)}
                    className="px-4 py-2.5 rounded-[12px] border border-border-light dark:border-border-dark text-expense font-bold text-[13px] hover:bg-expense/10 transition-colors"
                  >
                    Hapus Logo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Backup & Restore */}
        <div className="card-base p-6 sm:p-8">
          <h2 className="text-[16px] font-bold text-text-light dark:text-text-dark mb-4 flex items-center gap-2 font-display">
            <Database className="text-primary" size={20} />
            Cadangkan & Pulihkan
          </h2>
          <div className="space-y-3">
            <button 
              onClick={handleBackup} 
              className="w-full flex items-center justify-between p-3.5 rounded-[14px] bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-bold text-[13px]"
            >
              <span className="flex items-center gap-2">
                <Download size={16} /> Unduh Backup JSON
              </span>
              <span className="text-[11px] font-normal">Simpan ke Perangkat</span>
            </button>

            <label className="w-full flex items-center justify-between p-3.5 rounded-[14px] border border-dashed border-border-light dark:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark cursor-pointer transition-colors font-semibold text-[13px] text-text-light dark:text-text-dark">
              <span className="flex items-center gap-2">
                <Upload size={16} className="text-primary" /> Pulihkan dari File JSON
              </span>
              <input type="file" accept=".json" className="hidden" onChange={handleRestoreJSON} />
            </label>
          </div>
        </div>

        {/* Pemeliharaan Data */}
        <div className="card-base p-6 sm:p-8">
          <h2 className="text-[16px] font-bold text-text-light dark:text-text-dark mb-4 flex items-center gap-2 font-display">
            <RefreshCw className="text-expense" size={20} />
            Pemeliharaan Data
          </h2>
          <div className="space-y-3">
            <button 
              onClick={() => onNavigate?.('Laporan')}
              className="w-full flex items-center justify-between p-3.5 rounded-[14px] border border-border-light dark:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-colors font-semibold text-[13px] text-text-light dark:text-text-dark"
            >
              <span>Buka Menu Laporan Keuangan</span>
              <FileText size={16} className="text-text-muted-light" />
            </button>

            <button 
              onClick={() => setShowResetConfirm(true)}
              className="w-full flex items-center justify-between p-3.5 rounded-[14px] bg-expense/10 text-expense hover:bg-expense/20 transition-colors font-bold text-[13px]"
            >
              <span className="flex items-center gap-2">
                <Trash2 size={16} /> Reset Cache Lokal
              </span>
              <span className="text-[11px] font-normal">Bersihkan Cache</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
