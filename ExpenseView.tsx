import React, { useState, useMemo } from 'react';
import { ProfileType, PaymentMethod } from '../types';
import { useFinance } from '../context/FinanceContext';
import { ArrowUpFromLine, Save, Trash2, Calendar, User, ShoppingBag, CreditCard, Search } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import { parseInputDateToISO, getTodayInputString } from '../utils/dateUtils';
import { formatRupiahInput, parseRupiahToNumber } from '../utils/currencyUtils';

interface ExpenseViewProps {
  profile: ProfileType;
  onNavigate?: (view: string) => void;
}

export function ExpenseView({ profile, onNavigate }: ExpenseViewProps) {
  const { 
    addTransaction, deleteTransaction, categories, transactions, 
    filteredTransactions, activeProfile 
  } = useFinance();
  
  const expenseCategories = categories.filter(c => c.type === 'expense').map(c => c.name);
  const defaultCategory = expenseCategories.length > 0 ? expenseCategories[0] : 'Makanan & Minuman';

  const [formData, setFormData] = useState({
    date: getTodayInputString(),
    name: '',
    category: defaultCategory,
    amount: '',
    paymentMethod: 'QRIS' as PaymentMethod,
    note: '',
    owner: (profile === 'Gabungan' ? 'Raihan' : profile) as ProfileType
  });

  const [viewScope, setViewScope] = useState<'all' | 'filtered'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const paymentMethods: PaymentMethod[] = ['QRIS', 'Transfer', 'Cash', 'Debit', 'Kredit'];

  // All expense transactions for the active profile
  const allProfileExpenses = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense' && (profile === 'Gabungan' || t.owner === profile || t.owner === 'Gabungan'))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, profile]);

  const periodExpenses = useMemo(() => {
    return filteredTransactions
      .filter(t => t.type === 'expense')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredTransactions]);

  const displayedList = useMemo(() => {
    const source = viewScope === 'all' ? allProfileExpenses : periodExpenses;
    if (!searchQuery.trim()) return source;
    const q = searchQuery.toLowerCase();
    return source.filter(t => 
      (t.name && t.name.toLowerCase().includes(q)) ||
      t.category.toLowerCase().includes(q) ||
      (t.note && t.note.toLowerCase().includes(q)) ||
      t.owner.toLowerCase().includes(q)
    );
  }, [viewScope, allProfileExpenses, periodExpenses, searchQuery]);

  const totalExpenseAmount = displayedList.reduce((acc, t) => acc + t.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseRupiahToNumber(formData.amount);
    if (!amountNum || amountNum <= 0) {
      toast.error('Masukkan nominal pengeluaran yang valid');
      return;
    }

    const txDateIso = parseInputDateToISO(formData.date);

    addTransaction({
      date: txDateIso,
      name: formData.name.trim() || formData.category,
      amount: amountNum,
      category: formData.category,
      type: 'expense',
      owner: formData.owner as ProfileType,
      note: formData.note,
      paymentMethod: formData.paymentMethod
    });

    toast.success('Pengeluaran berhasil dicatat!', {
      icon: '💸',
      style: {
        borderRadius: '16px',
        background: '#EF4444',
        color: '#fff',
      }
    });

    setFormData(f => ({ ...f, name: '', amount: '', note: '' }));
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
            <div className="w-12 h-12 rounded-[16px] bg-expense/10 text-expense flex items-center justify-center shrink-0">
              <ArrowUpFromLine size={24} strokeWidth={2.5} />
            </div>
            <span>Pengeluaran ({profile})</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
            Catat setiap pengeluaran harian agar arus kas tetap terkontrol rapi.
          </p>
        </div>

        <div className="card-base px-5 py-3 flex items-center gap-3 self-start sm:self-auto">
          <div className="w-10 h-10 rounded-xl bg-expense/10 text-expense flex items-center justify-center font-bold">
            Rp
          </div>
          <div>
            <p className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
              {viewScope === 'all' ? 'Total Seluruh Pengeluaran' : 'Total Pengeluaran Periode Ini'}
            </p>
            <p className="text-[18px] font-bold text-expense">Rp {totalExpenseAmount.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="card-base p-6 sm:p-8">
        <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark mb-6 font-display flex items-center gap-2">
          <ShoppingBag size={20} className="text-expense" /> Form Pencatatan Pengeluaran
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
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Kategori Pengeluaran</label>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                {expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Nama Transaksi / Pengeluaran</label>
            <input 
              type="text" 
              placeholder="Contoh: Makan Siang Restoran, Belanja Mingguan Supermarket, Bensin Pertamax" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark" 
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">
                Nominal Pengeluaran (Rp)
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
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[16px] pl-14 pr-4 py-4 text-[26px] font-bold text-expense focus:outline-none focus:border-expense transition-colors font-display" 
              />
            </div>
            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] font-semibold text-text-muted-light dark:text-text-muted-dark self-center mr-1">Tambah cepat:</span>
              {[
                { label: '+10 rb', val: 10000 },
                { label: '+25 rb', val: 25000 },
                { label: '+50 rb', val: 50000 },
                { label: '+100 rb', val: 100000 },
                { label: '+500 rb', val: 500000 },
                { label: '+1 jt', val: 1000000 },
              ].map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleAddPreset(chip.val)}
                  className="px-2.5 py-1 rounded-lg bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-[11px] font-semibold text-text-light dark:text-text-dark hover:border-expense/40 hover:bg-expense/5 transition-all"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Metode Pembayaran</label>
              <select 
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Pemilik Akun</label>
              <select 
                value={formData.owner}
                onChange={e => setFormData({...formData, owner: e.target.value as ProfileType})}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark"
              >
                <option value="Raihan">Raihan</option>
                <option value="Pasangan">Pasangan</option>
                <option value="Gabungan">Gabungan</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Catatan / Detail Toko</label>
            <input 
              type="text" 
              placeholder="Catatan opsional..." 
              value={formData.note}
              onChange={e => setFormData({...formData, note: e.target.value})}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[14px] px-4 py-3 focus:outline-none focus:border-expense transition-colors text-[14px] text-text-light dark:text-text-dark" 
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-expense hover:bg-[#dc2626] text-white font-bold py-4 rounded-[16px] shadow-[0_8px_24px_rgba(239,68,68,0.25)] transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 text-[15px] cursor-pointer"
          >
            <Save size={20} strokeWidth={2.5} />
            Simpan Pengeluaran
          </button>
        </form>
      </div>

      {/* Expense History List */}
      <div className="card-base p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
              <span>Daftar Riwayat Pengeluaran</span>
              <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-expense/10 text-expense font-semibold">
                {displayedList.length} Transaksi
              </span>
            </h2>
            <p className="text-[12px] text-text-muted-light dark:text-text-muted-dark mt-0.5">
              Semua pengeluaran yang tercatat otomatis tersimpan dan tersinkronisasi.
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
              Semua Riwayat ({allProfileExpenses.length})
            </button>
            <button
              onClick={() => setViewScope('filtered')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                viewScope === 'filtered'
                  ? 'bg-surface-light dark:bg-card-dark text-text-light dark:text-text-dark shadow-sm'
                  : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark'
              }`}
            >
              Periode Filter ({periodExpenses.length})
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted-light dark:text-text-muted-dark" />
          <input
            type="text"
            placeholder="Cari transaksi pengeluaran (nama, kategori, catatan)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-expense transition-colors"
          />
        </div>

        <div className="space-y-3">
          {displayedList.map(tx => (
            <div 
              key={tx.id} 
              className="flex items-center justify-between p-4 rounded-2xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-expense/30 transition-all group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-expense/10 text-expense flex items-center justify-center shrink-0">
                  <ArrowUpFromLine size={20} strokeWidth={2.5} />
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
                    {tx.paymentMethod && (
                      <span className="flex items-center gap-1 text-primary font-semibold">
                        <CreditCard size={11} /> {tx.paymentMethod}
                      </span>
                    )}
                  </div>
                  {tx.note && <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark italic mt-0.5">{tx.note}</p>}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="text-[16px] font-bold text-expense font-display">
                    -Rp {tx.amount.toLocaleString('id-ID')}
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
              {searchQuery ? 'Tidak ada pengeluaran yang sesuai kata kunci pencarian.' : 'Belum ada riwayat pengeluaran untuk tampilan ini.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

