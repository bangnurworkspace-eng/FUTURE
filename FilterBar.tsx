import React, { useState } from 'react';
import { FilterState, FilterPeriod } from '../types';
import { Calendar, ChevronDown, Filter } from 'lucide-react';

interface FilterBarProps {
  filter: FilterState;
  setFilter: (f: FilterState) => void;
}

const PERIODS: { label: string; value: FilterPeriod }[] = [
  { label: 'Hari Ini', value: 'today' },
  { label: 'Kemarin', value: 'yesterday' },
  { label: '7 Hari', value: '7d' },
  { label: '30 Hari', value: '30d' },
  { label: '90 Hari', value: '90d' },
  { label: '6 Bulan', value: '6m' },
  { label: '1 Tahun', value: '1y' },
];

export function FilterBar({ filter, setFilter }: FilterBarProps) {
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="card-base p-4 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-20">
      <div className="flex items-center gap-3 overflow-x-auto w-full hide-scrollbar">
        <div className="flex items-center gap-2 text-text-muted-light dark:text-text-muted-dark bg-bg-light dark:bg-bg-dark px-3 py-1.5 rounded-[12px] shrink-0 border border-border-light dark:border-border-dark">
          <Filter size={14} />
          <span className="text-[11px] font-bold uppercase tracking-wider">Filter</span>
        </div>
        
        {PERIODS.map(p => (
          <button
            key={p.value}
            onClick={() => {
              setFilter({ period: p.value });
              setShowCustom(false);
            }}
            className={`whitespace-nowrap px-4 py-1.5 rounded-[12px] text-[13px] font-bold transition-all shrink-0 ${
              filter.period === p.value && !showCustom
                ? 'bg-primary text-white shadow-[0_4px_12px_rgba(109,93,246,0.3)]'
                : 'text-text-muted-light dark:text-text-muted-dark hover:bg-hover-light dark:hover:bg-bg-dark hover:text-text-light dark:hover:text-text-dark border border-transparent hover:border-border-light dark:hover:border-border-dark'
            }`}
          >
            {p.label}
          </button>
        ))}
        
        <button
          onClick={() => setShowCustom(!showCustom)}
          className={`whitespace-nowrap px-4 py-1.5 rounded-[12px] text-[13px] font-bold transition-all shrink-0 flex items-center gap-2 ${
            showCustom || filter.period === 'custom' || filter.period === 'month' || filter.period === 'year'
              ? 'bg-primary text-white shadow-[0_4px_12px_rgba(109,93,246,0.3)]'
              : 'text-text-muted-light dark:text-text-muted-dark hover:bg-hover-light dark:hover:bg-bg-dark hover:text-text-light dark:hover:text-text-dark border border-transparent hover:border-border-light dark:hover:border-border-dark'
          }`}
        >
          <Calendar size={14} />
          Custom
          <ChevronDown size={14} className={showCustom ? 'rotate-180' : ''} />
        </button>
      </div>

      {showCustom && (
        <div className="absolute top-full left-0 right-0 mt-3 card-base p-5 shadow-[0_32px_64px_rgba(0,0,0,0.15)] flex flex-wrap gap-5 z-30">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">Start Date</label>
            <input 
              type="date" 
              className="bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[10px] px-3 py-2 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-light dark:text-text-dark transition-colors"
              onChange={(e) => setFilter({ period: 'custom', startDate: e.target.value, endDate: filter.endDate || new Date().toISOString().split('T')[0] })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">End Date</label>
            <input 
              type="date" 
              className="bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[10px] px-3 py-2 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-light dark:text-text-dark transition-colors"
              onChange={(e) => setFilter({ period: 'custom', endDate: e.target.value, startDate: filter.startDate || new Date().toISOString().split('T')[0] })}
            />
          </div>
          
          <div className="w-px bg-border-light dark:bg-border-dark mx-2 self-stretch hidden sm:block"></div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">Filter Month</label>
            <div className="flex gap-2">
              <select 
                className="bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[10px] px-3 py-2 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-light dark:text-text-dark transition-colors"
                onChange={(e) => setFilter({ period: 'month', month: parseInt(e.target.value), year: filter.year || new Date().getFullYear() })}
              >
                <option value="">Month</option>
                {Array.from({length: 12}).map((_, i) => (
                  <option key={i} value={i}>{new Date(2000, i, 1).toLocaleString('id-ID', { month: 'long' })}</option>
                ))}
              </select>
              <select 
                className="bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[10px] px-3 py-2 text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-light dark:text-text-dark transition-colors"
                onChange={(e) => setFilter({ period: 'month', year: parseInt(e.target.value), month: filter.month ?? new Date().getMonth() })}
              >
                <option value="">Year</option>
                {[2022, 2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
