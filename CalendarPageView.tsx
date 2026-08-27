import React from 'react';
import { ProfileType } from '../types';
import { useFinance } from '../context/FinanceContext';
import { CalendarView } from './CalendarView';
import { CalendarDays } from 'lucide-react';

interface CalendarPageViewProps {
  profile: ProfileType;
}

export function CalendarPageView({ profile }: CalendarPageViewProps) {
  const { filteredTransactions, deleteTransaction } = useFinance();

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
          <div className="w-12 h-12 rounded-[16px] bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <CalendarDays size={24} strokeWidth={2.5} />
          </div>
          <span>Kalender Transaksi ({profile})</span>
        </h1>
        <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark">
          Tinjau riwayat dan jadwal perputaran uang berdasarkan tanggal.
        </p>
      </div>

      <div className="card-base p-6 sm:p-8 min-h-[560px]">
        <CalendarView transactions={filteredTransactions} onDelete={deleteTransaction} />
      </div>
    </div>
  );
}
