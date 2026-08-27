import React, { useState, useMemo } from 'react';
import { ProfileType, PaymentMethod } from '../types';
import { useFinance } from '../context/FinanceContext';
import { ArrowDownToLine, Save, Trash2, Calendar, Tag, User, Wallet, Search, Filter } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import { parseInputDateToISO, getTodayInputString } from '../utils/dateUtils';
import { formatRupiahInput, parseRupiahToNumber } from '../utils/currencyUtils';

interface IncomeViewProps {
  profile: ProfileType;
  onNavigate?: (view: string) => void;
}

export function IncomeView({ profile, onNavigate }: IncomeViewProps) {
  const { 
    addTransaction, deleteTransaction, categories, targets, 
    updateTarget, transactions, filteredTransactions, activeProfile 
  } = useFinance();
  
  const incomeCategories = categories.filter(c => c.type === 'income').map(c => c.name);
  const defaultCategory = incomeCategories.length > 0 ? incomeCategories[0] : 'Gaji Bulanan';

  const [formData, setFormData] = useState({
    date: getTodayInputString(),
    name: '',
    category: defaultCategory,
    amount: '',
    paymentMethod: 'Transfer' as PaymentMethod,
    note: '',
    owner: (profile === 'Gabungan' ? 'Raihan' : profile) as ProfileType,
    targetId: ''
  });

  const [viewScope, setViewScope] = useState<'all' | 'filtered'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const paymentMethods: PaymentMethod[] = ['Transfer', 'QRIS', 'Cash', 'Debit', 'Kredit'];

  // All income transactions for the active profile
  const allProfileIncomes = useMemo(() => {
    return transactions
      .filter(t => t.type === 'income' && (profile === 'Gabungan' || t.owner === profile || t.owner === 'Gabungan'))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, profile]);

  const periodIncomes = useMemo(() => {
    return filteredTransactions
      .filter(t => t.type === 'income')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredTransactions]);

  const displayedList = useMemo(() => {
    const source = viewScope === 'all' ? allProfileIncomes : periodIncomes;
    if (!searchQuery.trim()) return source;
    const q = searchQuery.toLowerCase();
    return source.filter(t => 
      (t.name && t.name.toLowerCase().includes(q)) ||
      t.category.toLowerCase().includes(q) ||
      (t.note && t.note.toLowerCase().includes(q)) ||
      t.owner.toLowerCase().includes(q)
    );
  }, [viewScope, allProfileIncomes, periodIncomes, searchQuery]);

  const totalIncomeAmount = displayedList.reduce((acc, t) => acc + t.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseRupiahToNumber(formData.amount);
    if (!amountNum || amountNum <= 0) {
      toast.error('Masukkan jumlah nominal pemasukan yang valid');
      return;
    }

    const txDateIso = parseInputDateToISO(formData.date);

    addTransaction({
      date: txDateIso,
      name: formData.name.trim() || formData.category,
      amount: amountNum,
      category: formData.category,
      type: 'income',
      owner: formData.owner as ProfileType,
      note: formData.note,
      paymentMethod: formData.paymentMethod,
      targetId: formData.targetId || undefined
    });

    // If allocated to a target, update the target collectedAmount
    if (formData.targetId) {
      const target = targets.find(t => t.id === formData.targetId);
      if (target) {
        updateTarget({
          ...target,
          collectedAmount: target.collectedAmount + amountNum
        });
      }
    }

    toast.success('Pemasukan berhasil dicatat!', {
      icon: '🎉',
      style: {
        borderRadius: '16px',
        background: '#16A34A',
        color: '#fff',
      }
    });

    setFormData(f => ({ ...f, name: '', amount: '', note: '', targetId: '' }));
  };

  const handleAddPreset = (valueToAdd: number) => {
    const current = parseRupiahToNumber(formData.amount);
    const nextVal = current + valueToAdd;
    setFormData(f => ({ ...f, amount: formatRupiahInput(nextVal) }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
            <div className="w-12 h-12 rounded-[16px] bg-income/10 text-income flex items-center justify-center shrink-0">
              <ArrowDownToLine size={24} strokeWidth={2.5} />
            </div>
            <span>Pemasukan ({profile})</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
            Catat dan pantau seluruh sumber pendapatan Anda secara terperinci.
          </p>
        </div>

        <div className="card-base px-5 py-3 flex items-center gap-3 self-start sm:self-auto">
          <div className="w-10 h-10 rounded-xl bg-income/10 text-income flex items-center justify-center font-bold">
            Rp
          </div>
          <div>
            <p className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
              {viewScope === 'all' ? 'Total Seluruh Pemasukan' : 'Total Pemasukan Periode Ini'}
            </p>
            <p className="text-[18px] font-bold text-income">Rp {totalIncomeAmount.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="card-base p-6 sm:p-8">
        <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark mb-6 font-display flex items-center gap-2">
          <Wallet size={20} className="text-income" /> Form Pencatatan Pemasukan
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Tanggal Transaksi</label>
              <input 
                type="date" 
                required
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Kategori Pemasukan</label>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                {incomeCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Nama Sumber / Deskripsi</label>
            <input 
              type="text" 
              placeholder="Contoh: Gaji Pokok Bulanan, Proyek UI Design, Bonus Akhir Tahun" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark" 
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">
                Nominal Pemasukan (Rp)
              </label>
              <span className="text-[11px] text-text-muted-light dark:text-text-muted-dark">
                Format otomatis titik ribuan (misal: 800.000)
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[20px] font-bold text-text-muted-light dark:text-text-muted-dark">Rp</span>
              <input 
                type="text" 
                inputMode="numeric"
                required
                placeholder="0" 
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: formatRupiahInput(e.target.value)})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[16px] pl-14 pr-4 py-4 text-[26px] font-bold text-income focus:outline-none focus:border-income transition-colors font-display" 
              />
            </div>
            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] font-semibold text-text-muted-light dark:text-text-muted-dark self-center mr-1">Tambah cepat:</span>
              {[
                { label: '+100 rb', val: 100000 },
                { label: '+500 rb', val: 500000 },
                { label: '+1 jt', val: 1000000 },
                { label: '+5 jt', val: 5000000 },
                { label: '+10 jt', val: 10000000 },
              ].map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleAddPreset(chip.val)}
                  className="px-2.5 py-1 rounded-lg bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-[11px] font-semibold text-text-light dark:text-text-dark hover:border-income/40 hover:bg-income/5 transition-all"
                >
                  {chip.label}
                </button>
              ))}
              {formData.amount && (
                <button
                  type="button"
                  onClick={() => setFormData(f => ({ ...f, amount: '' }))}
                  className="px-2.5 py-1 rounded-lg bg-expense/10 text-expense text-[11px] font-semibold hover:bg-expense/20 transition-all"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Metode Penerimaan</label>
              <select 
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Pemilik Akun</label>
              <select 
                value={formData.owner}
                onChange={e => setFormData({...formData, owner: e.target.value as ProfileType})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                <option value="Raihan">Raihan</option>
                <option value="Pasangan">Pasangan</option>
                <option value="Gabungan">Gabungan</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Alokasikan ke Target</label>
              <select 
                value={formData.targetId}
                onChange={e => setFormData({...formData, targetId: e.target.value})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                <option value="">Tidak dialokasikan (Langsung ke Saldo)</option>
                {targets.map(t => (
                  <option key={t.id} value={t.id}>{t.name} (Sisa: Rp {(t.targetAmount - t.collectedAmount).toLocaleString()})</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Catatan Tambahan</label>
            <input 
              type="text" 
              placeholder="Catatan opsional..." 
              value={formData.note}
              onChange={e => setFormData({...formData, note: e.target.value})}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-income transition-colors text-[14px] text-text-light dark:text-text-dark" 
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-income hover:bg-[#15803d] text-white font-bold py-4 rounded-[16px] shadow-[0_8px_24px_rgba(22,163,74,0.25)] transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 text-[15px] cursor-pointer"
          >
            <Save size={20} strokeWidth={2.5} />
            Simpan Pemasukan
          </button>
        </form>
      </div>

      {/* Income History List */}
      <div className="card-base p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
              <span>Daftar Riwayat Pemasukan</span>
              <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-income/10 text-income font-semibold">
                {displayedList.length} Transaksi
              </span>
            </h2>
            <p className="text-[12px] text-text-muted-light dark:text-text-muted-dark mt-0.5">
              Semua pemasukan yang tercatat otomatis tersimpan dan tersinkronisasi.
            </p>
          </div>

          {/* Scope Toggle */}
          <div className="flex items-center bg-bg-light dark:bg-bg-dark p-1 rounded-xl border border-border-light dark:border-border-dark self-start sm:self-auto">
            <button
              onClick={() => setViewScope('all')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                viewScope === 'all'
                  ? 'bg-surface-light dark:bg-card-dark text-text-light dark:text-text-dark shadow-sm'
                  : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark'
              }`}
            >
              Semua Riwayat ({allProfileIncomes.length})
            </button>
            <button
              onClick={() => setViewScope('filtered')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                viewScope === 'filtered'
                  ? 'bg-surface-light dark:bg-card-dark text-text-light dark:text-text-dark shadow-sm'
                  : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark'
              }`}
            >
              Periode Filter ({periodIncomes.length})
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted-light dark:text-text-muted-dark" />
          <input
            type="text"
            placeholder="Cari transaksi pemasukan (nama, kategori, catatan)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-income transition-colors"
          />
        </div>

        <div className="space-y-3">
          {displayedList.map(tx => (
            <div 
              key={tx.id} 
              className="flex items-center justify-between p-4 rounded-2xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-income/30 transition-all group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-income/10 text-income flex items-center justify-center shrink-0">
                  <ArrowDownToLine size={20} strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[14px] font-bold text-text-light dark:text-text-dark truncate">
                    {tx.name || tx.category}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted-light dark:text-text-muted-dark mt-1">
                    <span className="flex items-center gap-1"><Calendar size={12} /> {format(parseISO(tx.date), 'dd MMM yyyy, HH:mm')}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold text-primary"><User size={12} /> {tx.owner}</span>
                    <span>•</span>
                    <span className="bg-surface-light dark:bg-card-dark px-2 py-0.5 rounded-md border border-border-light dark:border-border-dark">{tx.category}</span>
                    {tx.paymentMethod && <span className="text-text-muted-light dark:text-text-muted-dark font-medium">({tx.paymentMethod})</span>}
                  </div>
                  {tx.note && <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark italic mt-0.5">{tx.note}</p>}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="text-[16px] font-bold text-income font-display">
                    +Rp {tx.amount.toLocaleString('id-ID')}
                  </p>
                </div>
                <button 
                  onClick={() => deleteTransaction(tx.id)}
                  className="p-2 rounded-xl text-text-muted-light hover:text-expense hover:bg-expense/10 transition-colors"
                  title="Hapus Transaksi"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {displayedList.length === 0 && (
            <div className="py-12 text-center text-text-muted-light dark:text-text-muted-dark text-[14px]">
              {searchQuery ? 'Tidak ada pemasukan yang sesuai kata kunci pencarian.' : 'Belum ada riwayat pemasukan untuk tampilan ini.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
