import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Calendar, Tag, User } from 'lucide-react';
import { ProfileType } from '../types';
import { useFinance } from '../context/FinanceContext';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO } from 'date-fns';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileType;
}

export function GlobalSearch({ isOpen, onClose, profile }: GlobalSearchProps) {
  const { transactions, targets } = useFinance();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const searchResults = React.useMemo(() => {
    if (!query.trim()) return { transactions: [], targets: [] };
    const lowerQuery = query.toLowerCase();

    const filteredTxs = transactions.filter(t => 
      (t.name || '').toLowerCase().includes(lowerQuery) ||
      (t.category || '').toLowerCase().includes(lowerQuery) ||
      t.amount.toString().includes(lowerQuery) ||
      (t.note || '').toLowerCase().includes(lowerQuery) ||
      (t.owner || '').toLowerCase().includes(lowerQuery)
    ).slice(0, 6);

    const filteredTargets = targets.filter(t =>
      t.name.toLowerCase().includes(lowerQuery) ||
      t.targetAmount.toString().includes(lowerQuery) ||
      (t.category || '').toLowerCase().includes(lowerQuery)
    ).slice(0, 4);

    return { transactions: filteredTxs, targets: filteredTargets };
  }, [query, transactions, targets]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-[4px] z-[100]"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed top-[12dvh] left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-2xl bg-surface-light dark:bg-card-dark rounded-[24px] shadow-[0_32px_64px_rgba(0,0,0,0.2)] overflow-hidden z-[100] border border-border-light dark:border-border-dark"
          >
            <div className="flex items-center border-b border-border-light dark:border-border-dark px-5 py-4 bg-bg-light/50 dark:bg-bg-dark/50">
              <Search className="text-text-muted-light dark:text-text-muted-dark" size={20} />
              <input 
                ref={inputRef}
                type="text" 
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Cari transaksi, target, kategori, atau nominal..."
                className="flex-1 bg-transparent border-none outline-none px-4 text-[15px] font-medium text-text-light dark:text-text-dark placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark font-display"
              />
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase font-bold tracking-widest text-text-muted-light dark:text-text-muted-dark bg-hover-light dark:bg-bg-dark border border-border-light dark:border-border-dark px-2 py-1 rounded-[6px]">ESC</span>
                <button onClick={onClose} className="p-1.5 hover:bg-hover-light dark:hover:bg-bg-dark rounded-[10px] text-text-muted-light dark:text-text-muted-dark transition-colors border border-transparent hover:border-border-light dark:hover:border-border-dark">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-5 bg-surface-light dark:bg-card-dark">
              {query.trim() === '' ? (
                <div className="text-center py-10 text-text-muted-light dark:text-text-muted-dark">
                  <Search className="mx-auto mb-3 opacity-20" size={40} />
                  <p className="text-[13px]">Ketik untuk mencari di semua riwayat transaksi dan target finansial.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {searchResults.transactions.length > 0 && (
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark mb-3 px-1">Transaksi ({searchResults.transactions.length})</h3>
                      <div className="space-y-2">
                        {searchResults.transactions.map(tx => (
                          <div key={tx.id} className="flex items-center justify-between p-3 bg-bg-light dark:bg-bg-dark rounded-[14px] border border-border-light dark:border-border-dark hover:border-primary/40 transition-all">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                                tx.type === 'income' ? 'bg-income/10 text-income' :
                                tx.type === 'expense' ? 'bg-expense/10 text-expense' :
                                'bg-primary/10 text-primary'
                              }`}>
                                <Tag size={15} strokeWidth={2.5} />
                              </div>
                              <div>
                                <h4 className="font-bold text-[13px] text-text-light dark:text-text-dark">{tx.name || tx.category}</h4>
                                <div className="flex items-center gap-2 text-[11px] font-medium text-text-muted-light dark:text-text-muted-dark mt-0.5">
                                  <span className="flex items-center gap-1"><Calendar size={11} /> {format(parseISO(tx.date), 'dd MMM yyyy')}</span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1"><User size={11} /> {tx.owner}</span>
                                </div>
                              </div>
                            </div>
                            <div className={`font-bold text-[13px] ${tx.type === 'income' ? 'text-income' : tx.type === 'expense' ? 'text-expense' : 'text-primary'}`}>
                              {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString('id-ID')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.targets.length > 0 && (
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark mb-3 px-1">Target Finansial ({searchResults.targets.length})</h3>
                      <div className="space-y-2">
                        {searchResults.targets.map(target => (
                          <div key={target.id} className="flex items-center justify-between p-3 bg-bg-light dark:bg-bg-dark rounded-[14px] border border-border-light dark:border-border-dark hover:border-primary/40 transition-all">
                            <div>
                              <h4 className="font-bold text-[13px] text-text-light dark:text-text-dark">{target.name}</h4>
                              <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark mt-0.5 font-medium">{target.owner} • {Math.round((target.collectedAmount/target.targetAmount)*100)}% Terkumpul</p>
                            </div>
                            <div className="font-bold text-text-light dark:text-text-dark text-[13px]">
                              Rp {target.targetAmount.toLocaleString('id-ID')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.transactions.length === 0 && searchResults.targets.length === 0 && (
                    <div className="text-center py-10 text-text-muted-light dark:text-text-muted-dark">
                      <p className="text-[13px]">Tidak ditemukan hasil untuk "{query}".</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
