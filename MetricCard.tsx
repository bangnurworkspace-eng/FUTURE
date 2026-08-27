import { motion } from 'motion/react';
import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface MetricCardProps {
  title: string;
  value: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  icon: LucideIcon;
  onClick?: () => void;
  subtitle?: string;
}

export function MetricCard({ title, value, trend, trendValue, icon: Icon, onClick, subtitle }: MetricCardProps) {
  const isUp = trend === 'up';
  const isDown = trend === 'down';
  
  // Decide color scheme based on title context
  const isIncome = title.toLowerCase().includes('pemasukan') || title.toLowerCase().includes('income');
  const isExpense = title.toLowerCase().includes('pengeluaran') || title.toLowerCase().includes('expense');
  
  const accentColor = isIncome ? 'text-income' : isExpense ? 'text-expense' : 'text-primary';
  const bgAccent = isIncome ? 'bg-income/10' : isExpense ? 'bg-expense/10' : 'bg-primary/10';

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`card-base p-6 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_12px_40px_rgba(255,255,255,0.02)] transition-all ${
        onClick ? 'cursor-pointer hover:border-primary/40' : 'cursor-default'
      }`}
    >
      <div className="flex justify-between items-start mb-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${bgAccent} ${accentColor} transition-transform group-hover:scale-105`}>
            <Icon size={20} strokeWidth={2.5} />
          </div>
          <div>
            <span className="text-[13px] font-semibold text-text-muted-light dark:text-text-muted-dark">{title}</span>
            {subtitle && <p className="text-[11px] text-text-muted-light/80 dark:text-text-muted-dark/80">{subtitle}</p>}
          </div>
        </div>
      </div>
      
      <div className="relative z-10 flex flex-col gap-1.5">
        <div className="text-[26px] xl:text-[28px] tracking-tight font-bold font-display text-text-light dark:text-text-dark">
          {value}
        </div>
        
        {trendValue && (
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`flex items-center text-[11px] font-bold px-2 py-0.5 rounded-[6px] ${
              isUp ? 'text-income bg-income/10' : 
              isDown ? 'text-expense bg-expense/10' : 
              'text-text-muted-light bg-hover-light dark:bg-card-dark'
            }`}>
               {isUp ? <TrendingUp size={12} className="mr-1" /> : isDown ? <TrendingDown size={12} className="mr-1" /> : <Minus size={12} className="mr-1" />}
               {trendValue}
            </span>
            <span className="text-[11px] text-text-muted-light dark:text-text-muted-dark font-medium">vs periode lalu</span>
          </div>
        )}
      </div>

      {/* Decorative gradient blur in background */}
      <div className={`absolute -bottom-6 -right-6 w-32 h-32 ${bgAccent} blur-3xl rounded-full opacity-40 group-hover:opacity-70 transition-opacity pointer-events-none`}></div>
    </motion.div>
  );
}
