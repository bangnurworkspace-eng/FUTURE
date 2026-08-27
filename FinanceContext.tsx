import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Transaction, FilterState, ProfileType, Target, Category, PaymentMethod, TransactionType 
} from '../types';
import { 
  startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, 
  startOfYear, endOfYear, isWithinInterval, parseISO, 
  isSameDay, subMonths, format
} from 'date-fns';
import toast from 'react-hot-toast';
import { 
  apiFetchTransactions, 
  apiAddTransaction, 
  apiUpdateTransaction, 
  apiDeleteTransaction,
  isGasConfigured,
  SPREADSHEET_ID
} from '../services/api';

const TARGETS_KEY = 'bangnur_finance_targets_v3';
const CATEGORIES_KEY = 'bangnur_finance_categories_v3';
const TRANSACTIONS_KEY = 'bangnur_finance_transactions_v3';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'c-1', name: 'Makanan & Minuman', type: 'expense' },
  { id: 'c-2', name: 'Transportasi', type: 'expense' },
  { id: 'c-3', name: 'Tagihan & Utilitas', type: 'expense' },
  { id: 'c-4', name: 'Belanja Bulanan', type: 'expense' },
  { id: 'c-5', name: 'Hiburan & Liburan', type: 'expense' },
  { id: 'c-6', name: 'Kesehatan', type: 'expense' },
  { id: 'c-7', name: 'Gaji Bulanan', type: 'income' },
  { id: 'c-8', name: 'Freelance & Side Project', type: 'income' },
  { id: 'c-9', name: 'Bonus & Dividen', type: 'income' },
  { id: 'c-10', name: 'Dana Darurat', type: 'saving' },
  { id: 'c-11', name: 'Tabungan Rumah', type: 'saving' },
  { id: 'c-12', name: 'Liburan Impian', type: 'saving' }
];

export const SAMPLE_TARGETS: Target[] = [
  {
    id: 't-1',
    name: 'Tabungan Rumah Impian',
    targetAmount: 100000000,
    collectedAmount: 45000000,
    targetDate: new Date(new Date().getFullYear() + 1, 11, 31).toISOString(),
    owner: 'Gabungan',
    category: 'Tabungan Rumah'
  },
  {
    id: 't-2',
    name: 'Liburan Akhir Tahun ke Jepang',
    targetAmount: 25000000,
    collectedAmount: 16500000,
    targetDate: new Date(new Date().getFullYear(), 11, 20).toISOString(),
    owner: 'Raihan',
    category: 'Liburan Impian'
  },
  {
    id: 't-3',
    name: 'Dana Darurat 6 Bulan',
    targetAmount: 30000000,
    collectedAmount: 22500000,
    targetDate: new Date(new Date().getFullYear(), 9, 30).toISOString(),
    owner: 'Pasangan',
    category: 'Dana Darurat'
  }
];

const nowInit = new Date();
const curY = nowInit.getFullYear();
const curM = nowInit.getMonth();
const curD = nowInit.getDate();

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-init-1',
    date: new Date(curY, curM, curD, 9, 30).toISOString(),
    name: 'Gaji Pokok Bulanan',
    amount: 15000000,
    category: 'Gaji Bulanan',
    type: 'income',
    owner: 'Raihan',
    note: 'Gaji pokok bulanan',
    paymentMethod: 'Transfer'
  },
  {
    id: 'tx-init-2',
    date: new Date(curY, curM, Math.max(1, curD - 1), 14, 15).toISOString(),
    name: 'Gaji Pasangan',
    amount: 12000000,
    category: 'Gaji Bulanan',
    type: 'income',
    owner: 'Pasangan',
    note: 'Gaji bulanan pasangan',
    paymentMethod: 'Transfer'
  },
  {
    id: 'tx-init-3',
    date: new Date(curY, curM, Math.max(1, curD - 2), 19, 0).toISOString(),
    name: 'Freelance UI/UX Project',
    amount: 4500000,
    category: 'Freelance & Side Project',
    type: 'income',
    owner: 'Raihan',
    note: 'Termin pembayaran project web/app',
    paymentMethod: 'Transfer'
  },
  {
    id: 'tx-init-4',
    date: new Date(curY, curM, curD, 12, 10).toISOString(),
    name: 'Makan Siang & Kopi Resto',
    amount: 65000,
    category: 'Makanan & Minuman',
    type: 'expense',
    owner: 'Raihan',
    note: 'Makan siang dan minuman',
    paymentMethod: 'QRIS'
  },
  {
    id: 'tx-init-5',
    date: new Date(curY, curM, curD, 10, 0).toISOString(),
    name: 'Belanja Mingguan Supermarket',
    amount: 485000,
    category: 'Belanja Bulanan',
    type: 'expense',
    owner: 'Pasangan',
    note: 'Bahan pokok dapur & keperluan rumah',
    paymentMethod: 'Debit'
  },
  {
    id: 'tx-init-6',
    date: new Date(curY, curM, Math.max(1, curD - 1), 8, 30).toISOString(),
    name: 'Bensin Pertamax',
    amount: 150000,
    category: 'Transportasi',
    type: 'expense',
    owner: 'Raihan',
    note: 'Bahan bakar kendaraan',
    paymentMethod: 'Cash'
  },
  {
    id: 'tx-init-7',
    date: new Date(curY, curM, Math.max(1, curD - 3), 11, 0).toISOString(),
    name: 'Tagihan Listrik & Internet',
    amount: 850000,
    category: 'Tagihan & Utilitas',
    type: 'expense',
    owner: 'Gabungan',
    note: 'Listrik PLN & Wi-Fi bulanan',
    paymentMethod: 'Transfer'
  },
  {
    id: 'tx-init-8',
    date: new Date(curY, curM, Math.max(1, curD - 4), 16, 0).toISOString(),
    name: 'Setoran Dana Darurat',
    amount: 2000000,
    category: 'Dana Darurat',
    type: 'saving',
    owner: 'Gabungan',
    note: 'Alokasi rutin ke target dana darurat',
    paymentMethod: 'Transfer',
    targetId: 't-3'
  }
];

interface FinanceContextType {
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  targets: Target[];
  filteredTargets: Target[];
  categories: Category[];
  filter: FilterState;
  setFilter: (f: FilterState) => void;
  activeProfile: ProfileType;
  setActiveProfile: (p: ProfileType) => void;
  isLoading: boolean;
  isSyncing: boolean;
  apiError: string | null;
  spreadsheetId: string;
  refreshTransactions: () => Promise<void>;
  stats: {
    totalIncome: number;
    totalExpense: number;
    totalSaving: number;
    balance: number;
    cashFlow: number;
    savingsRate: number;
  };
  previousStats: {
    totalIncome: number;
    totalExpense: number;
    totalSaving: number;
    balance: number;
  };
  trends: {
    incomeTrend: { trend: 'up' | 'down' | 'neutral'; percent: string };
    expenseTrend: { trend: 'up' | 'down' | 'neutral'; percent: string };
    balanceTrend: { trend: 'up' | 'down' | 'neutral'; percent: string };
    savingTrend: { trend: 'up' | 'down' | 'neutral'; percent: string };
  };
  profileBalances: {
    Raihan: number;
    Pasangan: number;
    Gabungan: number;
  };
  setTransactions: (txs: Transaction[]) => void;
  setTargets: (tgs: Target[]) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (tx: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addTarget: (target: Omit<Target, 'id'>) => void;
  updateTarget: (target: Target) => void;
  deleteTarget: (id: string) => void;
  addFundsToTarget: (targetId: string, amount: number, paymentMethod?: PaymentMethod, note?: string) => Promise<void>;
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  seedSampleData: () => Promise<void>;
  resetAllData: () => Promise<void>;
  restoreData: (data: { transactions?: Transaction[]; targets?: Target[]; categories?: Category[] }) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ 
  children,
  profile: activeProfile,
  setProfile: setActiveProfile
}: { 
  children: React.ReactNode;
  profile: ProfileType;
  setProfile: (p: ProfileType) => void;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<FilterState>({ period: '30d' });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  /**
   * Helper untuk menyimpan transaksi ke state dan localStorage
   */
  const saveTransactions = (newTxs: Transaction[]) => {
    setTransactions(newTxs);
    try {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(newTxs));
    } catch (e) {
      console.warn('Gagal menyimpan transaksi ke localStorage:', e);
    }
  };

  /**
   * Fetch all transactions from Google Spreadsheet on initial load
   */
  const loadTransactionsFromSheet = useCallback(async (showToast = false) => {
    if (!isGasConfigured()) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setApiError(null);
      const data = await apiFetchTransactions();
      if (Array.isArray(data) && data.length > 0) {
        saveTransactions(data);
        if (showToast) {
          toast.success(`Berhasil memuat ${data.length} transaksi dari Google Spreadsheet!`);
        }
      } else if (showToast) {
        toast.success('Koneksi Google Spreadsheet terhubung (belum ada baris transaksi).');
      }
    } catch (err: any) {
      const errMsg = err?.message || 'Gagal terhubung ke Google Spreadsheet via GAS API';
      setApiError(errMsg);
      console.warn('[FinanceContext Notice] Info loading data from Google Spreadsheet:', errMsg);
      if (showToast) {
        toast.error(`Koneksi Spreadsheet: ${errMsg}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // 1. Muat transaksi dari localStorage atau SAMPLE_TRANSACTIONS terlebih dahulu
    try {
      const savedTxs = localStorage.getItem(TRANSACTIONS_KEY);
      if (savedTxs) {
        const parsed = JSON.parse(savedTxs);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTransactions(parsed);
        } else {
          setTransactions(SAMPLE_TRANSACTIONS);
          localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(SAMPLE_TRANSACTIONS));
        }
      } else {
        setTransactions(SAMPLE_TRANSACTIONS);
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(SAMPLE_TRANSACTIONS));
      }
    } catch {
      setTransactions(SAMPLE_TRANSACTIONS);
    }

    // 2. Jika URL Google Apps Script aktif, sinkronkan dari Google Spreadsheet di latar belakang
    loadTransactionsFromSheet(false);

    // 3. Load targets and categories
    try {
      const savedTg = localStorage.getItem(TARGETS_KEY);
      const savedCt = localStorage.getItem(CATEGORIES_KEY);

      if (savedTg) {
        setTargets(JSON.parse(savedTg));
      } else {
        localStorage.setItem(TARGETS_KEY, JSON.stringify(SAMPLE_TARGETS));
        setTargets(SAMPLE_TARGETS);
      }

      if (savedCt) {
        setCategories(JSON.parse(savedCt));
      } else {
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
        setCategories(DEFAULT_CATEGORIES);
      }
    } catch (e) {
      console.error('Error loading auxiliary data:', e);
      setTargets(SAMPLE_TARGETS);
      setCategories(DEFAULT_CATEGORIES);
    }
  }, [loadTransactionsFromSheet]);

  const saveTargets = (newTg: Target[]) => {
    setTargets(newTg);
    localStorage.setItem(TARGETS_KEY, JSON.stringify(newTg));
  };

  const saveCategories = (newCt: Category[]) => {
    setCategories(newCt);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(newCt));
  };

  // Profile overall net balances
  const profileBalances = useMemo(() => {
    let raihan = 0;
    let pasangan = 0;
    let gabungan = 0;

    transactions.forEach(tx => {
      const val = tx.type === 'income' ? tx.amount : tx.type === 'expense' ? -tx.amount : -tx.amount;
      if (tx.owner === 'Raihan') raihan += val;
      if (tx.owner === 'Pasangan') pasangan += val;
      if (tx.owner === 'Gabungan') gabungan += val;
    });

    return {
      Raihan: raihan,
      Pasangan: pasangan,
      Gabungan: raihan + pasangan + gabungan
    };
  }, [transactions]);

  // Date intervals calculation based on filter
  const { currentInterval, previousInterval } = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end: Date = endOfDay(now);
    let prevStart: Date;
    let prevEnd: Date;

    switch (filter.period) {
      case 'today':
        start = startOfDay(now);
        prevStart = startOfDay(subDays(now, 1));
        prevEnd = endOfDay(subDays(now, 1));
        break;
      case 'yesterday':
        start = startOfDay(subDays(now, 1));
        end = endOfDay(subDays(now, 1));
        prevStart = startOfDay(subDays(now, 2));
        prevEnd = endOfDay(subDays(now, 2));
        break;
      case '7d':
        start = startOfDay(subDays(now, 6));
        prevStart = startOfDay(subDays(now, 13));
        prevEnd = endOfDay(subDays(now, 7));
        break;
      case '30d':
        start = startOfDay(subDays(now, 29));
        prevStart = startOfDay(subDays(now, 59));
        prevEnd = endOfDay(subDays(now, 30));
        break;
      case '90d':
        start = startOfDay(subDays(now, 89));
        prevStart = startOfDay(subDays(now, 179));
        prevEnd = endOfDay(subDays(now, 90));
        break;
      case '6m':
        start = startOfDay(subMonths(now, 6));
        prevStart = startOfDay(subMonths(now, 12));
        prevEnd = endOfDay(subMonths(now, 6));
        break;
      case '1y':
        start = startOfDay(subMonths(now, 12));
        prevStart = startOfDay(subMonths(now, 24));
        prevEnd = endOfDay(subMonths(now, 12));
        break;
      case 'month':
        if (filter.year !== undefined && filter.month !== undefined) {
          const dt = new Date(filter.year, filter.month, 1);
          start = startOfMonth(dt);
          end = endOfMonth(dt);
          const prevDt = subMonths(dt, 1);
          prevStart = startOfMonth(prevDt);
          prevEnd = endOfMonth(prevDt);
        } else {
          start = startOfMonth(now);
          const prevDt = subMonths(now, 1);
          prevStart = startOfMonth(prevDt);
          prevEnd = endOfMonth(prevDt);
        }
        break;
      case 'year':
        if (filter.year !== undefined) {
          const dt = new Date(filter.year, 0, 1);
          start = startOfYear(dt);
          end = endOfYear(dt);
          const prevDt = new Date(filter.year - 1, 0, 1);
          prevStart = startOfYear(prevDt);
          prevEnd = endOfYear(prevDt);
        } else {
          start = startOfYear(now);
          const prevDt = new Date(now.getFullYear() - 1, 0, 1);
          prevStart = startOfYear(prevDt);
          prevEnd = endOfYear(prevDt);
        }
        break;
      case 'custom':
        if (filter.startDate && filter.endDate) {
          start = startOfDay(parseISO(filter.startDate));
          end = endOfDay(parseISO(filter.endDate));
          const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
          prevStart = startOfDay(subDays(start, diffDays));
          prevEnd = endOfDay(subDays(start, 1));
        } else {
          start = startOfDay(subDays(now, 29));
          prevStart = startOfDay(subDays(now, 59));
          prevEnd = endOfDay(subDays(now, 30));
        }
        break;
      default:
        start = startOfDay(subDays(now, 29));
        prevStart = startOfDay(subDays(now, 59));
        prevEnd = endOfDay(subDays(now, 30));
    }

    return {
      currentInterval: { start, end },
      previousInterval: { start: prevStart, end: prevEnd }
    };
  }, [filter]);

  // Filtered transactions based on active profile and date interval
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // 1. Profile filter
      if (activeProfile !== 'Gabungan' && tx.owner !== activeProfile && tx.owner !== 'Gabungan') {
        return false;
      }

      // 2. Date interval filter
      try {
        const txDate = parseISO(tx.date);
        return isWithinInterval(txDate, currentInterval);
      } catch (e) {
        return false;
      }
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, activeProfile, currentInterval]);

  // Previous period filtered transactions for trend calculations
  const previousFilteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (activeProfile !== 'Gabungan' && tx.owner !== activeProfile && tx.owner !== 'Gabungan') {
        return false;
      }
      try {
        const txDate = parseISO(tx.date);
        return isWithinInterval(txDate, previousInterval);
      } catch (e) {
        return false;
      }
    });
  }, [transactions, activeProfile, previousInterval]);

  // Filtered targets
  const filteredTargets = useMemo(() => {
    return targets.filter(t => {
      if (activeProfile === 'Gabungan') return true;
      return t.owner === activeProfile || t.owner === 'Gabungan';
    });
  }, [targets, activeProfile]);

  // Calculate current period stats
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSaving = 0;

    filteredTransactions.forEach(tx => {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
      if (tx.type === 'saving') totalSaving += tx.amount;
    });

    const cashFlow = totalIncome - totalExpense;
    const balance = totalIncome - totalExpense - totalSaving;
    const savingsRate = totalIncome > 0 ? Math.round((totalSaving / totalIncome) * 100) : 0;

    return {
      totalIncome,
      totalExpense,
      totalSaving,
      balance,
      cashFlow,
      savingsRate
    };
  }, [filteredTransactions]);

  // Calculate previous period stats
  const previousStats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSaving = 0;

    previousFilteredTransactions.forEach(tx => {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
      if (tx.type === 'saving') totalSaving += tx.amount;
    });

    const balance = totalIncome - totalExpense - totalSaving;

    return {
      totalIncome,
      totalExpense,
      totalSaving,
      balance
    };
  }, [previousFilteredTransactions]);

  // Calculate trends
  const trends = useMemo(() => {
    const calcTrend = (curr: number, prev: number, isExpense = false) => {
      if (prev === 0) {
        if (curr === 0) return { trend: 'neutral' as const, percent: '0%' };
        return { trend: isExpense ? 'down' as const : 'up' as const, percent: '+100%' };
      }
      const diff = ((curr - prev) / prev) * 100;
      const rounded = Math.abs(Math.round(diff));
      if (diff > 0) {
        return {
          trend: isExpense ? 'down' as const : 'up' as const,
          percent: `+${rounded}%`
        };
      } else if (diff < 0) {
        return {
          trend: isExpense ? 'up' as const : 'down' as const,
          percent: `-${rounded}%`
        };
      }
      return { trend: 'neutral' as const, percent: '0%' };
    };

    return {
      incomeTrend: calcTrend(stats.totalIncome, previousStats.totalIncome, false),
      expenseTrend: calcTrend(stats.totalExpense, previousStats.totalExpense, true),
      balanceTrend: calcTrend(stats.balance, previousStats.balance, false),
      savingTrend: calcTrend(stats.totalSaving, previousStats.totalSaving, false)
    };
  }, [stats, previousStats]);

  /**
   * Add Transaction -> Optimistic UI + Save to localStorage + POST to Google Spreadsheet if configured
   */
  const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
    setIsSyncing(true);
    const tempId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newTx: Transaction = {
      ...tx,
      id: tempId
    };

    // Update UI dan localStorage seketika (Optimistic Local-First)
    const updatedTxs = [newTx, ...transactions];
    saveTransactions(updatedTxs);

    if (isGasConfigured()) {
      try {
        await apiAddTransaction(newTx);
        toast.success('Transaksi tersimpan ke Google Spreadsheet!');
      } catch (err: any) {
        const errMsg = err?.message || 'Gagal menyimpan transaksi ke Google Spreadsheet';
        console.warn('[FinanceContext Notice] Transaction sync info:', errMsg);
        toast.error(`Catatan: ${errMsg}`);
      } finally {
        setIsSyncing(false);
      }
    } else {
      setIsSyncing(false);
      toast.success('Transaksi tersimpan secara lokal!');
    }
  };

  /**
   * Update Transaction -> Optimistic UI + Save to localStorage + POST to Google Spreadsheet if configured
   */
  const updateTransaction = async (updatedTx: Transaction) => {
    setIsSyncing(true);
    const updated = transactions.map(t => t.id === updatedTx.id ? updatedTx : t);
    saveTransactions(updated);

    if (isGasConfigured()) {
      try {
        await apiUpdateTransaction(updatedTx);
        toast.success('Transaksi berhasil diperbarui di Google Spreadsheet!');
      } catch (err: any) {
        const errMsg = err?.message || 'Gagal memperbarui transaksi di Google Spreadsheet';
        console.warn('[FinanceContext Notice] Transaction sync info:', errMsg);
        toast.error(`Catatan: ${errMsg}`);
      } finally {
        setIsSyncing(false);
      }
    } else {
      setIsSyncing(false);
      toast.success('Transaksi berhasil diperbarui secara lokal!');
    }
  };

  /**
   * Delete Transaction -> Optimistic UI + Save to localStorage + POST to Google Spreadsheet if configured
   */
  const deleteTransaction = async (id: string) => {
    setIsSyncing(true);
    const updated = transactions.filter(t => t.id !== id);
    saveTransactions(updated);

    if (isGasConfigured()) {
      try {
        await apiDeleteTransaction(id);
        toast.success('Transaksi berhasil dihapus dari Google Spreadsheet.');
      } catch (err: any) {
        const errMsg = err?.message || 'Gagal menghapus transaksi dari Google Spreadsheet';
        console.warn('[FinanceContext Notice] Transaction sync info:', errMsg);
        toast.error(`Catatan: ${errMsg}`);
      } finally {
        setIsSyncing(false);
      }
    } else {
      setIsSyncing(false);
      toast.success('Transaksi dihapus secara lokal.');
    }
  };

  const addTarget = (target: Omit<Target, 'id'>) => {
    const newTg: Target = {
      ...target,
      id: `t-${Date.now()}`
    };
    const updated = [...targets, newTg];
    saveTargets(updated);
    toast.success('Target finansial baru berhasil dibuat!');
  };

  const updateTarget = (updatedTarget: Target) => {
    const updated = targets.map(t => t.id === updatedTarget.id ? updatedTarget : t);
    saveTargets(updated);
    toast.success('Target finansial berhasil diperbarui!');
  };

  const deleteTarget = (id: string) => {
    const updated = targets.filter(t => t.id !== id);
    saveTargets(updated);
    toast.success('Target berhasil dihapus.');
  };

  const addFundsToTarget = async (targetId: string, amount: number, paymentMethod: PaymentMethod = 'Transfer', note = '') => {
    const target = targets.find(t => t.id === targetId);
    if (!target) return;

    const newCollected = target.collectedAmount + amount;
    const updatedTarget = { ...target, collectedAmount: newCollected };
    const updatedTargets = targets.map(t => t.id === targetId ? updatedTarget : t);
    saveTargets(updatedTargets);

    // Also record a saving transaction
    await addTransaction({
      date: new Date().toISOString(),
      name: `Setoran: ${target.name}`,
      amount: amount,
      category: target.category || 'Tabungan',
      type: 'saving',
      owner: target.owner,
      note: note || `Alokasi dana untuk target ${target.name}`,
      paymentMethod,
      targetId: target.id
    });

    toast.success(`Berhasil menambahkan Rp ${amount.toLocaleString('id-ID')} ke target "${target.name}"!`);
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...category,
      id: `c-${Date.now()}`
    };
    const updated = [...categories, newCat];
    saveCategories(updated);
    toast.success('Kategori baru berhasil ditambahkan!');
  };

  const updateCategory = (updatedCat: Category) => {
    const updated = categories.map(c => c.id === updatedCat.id ? updatedCat : c);
    saveCategories(updated);
    toast.success('Kategori berhasil diperbarui!');
  };

  const deleteCategory = (id: string) => {
    const updated = categories.filter(c => c.id !== id);
    saveCategories(updated);
    toast.success('Kategori berhasil dihapus.');
  };

  const seedSampleData = async () => {
    saveTransactions(SAMPLE_TRANSACTIONS);
    saveTargets(SAMPLE_TARGETS);
    saveCategories(DEFAULT_CATEGORIES);
    if (isGasConfigured()) {
      await loadTransactionsFromSheet(true);
    } else {
      toast.success('Data contoh berhasil dimuat!');
    }
  };

  const resetAllData = async () => {
    saveTransactions([]);
    saveTargets([]);
    saveCategories(DEFAULT_CATEGORIES);
    toast.success('Data lokal telah direset.');
  };

  const restoreData = async (data: { transactions?: Transaction[]; targets?: Target[]; categories?: Category[] }) => {
    if (data.transactions && Array.isArray(data.transactions)) {
      saveTransactions(data.transactions);
    }
    if (data.targets && Array.isArray(data.targets)) {
      saveTargets(data.targets);
    }
    if (data.categories && Array.isArray(data.categories)) {
      saveCategories(data.categories);
    }
    if (isGasConfigured()) {
      await loadTransactionsFromSheet(true);
    }
    toast.success('Data berhasil dimuat ulang!');
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        filteredTransactions,
        targets,
        filteredTargets,
        categories,
        filter,
        setFilter,
        activeProfile,
        setActiveProfile,
        isLoading,
        isSyncing,
        apiError,
        spreadsheetId: SPREADSHEET_ID,
        refreshTransactions: () => loadTransactionsFromSheet(true),
        stats,
        previousStats,
        trends,
        profileBalances,
        setTransactions,
        setTargets: saveTargets,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addTarget,
        updateTarget,
        deleteTarget,
        addFundsToTarget,
        addCategory,
        updateCategory,
        deleteCategory,
        seedSampleData,
        resetAllData,
        restoreData
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
