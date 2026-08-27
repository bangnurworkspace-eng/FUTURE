import React, { useMemo } from 'react';
import { MetricCard } from './MetricCard';
import { 
  Wallet, TrendingUp, TrendingDown, Target, 
  CalendarDays, Activity, Clock, ArrowDownToLine,
  ArrowUpFromLine, Tags, FileText, ChevronRight,
  PlusCircle, Sparkles, PieChart
} from 'lucide-react';
import { ProfileType } from '../types';
import { motion } from 'motion/react';
import { useFinance } from '../context/FinanceContext';
import { FilterBar } from './FilterBar';
import { format, parseISO, isSameDay, subDays, startOfWeek, isWithinInterval, endOfWeek } from 'date-fns';

interface DashboardProps {
  profile: ProfileType;
  onNavigate?: (view: string) => void;
}

export function Dashboard({ profile, onNavigate }: DashboardProps) {
  const { 
    transactions, filteredTransactions, filter, setFilter, 
    stats, trends, profileBalances, filteredTargets, categories 
  } = useFinance();

  const now = new Date();
  
  // Real balance changes calculations
  const todayTxs = useMemo(() => {
    return transactions.filter(t => 
      isSameDay(parseISO(t.date), now) && (profile === 'Gabungan' || t.owner === profile || t.owner === 'Gabungan')
    );
  }, [transactions, profile]);

  const thisWeekTxs = useMemo(() => {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    return transactions.filter(t => {
      const d = parseISO(t.date);
      return isWithinInterval(d, { start: weekStart, end: weekEnd }) && (profile === 'Gabungan' || t.owner === profile || t.owner === 'Gabungan');
    });
  }, [transactions, profile]);

  const calcNet = (txs: typeof transactions) => {
    let inc = 0;
    let exp = 0;
    txs.forEach(t => {
      if (t.type === 'income') inc += t.amount;
      if (t.type === 'expense') exp += t.amount;
    });
    return inc - exp;
  };

  const todayNet = calcNet(todayTxs);
  const weekNet = calcNet(thisWeekTxs);
  const periodNet = stats.cashFlow;

  // Top spending categories calculation based on current filtered transactions
  const topExpenseCategories = useMemo(() => {
    const map: Record<string, number> = {};
    filteredTransactions.filter(t => t.type === 'expense').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0
      }));
  }, [filteredTransactions]);

  // Dynamic metrics configuration
  const metrics = useMemo(() => {
    if (profile === 'Gabungan') {
      return [
        { 
          title: 'Total Saldo Keluarga', 
          value: `Rp ${profileBalances.Gabungan.toLocaleString('id-ID')}`, 
          trend: trends.balanceTrend.trend, 
          trendValue: trends.balanceTrend.percent, 
          icon: Wallet,
          onClick: () => onNavigate?.('Laporan'),
          subtitle: 'Semua Akun'
        },
        { 
          title: 'Total Pemasukan', 
          value: `Rp ${stats.totalIncome.toLocaleString('id-ID')}`, 
          trend: trends.incomeTrend.trend, 
          trendValue: trends.incomeTrend.percent, 
          icon: TrendingUp,
          onClick: () => onNavigate?.('Pemasukan'),
          subtitle: 'Periode Terpilih'
        },
        { 
          title: 'Total Pengeluaran', 
          value: `Rp ${stats.totalExpense.toLocaleString('id-ID')}`, 
          trend: trends.expenseTrend.trend, 
          trendValue: trends.expenseTrend.percent, 
          icon: TrendingDown,
          onClick: () => onNavigate?.('Pengeluaran'),
          subtitle: 'Periode Terpilih'
        },
        { 
          title: 'Total Tabungan', 
          value: `Rp ${stats.totalSaving.toLocaleString('id-ID')}`, 
          trend: trends.savingTrend.trend, 
          trendValue: trends.savingTrend.percent, 
          icon: Target,
          onClick: () => onNavigate?.('Target Tahunan'),
          subtitle: `${stats.savingsRate}% Saving Rate`
        },
      ];
    }

    return [
      { 
        title: `Total Saldo ${profile}`, 
        value: `Rp ${(profileBalances[profile] || 0).toLocaleString('id-ID')}`, 
        trend: trends.balanceTrend.trend, 
        trendValue: trends.balanceTrend.percent, 
        icon: Wallet,
        onClick: () => onNavigate?.('Laporan')
      },
      { 
        title: 'Total Pemasukan', 
        value: `Rp ${stats.totalIncome.toLocaleString('id-ID')}`, 
        trend: trends.incomeTrend.trend, 
        trendValue: trends.incomeTrend.percent, 
        icon: TrendingUp,
        onClick: () => onNavigate?.('Pemasukan')
      },
      { 
        title: 'Total Pengeluaran', 
        value: `Rp ${stats.totalExpense.toLocaleString('id-ID')}`, 
        trend: trends.expenseTrend.trend, 
        trendValue: trends.expenseTrend.percent, 
        icon: TrendingDown,
        onClick: () => onNavigate?.('Pengeluaran')
      },
      { 
        title: 'Total Tabungan', 
        value: `Rp ${stats.totalSaving.toLocaleString('id-ID')}`, 
        trend: trends.savingTrend.trend, 
        trendValue: trends.savingTrend.percent, 
        icon: Target,
        onClick: () => onNavigate?.('Target Tahunan'),
        subtitle: `${stats.savingsRate}% Saving Rate`
      },
    ];
  }, [profile, stats, trends, profileBalances, onNavigate]);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header & Filter */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} key={profile} className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight font-display">
              Dashboard <span className="text-primary">{profile}</span>
            </h1>
            <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
              Ringkasan aktivitas dan kesehatan finansial yang tersinkronisasi.
            </p>
          </div>
          
          {/* Multi-Account Balance Pill */}
          <div className="flex items-center gap-2 bg-surface-light dark:bg-card-dark p-1.5 rounded-2xl border border-border-light dark:border-border-dark self-start sm:self-auto shadow-sm">
            <div className="px-3 py-1 text-center border-r border-border-light dark:border-border-dark">
              <p className="text-[10px] uppercase font-bold text-text-muted-light dark:text-text-muted-dark">Raihan</p>
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark">Rp {profileBalances.Raihan.toLocaleString()}</p>
            </div>
            <div className="px-3 py-1 text-center">
              <p className="text-[10px] uppercase font-bold text-text-muted-light dark:text-text-muted-dark">Pasangan</p>
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark">Rp {profileBalances.Pasangan.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Quick Action Navigation Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button 
            onClick={() => onNavigate?.('Pemasukan')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-income/40 hover:bg-income/5 transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-income/10 text-income flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ArrowDownToLine size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Pemasukan</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Catat dana masuk</p>
            </div>
          </button>

          <button 
            onClick={() => onNavigate?.('Pengeluaran')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-expense/40 hover:bg-expense/5 transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-expense/10 text-expense flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ArrowUpFromLine size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Pengeluaran</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Catat belanja</p>
            </div>
          </button>

          <button 
            onClick={() => onNavigate?.('Target Tahunan')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Target size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Target Gol</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Tabungan impian</p>
            </div>
          </button>

          <button 
            onClick={() => onNavigate?.('Kalender')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-border-light dark:hover:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <CalendarDays size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Kalender</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Jadwal transaksi</p>
            </div>
          </button>

          <button 
            onClick={() => onNavigate?.('Kategori')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-border-light dark:hover:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-info/10 text-info flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Tags size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Kategori</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Kelola pos dana</p>
            </div>
          </button>

          <button 
            onClick={() => onNavigate?.('Laporan')}
            className="card-base p-3.5 flex items-center gap-3 hover:border-border-light dark:hover:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-all text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileText size={16} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-text-light dark:text-text-dark truncate">Laporan</p>
              <p className="text-[10px] text-text-muted-light dark:text-text-muted-dark truncate">Ekspor data</p>
            </div>
          </button>
        </div>

        <FilterBar filter={filter} setFilter={setFilter} />
      </motion.div>

      {/* Grid Metric Cards */}
      <motion.div variants={container} initial="hidden" animate="show" key={`grid-${profile}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
        {metrics.map((m, i) => (
          <motion.div key={i} variants={item}>
            <MetricCard {...m} />
          </motion.div>
        ))}
      </motion.div>

      {/* Row 2: Visual Arus Kas & Analisis Kategori */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cashflow Breakdown Meter */}
        <div className="card-base p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
                <Activity size={18} className="text-primary"/> Arus Kas & Kesehatan Finansial
              </h3>
              <span className="text-[11px] font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
                Tingkat Tabungan: {stats.savingsRate}%
              </span>
            </div>

            {/* Visual Ratio Bar */}
            <div className="space-y-2 mb-6">
              <div className="h-4 w-full bg-border-light dark:bg-border-dark rounded-full overflow-hidden flex">
                {stats.totalIncome > 0 ? (
                  <>
                    <div 
                      className="h-full bg-expense transition-all duration-700" 
                      style={{ width: `${Math.min(100, Math.round((stats.totalExpense / stats.totalIncome) * 100))}%` }}
                      title={`Pengeluaran: ${Math.round((stats.totalExpense / stats.totalIncome) * 100)}%`}
                    />
                    <div 
                      className="h-full bg-primary transition-all duration-700" 
                      style={{ width: `${Math.min(100, Math.round((stats.totalSaving / stats.totalIncome) * 100))}%` }}
                      title={`Tabungan: ${Math.round((stats.totalSaving / stats.totalIncome) * 100)}%`}
                    />
                    <div 
                      className="h-full bg-income transition-all duration-700" 
                      style={{ width: `${Math.max(0, 100 - Math.round(((stats.totalExpense + stats.totalSaving) / stats.totalIncome) * 100))}%` }}
                      title={`Sisa Surplus: ${Math.max(0, 100 - Math.round(((stats.totalExpense + stats.totalSaving) / stats.totalIncome) * 100))}%`}
                    />
                  </>
                ) : (
                  <div className="h-full w-full bg-border-light dark:bg-border-dark" />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between text-[12px] gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-expense" />
                  <span className="text-text-muted-light dark:text-text-muted-dark">Pengeluaran:</span>
                  <span className="font-bold text-text-light dark:text-text-dark">Rp {stats.totalExpense.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-text-muted-light dark:text-text-muted-dark">Tabungan:</span>
                  <span className="font-bold text-text-light dark:text-text-dark">Rp {stats.totalSaving.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-income" />
                  <span className="text-text-muted-light dark:text-text-muted-dark">Surplus Saldo:</span>
                  <span className="font-bold text-income">Rp {Math.max(0, stats.balance).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border-light dark:border-border-dark">
            <div className="p-3.5 rounded-xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark">
              <p className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">Perubahan Hari Ini</p>
              <p className={`text-[16px] font-bold mt-1 ${todayNet >= 0 ? 'text-income' : 'text-expense'}`}>
                {todayNet >= 0 ? '+' : ''}Rp {todayNet.toLocaleString()}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark">
              <p className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">Perubahan Minggu Ini</p>
              <p className={`text-[16px] font-bold mt-1 ${weekNet >= 0 ? 'text-income' : 'text-expense'}`}>
                {weekNet >= 0 ? '+' : ''}Rp {weekNet.toLocaleString()}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark">
              <p className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">Net Kas Periode Ini</p>
              <p className={`text-[16px] font-bold mt-1 ${periodNet >= 0 ? 'text-income' : 'text-expense'}`}>
                {periodNet >= 0 ? '+' : ''}Rp {periodNet.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Top Expense Categories Widget */}
        <div className="card-base p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
                <PieChart size={18} className="text-expense"/> Kategori Pengeluaran Terbesar
              </h3>
            </div>

            <div className="space-y-3">
              {topExpenseCategories.map(cat => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="font-semibold text-text-light dark:text-text-dark truncate max-w-[150px]">{cat.name}</span>
                    <span className="font-bold text-text-light dark:text-text-dark">Rp {cat.amount.toLocaleString()} ({cat.percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-border-light dark:bg-border-dark rounded-full overflow-hidden">
                    <div className="h-full bg-expense rounded-full transition-all duration-700" style={{ width: `${cat.percentage}%` }} />
                  </div>
                </div>
              ))}
              {topExpenseCategories.length === 0 && (
                <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark py-4 text-center">
                  Belum ada pengeluaran pada periode ini.
                </p>
              )}
            </div>
          </div>

          <button 
            onClick={() => onNavigate?.('Kategori')}
            className="w-full mt-4 py-2 bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-primary/50 text-text-light dark:text-text-dark rounded-xl text-[12px] font-bold transition-colors flex items-center justify-center gap-1"
          >
            Lihat Analisis Kategori <ChevronRight size={14} />
          </button>
        </div>

      </motion.div>

      {/* Row 3: Target Tahunan, Kalender Preview & Recent Activity */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activity */}
        <div className="card-base p-6 flex flex-col h-[380px]">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
              <Clock size={18} className="text-primary"/> Aktivitas Terkini
            </h3>
            <span className="text-[11px] text-text-muted-light dark:text-text-muted-dark">{filteredTransactions.length} Transaksi</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto hide-scrollbar pr-1">
            {filteredTransactions.slice(0, 6).map(tx => (
              <div key={tx.id} className="flex justify-between items-center p-2.5 rounded-xl hover:bg-hover-light dark:hover:bg-bg-dark transition-colors border border-transparent hover:border-border-light dark:hover:border-border-dark">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.type === 'income' ? 'bg-income/10 text-income' : 
                    tx.type === 'expense' ? 'bg-expense/10 text-expense' : 
                    'bg-primary/10 text-primary'
                  }`}>
                    {tx.type === 'income' ? <TrendingUp size={15} /> : tx.type === 'expense' ? <TrendingDown size={15} /> : <Target size={15} />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-text-light dark:text-text-dark truncate max-w-[130px] sm:max-w-[180px]">
                      {tx.name || tx.category}
                    </div>
                    <div className="text-[11px] text-text-muted-light dark:text-text-muted-dark mt-0.5 flex items-center gap-1.5 truncate">
                      <span>{format(parseISO(tx.date), 'dd MMM, HH:mm')}</span>
                      <span>•</span>
                      <span className="font-semibold text-primary">{tx.owner}</span>
                      {tx.paymentMethod && <span>({tx.paymentMethod})</span>}
                    </div>
                  </div>
                </div>
                <div className={`text-[13px] font-bold shrink-0 text-right ${
                  tx.type === 'income' ? 'text-income' : 
                  tx.type === 'expense' ? 'text-expense' : 
                  'text-primary'
                }`}>
                  {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
            {filteredTransactions.length === 0 && (
              <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark text-center py-10">Belum ada aktivitas transaksi.</p>
            )}
          </div>

          <button 
            onClick={() => onNavigate?.('Laporan')} 
            className="w-full mt-3 py-2.5 bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-primary/50 text-text-light dark:text-text-dark rounded-xl text-[12px] font-bold transition-colors shrink-0"
          >
            Lihat Semua Transaksi
          </button>
        </div>

        {/* Target Tahunan Carousel/Grid */}
        <div className="card-base p-6 flex flex-col h-[380px] overflow-hidden">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
              <Target size={18} className="text-primary"/> Target Tahunan ({filteredTargets.length})
            </h3>
            <button 
              onClick={() => onNavigate?.('Target Tahunan')}
              className="text-[11px] font-bold text-primary hover:underline"
            >
              + Target Baru
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto hide-scrollbar pr-1">
            {filteredTargets.map(target => {
              const pct = Math.min(100, Math.round((target.collectedAmount / target.targetAmount) * 100));
              return (
                <div key={target.id} className="p-3.5 rounded-xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-text-light dark:text-text-dark truncate">{target.name}</div>
                      <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark font-medium mt-0.5">
                        Terkumpul: <span className="font-bold text-text-light dark:text-text-dark">Rp {target.collectedAmount.toLocaleString()}</span> / Rp {target.targetAmount.toLocaleString()}
                      </p>
                    </div>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 ${pct >= 100 ? 'bg-income/10 text-income' : 'bg-primary/10 text-primary'}`}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-border-light dark:border-border-dark rounded-full overflow-hidden">
                    <div className={`h-full ${pct >= 100 ? 'bg-income' : 'bg-primary'} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
            {filteredTargets.length === 0 && (
              <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark text-center py-10">Tidak ada target aktif.</p>
            )}
          </div>

          <button 
            onClick={() => onNavigate?.('Target Tahunan')} 
            className="w-full mt-3 py-2.5 bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-primary/50 text-text-light dark:text-text-dark rounded-xl text-[12px] font-bold transition-colors shrink-0"
          >
            Kelola Target Impian
          </button>
        </div>

        {/* Kalender Mini Preview */}
        <div className="card-base p-6 flex flex-col justify-between h-[380px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display flex items-center gap-2">
                <CalendarDays size={18} className="text-primary"/> Kalender Finansial
              </h3>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark mb-4">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex flex-col items-center justify-center shrink-0 border border-primary/20">
                <span className="text-[11px] font-bold uppercase">{format(now, 'MMM')}</span>
                <span className="text-[24px] font-bold font-display leading-none">{format(now, 'dd')}</span>
              </div>
              <div>
                <div className="text-[15px] font-bold text-text-light dark:text-text-dark">{format(now, 'EEEE, dd MMMM yyyy')}</div>
                <div className="text-[12px] text-text-muted-light dark:text-text-muted-dark mt-1">
                  {todayTxs.length} transaksi tercatat hari ini
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-text-muted-light dark:text-text-muted-dark">Pemasukan Hari Ini:</span>
                <span className="font-bold text-income">
                  Rp {todayTxs.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted-light dark:text-text-muted-dark">Pengeluaran Hari Ini:</span>
                <span className="font-bold text-expense">
                  Rp {todayTxs.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => onNavigate?.('Kalender')} 
            className="w-full py-2.5 bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark hover:border-primary/50 text-text-light dark:text-text-dark rounded-xl text-[12px] font-bold transition-colors"
          >
            Buka Kalender Lengkap
          </button>
        </div>

      </motion.div>
    </div>
  );
}
