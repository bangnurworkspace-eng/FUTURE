import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ArrowUpFromLine, ArrowDownToLine, Target } from 'lucide-react';

interface QuickAddFABProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
  onAddTarget: () => void;
}

export function QuickAddFAB({ onAddIncome, onAddExpense, onAddTarget }: QuickAddFABProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="absolute bottom-24 right-6 lg:bottom-28 lg:right-8 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className="flex flex-col gap-3 mb-4 items-end"
          >
            <button 
              onClick={() => { onAddTarget(); setIsOpen(false); }}
              className="flex items-center gap-3 bg-surface-light dark:bg-card-dark px-4 py-2 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-border-light dark:border-border-dark hover:scale-105 transition-transform group"
            >
              <span className="text-[14px] font-bold text-text-light dark:text-text-dark">New Goal</span>
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <Target size={18} strokeWidth={2.5} />
              </div>
            </button>
            
            <button 
              onClick={() => { onAddExpense(); setIsOpen(false); }}
              className="flex items-center gap-3 bg-surface-light dark:bg-card-dark px-4 py-2 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-border-light dark:border-border-dark hover:scale-105 transition-transform group"
            >
              <span className="text-[14px] font-bold text-text-light dark:text-text-dark">Expense</span>
              <div className="w-9 h-9 rounded-full bg-expense/10 flex items-center justify-center text-expense group-hover:bg-expense group-hover:text-white transition-colors">
                <ArrowUpFromLine size={18} strokeWidth={2.5} />
              </div>
            </button>

            <button 
              onClick={() => { onAddIncome(); setIsOpen(false); }}
              className="flex items-center gap-3 bg-surface-light dark:bg-card-dark px-4 py-2 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-border-light dark:border-border-dark hover:scale-105 transition-transform group"
            >
              <span className="text-[14px] font-bold text-text-light dark:text-text-dark">Income</span>
              <div className="w-9 h-9 rounded-full bg-income/10 flex items-center justify-center text-income group-hover:bg-income group-hover:text-white transition-colors">
                <ArrowDownToLine size={18} strokeWidth={2.5} />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 bg-text-light dark:bg-white text-white dark:text-bg-dark rounded-full shadow-[0_12px_24px_rgba(0,0,0,0.2)] flex items-center justify-center transition-transform hover:scale-105 ${isOpen ? 'rotate-45' : ''}`}
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
    </div>
  );
}
