import React, { useState, useMemo } from "react";
import { ProfileType, TransactionType } from "../types";
import { useFinance } from "../context/FinanceContext";
import { format, parseISO, startOfDay, endOfDay } from "date-fns";
import { FileText, Download, Filter, Search, Trash2, Printer, ArrowDownToLine, ArrowUpFromLine, Target } from "lucide-react";
import toast from "react-hot-toast";

interface ReportViewProps {
  profile: ProfileType;
}

export function ReportView({ profile }: ReportViewProps) {
  const { transactions, categories, deleteTransaction } = useFinance();
  
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  React.useEffect(() => {
    setCategoryFilter('all');
  }, [typeFilter]);

  const reportTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Filter by profile
      if (profile !== 'Gabungan' && tx.owner !== profile && tx.owner !== 'Gabungan') {
        return false;
      }
      
      // Filter by type
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      
      // Filter by category
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (tx.name || '').toLowerCase().includes(q);
        const matchesCat = (tx.category || '').toLowerCase().includes(q);
        const matchesNote = (tx.note || '').toLowerCase().includes(q);
        if (!matchesName && !matchesCat && !matchesNote) return false;
      }
      
      // Filter by date range
      const txDate = parseISO(tx.date);
      if (startDate && txDate < startOfDay(parseISO(startDate))) {
        return false;
      }
      if (endDate && txDate > endOfDay(parseISO(endDate))) {
        return false;
      }
      
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, profile, typeFilter, categoryFilter, searchQuery, startDate, endDate]);

  const reportStats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSaving = 0;
    reportTransactions.forEach(tx => {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
      if (tx.type === 'saving') totalSaving += tx.amount;
    });
    const netCash = totalIncome - totalExpense;
    return { totalIncome, totalExpense, totalSaving, netCash };
  }, [reportTransactions]);

  const handleExportCSV = () => {
    if (reportTransactions.length === 0) {
      toast.error("Tidak ada data transaksi untuk diekspor");
      return;
    }
    toast.success("Mengunduh laporan CSV...");
    let csv = "Tanggal,Nama Transaksi,Kategori,Tipe,Nominal (Rp),Pemilik,Metode Pembayaran,Catatan\n";
    reportTransactions.forEach((tx) => {
      const cleanName = (tx.name || '').replace(/"/g, '""');
      const cleanNote = (tx.note || '').replace(/"/g, '""');
      csv += `${format(parseISO(tx.date), "yyyy-MM-dd HH:mm")},"${cleanName}","${tx.category}","${tx.type}",${tx.amount},"${tx.owner}","${tx.paymentMethod || ''}","${cleanNote}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Keuangan_${profile}_${format(new Date(), "yyyyMMdd_HHmm")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
            <div className="w-12 h-12 rounded-[16px] bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <FileText size={24} strokeWidth={2.5} />
            </div>
            <span>Laporan Keuangan ({profile})</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
            Analisis data, pencarian mendalam, dan ekspor laporan transaksi.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-surface-light dark:bg-card-dark text-text-light dark:text-text-dark border border-border-light dark:border-border-dark px-4 py-2.5 rounded-xl font-bold hover:bg-hover-light dark:hover:bg-bg-dark transition-colors cursor-pointer text-[13px]"
          >
            <Printer size={16} /> Cetak
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-primary hover:bg-[#5244E0] text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-[0_4px_16px_rgba(109,93,246,0.3)] cursor-pointer text-[13px]"
          >
            <Download size={16} /> Unduh CSV
          </button>
        </div>
      </div>
      
      {/* Filters Card */}
      <div className="card-base p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={18} className="text-primary" />
          <h2 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display">Filter & Pencarian Laporan</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-1.5 lg:col-span-1">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Cari Kata Kunci</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light" />
              <input 
                type="text"
                placeholder="Nama / catatan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl pl-9 pr-4 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5 lg:col-span-1">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Tipe Transaksi</label>
            <select 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-3 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
            >
              <option value="all">Semua Tipe</option>
              <option value="income">Pemasukan Saja</option>
              <option value="expense">Pengeluaran Saja</option>
              <option value="saving">Tabungan Saja</option>
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-1">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Kategori</label>
            <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-3 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
            >
              <option value="all">Semua Kategori</option>
              {categories
                .filter(c => typeFilter === 'all' || c.type === typeFilter)
                .map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-1">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Dari Tanggal</label>
            <input 
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-3 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-1.5 lg:col-span-1">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Hingga Tanggal</label>
            <input 
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-3 py-2.5 text-[13px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-base p-5 text-center">
          <p className="text-text-muted-light dark:text-text-muted-dark text-[11px] font-bold uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
            <ArrowDownToLine size={14} className="text-income" /> Total Pemasukan
          </p>
          <p className="text-[22px] font-bold text-income font-display">
            Rp {reportStats.totalIncome.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="card-base p-5 text-center">
          <p className="text-text-muted-light dark:text-text-muted-dark text-[11px] font-bold uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
            <ArrowUpFromLine size={14} className="text-expense" /> Total Pengeluaran
          </p>
          <p className="text-[22px] font-bold text-expense font-display">
            Rp {reportStats.totalExpense.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="card-base p-5 text-center">
          <p className="text-text-muted-light dark:text-text-muted-dark text-[11px] font-bold uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
            <Target size={14} className="text-primary" /> Total Tabungan
          </p>
          <p className="text-[22px] font-bold text-primary font-display">
            Rp {reportStats.totalSaving.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="card-base p-5 text-center">
          <p className="text-text-muted-light dark:text-text-muted-dark text-[11px] font-bold uppercase tracking-wider mb-1">
            Surplus Kas Bersih
          </p>
          <p className={`text-[22px] font-bold font-display ${reportStats.netCash >= 0 ? 'text-income' : 'text-expense'}`}>
            {reportStats.netCash >= 0 ? '+' : ''}Rp {reportStats.netCash.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card-base p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display">
            Daftar Transaksi ({reportTransactions.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-light dark:border-border-dark">
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Tanggal</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Deskripsi</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Kategori</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Pemilik</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Tipe</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase text-right">Nominal</th>
                <th className="p-3 text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {reportTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-b border-border-light/50 dark:border-border-dark/50 hover:bg-bg-light dark:hover:bg-bg-dark transition-colors"
                >
                  <td className="p-3 text-[13px] text-text-light dark:text-text-dark whitespace-nowrap">
                    {format(parseISO(tx.date), "dd MMM yyyy, HH:mm")}
                  </td>
                  <td className="p-3 text-[13px] text-text-light dark:text-text-dark font-medium">
                    <p className="truncate max-w-[200px]">{tx.name || tx.category}</p>
                    {tx.note && <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark italic truncate max-w-[200px]">{tx.note}</p>}
                  </td>
                  <td className="p-3 text-[13px] text-text-muted-light dark:text-text-muted-dark">
                    <span className="px-2 py-0.5 rounded-md bg-hover-light dark:bg-card-dark border border-border-light dark:border-border-dark text-[11px]">
                      {tx.category}
                    </span>
                  </td>
                  <td className="p-3 text-[13px]">
                    <span className="font-semibold text-primary text-[12px]">
                      {tx.owner}
                    </span>
                  </td>
                  <td className="p-3 text-[13px]">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        tx.type === "income" ? "bg-income/10 text-income" : 
                        tx.type === "expense" ? "bg-expense/10 text-expense" : 
                        "bg-primary/10 text-primary"
                      }`}
                    >
                      {tx.type === 'income' ? 'Pemasukan' : tx.type === 'expense' ? 'Pengeluaran' : 'Tabungan'}
                    </span>
                  </td>
                  <td
                    className={`p-3 text-[14px] font-bold text-right ${
                      tx.type === "income" ? "text-income" : 
                      tx.type === "expense" ? "text-expense" : 
                      "text-primary"
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => {
                        deleteTransaction(tx.id);
                        toast.success("Transaksi dihapus");
                      }}
                      className="p-1.5 rounded-lg text-text-muted-light hover:text-expense hover:bg-expense/10 transition-colors"
                      title="Hapus Transaksi"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {reportTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-text-muted-light dark:text-text-muted-dark text-[13px]"
                  >
                    Tidak ada transaksi yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
