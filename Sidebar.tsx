import { motion } from 'motion/react';
import React from 'react';
import { 
  LayoutDashboard, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  Target, 
   
  CalendarDays, 
  Tags, 
  FileText, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Diamond
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  currentView: string;
  setCurrentView: (v: string) => void;
  logo?: string | null;
  isMobile?: boolean;
}

const MENU_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: ArrowDownToLine, label: 'Pemasukan' },
  { icon: ArrowUpFromLine, label: 'Pengeluaran' },
  { icon: Target, label: 'Target Tahunan' },
  { icon: CalendarDays, label: 'Kalender' },
  { icon: Tags, label: 'Kategori' },
  { icon: FileText, label: 'Laporan' },
  { icon: Settings, label: 'Pengaturan', bottom: true },
];

export function Sidebar({ collapsed, setCollapsed, currentView, setCurrentView, logo, isMobile }: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: isMobile ? '280px' : (collapsed ? '80px' : '280px') }}
      className="flex flex-col h-full sticky top-0 z-50 shrink-0 bg-transparent"
    >
      {/* Header / Logo */}
      <div className="p-6 flex items-center gap-4 overflow-hidden shrink-0 h-24">
        {logo ? (
          <div className="w-10 h-10 rounded-[14px] overflow-hidden flex-shrink-0 shadow-[0_8px_20px_rgba(109,93,246,0.2)] bg-white dark:bg-card-dark flex items-center justify-center">
            <img src={logo} alt="Custom Logo" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-10 h-10 bg-gradient-to-tr from-primary to-secondary rounded-[14px] flex items-center justify-center shadow-[0_8px_20px_rgba(109,93,246,0.3)] shrink-0">
            <Diamond className="text-white shrink-0" fill="currentColor" size={18} />
          </div>
        )}
        <motion.span 
          animate={{ opacity: isMobile ? 1 : (collapsed ? 0 : 1), display: isMobile ? 'block' : (collapsed ? 'none' : 'block') }}
          className="font-display font-bold tracking-tight text-xl whitespace-nowrap text-text-light dark:text-text-dark"
        >
          Raihan Finance
        </motion.span>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-1.5 px-4 mt-2">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.label;
          return (
            <div key={item.label} className={item.bottom ? 'mt-auto mb-4' : ''}>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); setCurrentView(item.label); }}
                className={`flex items-center gap-4 px-4 py-3 rounded-[16px] transition-all duration-300 relative group overflow-hidden ${
                  isActive 
                    ? 'bg-surface-light dark:bg-card-dark text-primary dark:text-white shadow-[0_4px_12px_rgb(0,0,0,0.02)] font-medium' 
                    : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-white hover:bg-hover-light dark:hover:bg-card-dark/50'
                }`}
                title={collapsed ? item.label : ''}
              >
                <Icon size={20} className={`shrink-0 transition-colors ${isActive ? 'text-primary' : 'text-text-muted-light group-hover:text-text-light dark:text-text-muted-dark dark:group-hover:text-white'}`} strokeWidth={isActive ? 2.5 : 2} />
                <motion.span 
                  animate={{ opacity: isMobile ? 1 : (collapsed ? 0 : 1), display: isMobile ? 'block' : (collapsed ? 'none' : 'block') }}
                  className="whitespace-nowrap text-[15px]"
                >
                  {item.label}
                </motion.span>
                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full"
                  />
                )}
              </a>
            </div>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      {!isMobile && (
        <div className="p-4 flex justify-center shrink-0 mb-2">
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-2.5 rounded-[14px] hover:bg-hover-light dark:hover:bg-card-dark text-text-muted-light dark:text-text-muted-dark transition-colors w-full flex justify-center items-center"
          >
            {collapsed ? <ChevronRight size={20} strokeWidth={2.5} /> : <ChevronLeft size={20} strokeWidth={2.5} />}
          </button>
        </div>
      )}
    </motion.aside>
  );
}

