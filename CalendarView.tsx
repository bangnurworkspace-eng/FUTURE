import React, { useState } from 'react';
import { Transaction, ProfileType } from '../types';
import { 
  format, startOfMonth, endOfMonth, eachDayOfInterval, 
  isSameMonth, isSameDay, parseISO, startOfWeek, endOfWeek, addMonths, subMonths
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, ArrowDownToLine, ArrowUpFromLine, Target, Trash2, Calendar } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

interface CalendarViewProps {
  transactions: Transaction[];
  onDelete?: (id: string) => void;
}

export function CalendarView({ transactions, onDelete }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const getDayTransactions = (date: Date) => {
    return transactions.filter(tx => isSameDay(parseISO(tx.date), date));
  };

  const selectedTransactions = getDayTransactions(selectedDate);
  
  const dayIncome = selectedTransactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const dayExpense = selectedTransactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
  const daySaving = selectedTransactions.filter(t => t.type === 'saving').reduce((a, b) => a + b.amount, 0);
  const dayNet = dayIncome - dayExpense;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Calendar Grid Section */}
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-text-light dark:text-text-dark text-[20px] font-display">
              {format(currentDate, 'MMMM yyyy')}
            </h3>
            <button 
              onClick={goToToday}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors"
            >
              Hari Ini
            </button>
          </div>
          
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 rounded-xl bg-bg-light dark:bg-bg-dark text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors border border-border-light dark:border-border-dark">
              <ChevronLeft size={18} />
            </button>
            <button onClick={nextMonth} className="p-2 rounded-xl bg-bg-light dark:bg-bg-dark text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors border border-border-light dark:border-border-dark">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center mb-2">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => (
            <div key={day} className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider py-1">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2 flex-1 auto-rows-fr">
          {days.map((day, i) => {
            const dayTxs = getDayTransactions(day);
            const hasIncome = dayTxs.some(t => t.type === 'income');
            const hasExpense = dayTxs.some(t => t.type === 'expense');
            const hasSaving = dayTxs.some(t => t.type === 'saving');
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            const inMonth = isSameMonth(day, monthStart);

            return (
              <div 
                key={i} 
                onClick={() => setSelectedDate(day)}
                className={`min-h-[58px] sm:min-h-[70px] p-2 border rounded-2xl cursor-pointer transition-all relative flex flex-col justify-between ${
                  !inMonth ? 'opacity-30' : ''
                } ${
                  isSelected 
                    ? 'border-primary bg-primary/10 shadow-sm' 
                    : 'border-border-light dark:border-border-dark hover:border-primary/40 bg-bg-light dark:bg-bg-dark'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-[12px] font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                    isToday ? 'bg-primary text-white' : isSelected ? 'text-primary' : 'text-text-light dark:text-text-dark'
                  }`}>
                    {format(day, 'd')}
                  </span>
                  {dayTxs.length > 0 && (
                    <span className="text-[9px] font-bold px-1 rounded bg-hover-light dark:bg-card-dark text-text-muted-light">
                      {dayTxs.length}
                    </span>
                  )}
                </div>

                <div className="flex gap-1 mt-auto pt-1">
                  {hasIncome && <div className="w-1.5 h-1.5 rounded-full bg-income" title="Ada Pemasukan"></div>}
                  {hasExpense && <div className="w-1.5 h-1.5 rounded-full bg-expense" title="Ada Pengeluaran"></div>}
                  {hasSaving && <div className="w-1.5 h-1.5 rounded-full bg-primary" title="Ada Tabungan"></div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail Panel */}
      <div className="lg:col-span-5 xl:col-span-4 p-5 rounded-2xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border-light dark:border-border-dark">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark">Rincian Tanggal</p>
              <h4 className="text-[16px] font-bold text-text-light dark:text-text-dark font-display">
                {format(selectedDate, 'EEEE, dd MMMM yyyy')}
              </h4>
            </div>
          </div>

          {/* Daily Stats Summary */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div className="p-3 rounded-xl bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark">
              <span className="text-[10px] font-bold uppercase text-income flex items-center gap-1">
                <ArrowDownToLine size={12} /> Masuk
              </span>
              <p className="text-[14px] font-bold text-income mt-0.5">Rp {dayIncome.toLocaleString()}</p>
            </div>

            <div className="p-3 rounded-xl bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark">
              <span className="text-[10px] font-bold uppercase text-expense flex items-center gap-1">
                <ArrowUpFromLine size={12} /> Keluar
              </span>
              <p className="text-[14px] font-bold text-expense mt-0.5">Rp {dayExpense.toLocaleString()}</p>
            </div>
          </div>

          {/* Daily Transactions List */}
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto hide-scrollbar pr-1">
            {selectedTransactions.length === 0 ? (
              <div className="py-12 text-center text-text-muted-light dark:text-text-muted-dark text-[13px]">
                Tidak ada transaksi pada tanggal ini.
              </div>
            ) : (
              selectedTransactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-center p-3 rounded-xl bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark group">
                  <div className="min-w-0 pr-2">
                    <p className="text-[13px] font-bold text-text-light dark:text-text-dark truncate">{tx.name || tx.category}</p>
                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted-light dark:text-text-muted-dark mt-0.5">
                      <span className="font-semibold text-primary">{tx.owner}</span>
                      <span>•</span>
                      <span>{tx.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[13px] font-bold ${
                      tx.type === 'income' ? 'text-income' : tx.type === 'expense' ? 'text-expense' : 'text-primary'
                    }`}>
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString()}
                    </span>
                    {onDelete && (
                      <button 
                        onClick={() => onDelete(tx.id)}
                        className="p-1 rounded text-text-muted-light hover:text-expense transition-colors opacity-0 group-hover:opacity-100"
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {selectedTransactions.length > 0 && (
          <div className="pt-3 border-t border-border-light dark:border-border-dark flex justify-between items-center text-[12px] mt-4">
            <span className="font-bold text-text-muted-light dark:text-text-muted-dark">Saldo Bersih Hari Ini:</span>
            <span className={`font-bold text-[14px] ${dayNet >= 0 ? 'text-income' : 'text-expense'}`}>
              {dayNet >= 0 ? '+' : ''}Rp {dayNet.toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
