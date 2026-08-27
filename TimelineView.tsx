import React from 'react';
import { Transaction } from '../types';
import { format, parseISO, isSameDay } from 'date-fns';

interface TimelineViewProps {
  transactions: Transaction[];
}

export function TimelineView({ transactions }: TimelineViewProps) {
  // Group by day for timeline
  const grouped = transactions.reduce((acc, tx) => {
    const date = format(parseISO(tx.date), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(tx);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      {sortedDates.map((dateStr, idx) => (
        <div key={dateStr} className="relative">
          {/* Timeline connecting line */}
          {idx !== sortedDates.length - 1 && (
            <div className="absolute left-2.5 top-8 bottom-[-24px] w-0.5 bg-border-light dark:bg-border-dark z-0"></div>
          )}
          
          <div className="flex items-center gap-3 mb-3 relative z-10">
            <div className="w-5 h-5 rounded-full bg-primary/20 border-2 border-primary flex-shrink-0"></div>
            <h4 className="text-[14px] font-bold text-text-light dark:text-text-dark">
              {isSameDay(parseISO(dateStr), new Date()) ? 'Today' : format(parseISO(dateStr), 'dd MMMM yyyy')}
            </h4>
          </div>
          
          <div className="ml-8 space-y-3">
            {grouped[dateStr].map(tx => (
              <div key={tx.id} className="bg-bg-light dark:bg-bg-dark rounded-[16px] p-3.5 border border-border-light dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-primary/30 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-bold text-text-light dark:text-text-dark">{tx.category}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-[6px] bg-hover-light dark:bg-card-dark text-text-muted-light dark:text-text-muted-dark font-semibold border border-border-light dark:border-border-dark">{tx.owner}</span>
                  </div>
                  <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark mt-1">{format(parseISO(tx.date), 'HH:mm')}{tx.note ? ` • ${tx.note}` : ''}</p>
                </div>
                <div className={`text-[13px] font-bold whitespace-nowrap ${tx.type === 'income' ? 'text-income' : tx.type === 'expense' ? 'text-expense' : 'text-primary'}`}>
                  {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {sortedDates.length === 0 && <p className="text-center text-[13px] text-text-muted-light dark:text-text-muted-dark py-4">No timeline events.</p>}
    </div>
  );
}
