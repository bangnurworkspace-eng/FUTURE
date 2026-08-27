import React from 'react';
import { Transaction } from '../types';
import { format, parseISO } from 'date-fns';
import { Wallet, TrendingDown, TrendingUp, Landmark } from 'lucide-react';

interface RecentActivityProps {
  transactions: Transaction[];
}

export function RecentActivity({ transactions }: RecentActivityProps) {
  const recent = transactions.slice(0, 5);

  const getIcon = (type: string) => {
    switch (type) {
      case 'income': return <TrendingUp size={16} strokeWidth={2.5} />;
      case 'expense': return <TrendingDown size={16} strokeWidth={2.5} />;
      case 'saving': return <Landmark size={16} strokeWidth={2.5} />;
      default: return <Wallet size={16} strokeWidth={2.5} />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'income': return 'text-income bg-income/10';
      case 'expense': return 'text-expense bg-expense/10';
      case 'saving': return 'text-primary bg-primary/10';
      default: return 'text-text-muted-light bg-hover-light dark:bg-card-dark';
    }
  };

  return (
    <div className="space-y-2">
      {recent.length === 0 ? (
        <p className="text-center text-text-muted-light dark:text-text-muted-dark text-[13px] py-4">No recent activity.</p>
      ) : (
        recent.map(tx => (
          <div key={tx.id} className="flex items-center justify-between p-3 rounded-[16px] hover:bg-hover-light dark:hover:bg-bg-dark transition-colors border border-transparent hover:border-border-light dark:hover:border-border-dark cursor-pointer group">
            <div className="flex items-center gap-3.5">
              <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${getColor(tx.type)} transition-transform group-hover:scale-105`}>
                {getIcon(tx.type)}
              </div>
              <div>
                <p className="text-[14px] font-bold text-text-light dark:text-text-dark">{tx.category}</p>
                <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark font-medium mt-0.5">
                  {format(parseISO(tx.date), 'dd MMM yyyy, HH:mm')} • {tx.owner}
                </p>
              </div>
            </div>
            <p className={`text-[14px] font-bold ${tx.type === 'income' ? 'text-income' : tx.type === 'expense' ? 'text-expense' : 'text-primary'}`}>
              {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}Rp {tx.amount.toLocaleString('id-ID')}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
