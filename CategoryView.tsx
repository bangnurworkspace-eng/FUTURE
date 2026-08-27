import React, { useMemo, useState } from 'react';
import { ProfileType, TransactionType } from '../types';
import { useFinance } from '../context/FinanceContext';
import { motion, AnimatePresence } from 'motion/react';
import { Tags, Plus, X, Edit2, Trash2, ArrowDownToLine, ArrowUpFromLine, Target } from 'lucide-react';
import toast from 'react-hot-toast';

interface CategoryViewProps {
  profile: ProfileType;
}

export function CategoryView({ profile }: CategoryViewProps) {
  const { filteredTransactions, categories, addCategory, updateCategory, deleteCategory } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [deleteConfirmCat, setDeleteConfirmCat] = useState<{id: string, name: string} | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');

  const categoryStats = useMemo(() => {
    const statsMap: Record<string, { id: string, amount: number, count: number, type: TransactionType, isCustom: boolean }> = {};
    
    // Initialize from defined categories
    categories.forEach(c => {
      statsMap[c.name] = { id: c.id, amount: 0, count: 0, type: c.type, isCustom: true };
    });

    // Aggregate from transactions in the current profile view
    filteredTransactions.forEach(tx => {
      if (!statsMap[tx.category]) {
        statsMap[tx.category] = { id: '', amount: 0, count: 0, type: tx.type, isCustom: false };
      }
      statsMap[tx.category].amount += tx.amount;
      statsMap[tx.category].count += 1;
    });

    return Object.entries(statsMap).map(([name, data]) => ({
      name,
      ...data
    })).sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, categories]);

  const expenses = categoryStats.filter(c => c.type === 'expense');
  const incomes = categoryStats.filter(c => c.type === 'income');
  const savings = categoryStats.filter(c => c.type === 'saving');

  const totalExpenseSum = expenses.reduce((a, b) => a + b.amount, 0);
  const totalIncomeSum = incomes.reduce((a, b) => a + b.amount, 0);
  const totalSavingSum = savings.reduce((a, b) => a + b.amount, 0);

  const handleOpenAdd = () => {
    setEditingCategoryId(null);
    setNewCatName('');
    setNewCatType('expense');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: { id: string, name: string, type: TransactionType }) => {
    setEditingCategoryId(cat.id);
    setNewCatName(cat.name);
    setNewCatType(cat.type);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = (id: string, name: string) => {
    setDeleteConfirmCat({ id, name });
  };

  const executeDelete = () => {
    if (deleteConfirmCat) {
      deleteCategory(deleteConfirmCat.id);
      setDeleteConfirmCat(null);
      toast.success('Kategori berhasil dihapus');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim()) {
      if (editingCategoryId) {
        updateCategory({ id: editingCategoryId, name: newCatName.trim(), type: newCatType });
        toast.success('Kategori berhasil diperbarui!');
      } else {
        addCategory({ name: newCatName.trim(), type: newCatType });
        toast.success('Kategori baru berhasil ditambahkan!');
      }
      setNewCatName('');
      setIsModalOpen(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
            <div className="w-12 h-12 rounded-[16px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Tags size={24} strokeWidth={2.5} />
            </div>
            <span>Kategori ({profile})</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
            Kelola pos pengeluaran, pemasukan, dan alokasi tabungan Anda.
          </p>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-[#5244E0] text-white font-bold py-3.5 px-6 rounded-[14px] shadow-[0_8px_24px_rgba(109,93,246,0.25)] transition-all flex items-center gap-2 text-[14px] cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} strokeWidth={2.5} /> Tambah Kategori
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmCat && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card-base p-6 w-full max-w-sm"
            >
              <h3 className="text-[18px] font-bold text-text-light dark:text-text-dark mb-2">Hapus Kategori</h3>
              <p className="text-[14px] text-text-muted-light dark:text-text-muted-dark mb-6">
                Apakah Anda yakin ingin menghapus kategori <strong>"{deleteConfirmCat.name}"</strong>?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeleteConfirmCat(null)}
                  className="flex-1 py-2.5 rounded-[12px] font-bold text-[13px] border border-border-light dark:border-border-dark text-text-muted-light dark:text-text-muted-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-colors"
                >
                  Batal
                </button>
                <button 
                  onClick={executeDelete}
                  className="flex-1 py-2.5 rounded-[12px] font-bold text-[13px] bg-expense hover:bg-[#dc2626] text-white transition-colors"
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="card-base p-6 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display">
                  {editingCategoryId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold uppercase text-text-muted-light dark:text-text-muted-dark mb-1.5">Nama Kategori</label>
                  <input 
                    type="text" 
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    required
                    className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 text-[14px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
                    placeholder="Contoh: Belanja Bulanan, Transportasi"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold uppercase text-text-muted-light dark:text-text-muted-dark mb-1.5">Jenis Transaksi</label>
                  <select 
                    value={newCatType}
                    onChange={(e) => setNewCatType(e.target.value as TransactionType)}
                    className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 text-[14px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary transition-colors"
                  >
                    <option value="expense">Pengeluaran (Expense)</option>
                    <option value="income">Pemasukan (Income)</option>
                    <option value="saving">Tabungan (Saving)</option>
                  </select>
                </div>
                <div className="pt-2">
                  <button type="submit" className="w-full bg-primary hover:bg-[#5244E0] text-white font-bold py-3.5 rounded-xl shadow-[0_4px_16px_rgba(109,93,246,0.3)] transition-all text-[14px]">
                    Simpan Kategori
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categories Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pengeluaran */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[18px] font-bold text-expense flex items-center gap-2 font-display">
              <ArrowUpFromLine size={18} /> Pengeluaran
            </h2>
            <span className="text-[12px] font-bold text-expense bg-expense/10 px-2.5 py-0.5 rounded-md">
              Rp {totalExpenseSum.toLocaleString()}
            </span>
          </div>
          <div className="card-base p-5 space-y-4">
            {expenses.map((cat, idx) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="flex justify-between items-center group p-2 rounded-xl hover:bg-hover-light dark:hover:bg-bg-dark transition-colors">
                <div>
                  <div className="font-semibold text-text-light dark:text-text-dark text-[14px] flex items-center gap-2">
                    {cat.name}
                    {cat.isCustom && (
                      <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenEdit({id: cat.id, name: cat.name, type: cat.type})} className="p-1 rounded text-text-muted-light hover:text-primary transition-colors">
                          <Edit2 size={12} />
                        </button>
                        <button onClick={() => handleConfirmDelete(cat.id, cat.name)} className="p-1 rounded text-text-muted-light hover:text-expense transition-colors">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-text-muted-light dark:text-text-muted-dark">{cat.count} transaksi tercatat</div>
                </div>
                <div className="font-bold text-expense text-[14px]">
                  Rp {cat.amount.toLocaleString()}
                </div>
              </motion.div>
            ))}
            {expenses.length === 0 && <p className="text-[13px] text-text-muted-light py-4 text-center">Belum ada kategori pengeluaran</p>}
          </div>
        </div>
        
        {/* Pemasukan */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[18px] font-bold text-income flex items-center gap-2 font-display">
              <ArrowDownToLine size={18} /> Pemasukan
            </h2>
            <span className="text-[12px] font-bold text-income bg-income/10 px-2.5 py-0.5 rounded-md">
              Rp {totalIncomeSum.toLocaleString()}
            </span>
          </div>
          <div className="card-base p-5 space-y-4">
            {incomes.map((cat, idx) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="flex justify-between items-center group p-2 rounded-xl hover:bg-hover-light dark:hover:bg-bg-dark transition-colors">
                <div>
                  <div className="font-semibold text-text-light dark:text-text-dark text-[14px] flex items-center gap-2">
                    {cat.name}
                    {cat.isCustom && (
                      <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenEdit({id: cat.id, name: cat.name, type: cat.type})} className="p-1 rounded text-text-muted-light hover:text-primary transition-colors">
                          <Edit2 size={12} />
                        </button>
                        <button onClick={() => handleConfirmDelete(cat.id, cat.name)} className="p-1 rounded text-text-muted-light hover:text-expense transition-colors">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-text-muted-light dark:text-text-muted-dark">{cat.count} transaksi tercatat</div>
                </div>
                <div className="font-bold text-income text-[14px]">
                  Rp {cat.amount.toLocaleString()}
                </div>
              </motion.div>
            ))}
            {incomes.length === 0 && <p className="text-[13px] text-text-muted-light py-4 text-center">Belum ada kategori pemasukan</p>}
          </div>
        </div>

        {/* Tabungan */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[18px] font-bold text-primary flex items-center gap-2 font-display">
              <Target size={18} /> Tabungan
            </h2>
            <span className="text-[12px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-md">
              Rp {totalSavingSum.toLocaleString()}
            </span>
          </div>
          <div className="card-base p-5 space-y-4">
            {savings.map((cat, idx) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="flex justify-between items-center group p-2 rounded-xl hover:bg-hover-light dark:hover:bg-bg-dark transition-colors">
                <div>
                  <div className="font-semibold text-text-light dark:text-text-dark text-[14px] flex items-center gap-2">
                    {cat.name}
                    {cat.isCustom && (
                      <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenEdit({id: cat.id, name: cat.name, type: cat.type})} className="p-1 rounded text-text-muted-light hover:text-primary transition-colors">
                          <Edit2 size={12} />
                        </button>
                        <button onClick={() => handleConfirmDelete(cat.id, cat.name)} className="p-1 rounded text-text-muted-light hover:text-expense transition-colors">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-text-muted-light dark:text-text-muted-dark">{cat.count} transaksi tercatat</div>
                </div>
                <div className="font-bold text-primary text-[14px]">
                  Rp {cat.amount.toLocaleString()}
                </div>
              </motion.div>
            ))}
            {savings.length === 0 && <p className="text-[13px] text-text-muted-light py-4 text-center">Belum ada kategori tabungan</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
