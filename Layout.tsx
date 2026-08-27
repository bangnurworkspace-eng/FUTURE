import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './components/Dashboard';
import { IncomeView } from './components/IncomeView';
import { ExpenseView } from './components/ExpenseView';
import { TargetView } from './components/TargetView';
import { CalendarPageView } from './components/CalendarPageView';
import { CategoryView } from './components/CategoryView';
import { ReportView } from './components/ReportView';
import { AIChat } from './components/AIChat';
import { GlobalSearch } from './components/GlobalSearch';
import { QuickAddFAB } from './components/QuickAddFAB';
import { SettingsView } from './components/SettingsView';
import { Toaster } from 'react-hot-toast';
import { ProfileType, ThemeType } from './types';
import { useCustomLogo } from './hooks/useCustomLogo';
import { FinanceProvider } from './context/FinanceContext';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<ThemeType>('light');
  const [profile, setProfile] = useState<ProfileType>('Raihan');
  const [currentView, setCurrentView] = useState('Dashboard');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { logo, saveLogo } = useCustomLogo();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as ThemeType;
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      setTheme(savedTheme);
    } else {
      setTheme('system');
    }
  }, []);

  // Handle dark mode class on HTML element based on theme
  useEffect(() => {
    const applyTheme = () => {
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (theme === 'dark' || (theme === 'system' && isSystemDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    applyTheme();
    
    // Save to localStorage
    localStorage.setItem('theme', theme);

    // Listen for system theme changes if in system mode
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll to top on view change
  useEffect(() => {
    const el = document.getElementById('main-scroll-container');
    if (el) el.scrollTop = 0;
  }, [currentView]);

  const setThemeMode = (newTheme: ThemeType) => {
    setTheme(newTheme);
  };

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <Dashboard profile={profile} onNavigate={setCurrentView} />;
      case 'Pemasukan': return <IncomeView profile={profile} onNavigate={setCurrentView} />;
      case 'Pengeluaran': return <ExpenseView profile={profile} onNavigate={setCurrentView} />;
      case 'Target Tahunan': return <TargetView profile={profile} onNavigate={setCurrentView} />;
      case 'Kalender': return <CalendarPageView profile={profile} />;
      case 'Kategori': return <CategoryView profile={profile} />;
      case 'Laporan': return <ReportView profile={profile} />;
      case 'Pengaturan': return <SettingsView profile={profile} theme={theme} setThemeMode={setThemeMode} logo={logo} saveLogo={saveLogo} onNavigate={setCurrentView} />;
      default: return <Dashboard profile={profile} onNavigate={setCurrentView} />;
    }
  };

  return (
    <FinanceProvider profile={profile} setProfile={setProfile}>
      <div className="flex h-[100dvh] overflow-hidden bg-bg-light dark:bg-bg-dark font-sans text-text-light dark:text-text-dark transition-colors duration-300 lg:p-4 lg:gap-4">
        {/* Mobile Sidebar Overlay */}
        {isMobile && mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
        
        {/* Sidebar Wrapper */}
        <div className={`${isMobile ? `fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 w-[280px] bg-surface-light dark:bg-card-dark ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}` : 'relative h-full'}`}>
          <Sidebar 
            collapsed={!isMobile && collapsed} 
            setCollapsed={setCollapsed} 
            currentView={currentView} 
            setCurrentView={(v) => { 
              setCurrentView(v); 
              if (isMobile) setMobileMenuOpen(false); 
            }} 
            logo={logo} 
            isMobile={isMobile}
          />
        </div>
        
        <main className="flex-1 flex flex-col h-full overflow-hidden relative lg:rounded-[24px] bg-surface-light dark:bg-card-dark lg:border border-border-light dark:border-border-dark lg:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-colors duration-300">
          <Topbar 
            theme={theme} 
            setThemeMode={setThemeMode} 
            profile={profile} 
            setProfile={setProfile} 
            onOpenSearch={() => setIsSearchOpen(true)}
            onMenuToggle={() => setMobileMenuOpen(true)}
            isMobile={isMobile}
          />
          
          <div className="flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar p-4 lg:p-6" id="main-scroll-container">
            {renderView()}
          </div>

          {/* Quick Add FAB */}
          <QuickAddFAB 
            onAddIncome={() => setCurrentView('Pemasukan')}
            onAddExpense={() => setCurrentView('Pengeluaran')}
            onAddTarget={() => setCurrentView('Target Tahunan')}
          />

          {/* AI Chat Toggle Button */}
          <button 
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 lg:bottom-8 lg:right-8 w-13 h-13 sm:w-14 sm:h-14 bg-primary hover:bg-[#5244E0] text-white rounded-full shadow-[0_8px_30px_rgba(109,93,246,0.4)] flex items-center justify-center transition-transform hover:scale-105 z-40 cursor-pointer"
            title="Tanya AI Finansial"
          >
            <span className="text-2xl">✨</span>
          </button>

          <AIChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} profile={profile} />
          <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} profile={profile} />
          <Toaster position="top-center" 
            toastOptions={{
              style: {
                background: theme === 'dark' ? '#12131A' : '#FFFFFF',
                color: theme === 'dark' ? '#FFFFFF' : '#1F2937',
                border: theme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #ECECF5',
                borderRadius: '16px'
              }
            }}
          />
        </main>
      </div>
    </FinanceProvider>
  );
}
