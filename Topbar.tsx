import { motion, AnimatePresence } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { 
  Search, Sun, Moon, Monitor, Maximize, Bell, User, Users, Heart, ChevronDown, Menu
} from 'lucide-react';
import { ProfileType, ThemeType } from '../types';

interface TopbarProps {
  theme: ThemeType;
  setThemeMode: (theme: ThemeType) => void;
  profile: ProfileType;
  setProfile: (p: ProfileType) => void;
  onOpenSearch?: () => void;
  onMenuToggle?: () => void;
  isMobile?: boolean;
}

export function Topbar({ theme, setThemeMode, profile, setProfile, onOpenSearch, onMenuToggle, isMobile }: TopbarProps) {
  const [time, setTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  return (
    <header className="h-[72px] lg:h-[88px] bg-surface-light/80 dark:bg-card-dark/80 backdrop-blur-xl border-b border-border-light dark:border-border-dark sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between shrink-0 transition-colors duration-300">
      
      {/* Left section: Search & Menu */}
      <div className="flex items-center gap-2 lg:gap-6 flex-1 max-w-md">
        {isMobile && (
          <button 
            onClick={onMenuToggle}
            className="p-2 -ml-2 rounded-[12px] text-text-light dark:text-text-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-colors"
          >
            <Menu size={24} />
          </button>
        )}
        <div 
          className={`relative cursor-pointer group ${isMobile ? 'flex-1' : 'w-72'}`}
          onClick={onOpenSearch}
        >
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted-light dark:text-text-muted-dark group-hover:text-primary transition-colors">
            <Search size={18} />
          </div>
          <div className="w-full bg-bg-light dark:bg-bg-dark border border-transparent group-hover:border-primary/30 rounded-[16px] py-2.5 pl-12 pr-4 text-[15px] text-text-muted-light dark:text-text-muted-dark transition-all flex items-center justify-between shadow-sm">
            <span>Search transactions...</span>
            <span className="text-[11px] font-bold border border-border-light dark:border-border-dark px-2 py-0.5 rounded-[6px] text-text-muted-light dark:text-text-muted-dark bg-surface-light dark:bg-card-dark">⌘K</span>
          </div>
        </div>
        <div className="hidden lg:block text-[13px] font-medium text-text-muted-light dark:text-text-muted-dark">
          {formatDate(time)} <span className="ml-2 text-text-light dark:text-text-dark font-bold">{formatTime(time)}</span>
        </div>
      </div>

      {/* Right section: Info & Actions */}
      <div className="flex items-center gap-3 lg:gap-5 ml-2 lg:ml-4">
        
        {/* Theme Switcher Buttons */}
        <div className="hidden lg:flex items-center gap-1 bg-bg-light dark:bg-bg-dark p-1 rounded-[16px] border border-border-light dark:border-border-dark">
          <button 
            onClick={() => setThemeMode('light')}
            className={`p-2 rounded-[12px] transition-all duration-300 ${theme === 'light' ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md border-transparent' : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark bg-transparent border-transparent'}`}
            title="Light Mode"
          >
            <Sun size={16} strokeWidth={theme === 'light' ? 2.5 : 2} />
          </button>
          <button 
            onClick={() => setThemeMode('system')}
            className={`p-2 rounded-[12px] transition-all duration-300 ${theme === 'system' ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md border-transparent' : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark bg-transparent border-transparent'}`}
            title="System Mode"
          >
            <Monitor size={16} strokeWidth={theme === 'system' ? 2.5 : 2} />
          </button>
          <button 
            onClick={() => setThemeMode('dark')}
            className={`p-2 rounded-[12px] transition-all duration-300 ${theme === 'dark' ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md border-transparent' : 'text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark bg-transparent border-transparent'}`}
            title="Dark Mode"
          >
            <Moon size={16} strokeWidth={theme === 'dark' ? 2.5 : 2} />
          </button>
        </div>
        
        <div className="flex items-center gap-2 lg:gap-3">
          <button 
            onClick={toggleFullscreen}
            className="p-2.5 rounded-[14px] bg-bg-light dark:bg-bg-dark text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-white transition-colors hidden sm:block"
            title="Toggle Fullscreen"
          >
            <Maximize size={18} strokeWidth={2.5} />
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2.5 rounded-[14px] bg-bg-light dark:bg-bg-dark text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-white transition-colors relative"
            >
              <Bell size={18} strokeWidth={2.5} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-expense rounded-full border-2 border-bg-light dark:border-bg-dark"></span>
            </button>
            <AnimatePresence>
              {isNotifOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-80 bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-[20px] shadow-[0_12px_40px_rgb(0,0,0,0.08)] z-50 overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                    <span className="font-bold text-[15px] text-text-light dark:text-text-dark">Notifications</span>
                    <span className="text-[11px] font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-full">3 New</span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {/* Notification Items */}
                    <div className="p-4 border-b border-border-light dark:border-border-dark hover:bg-hover-light dark:hover:bg-bg-dark cursor-pointer transition-colors">
                      <p className="text-[13px] font-semibold text-text-light dark:text-text-dark flex items-center gap-2">
                        <span className="w-2 h-2 bg-warning rounded-full"></span> Budget Alert
                      </p>
                      <p className="text-[12px] text-text-muted-light dark:text-text-muted-dark mt-1">You have spent 85% of your monthly dining budget.</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="w-px h-6 bg-border-light dark:bg-border-dark hidden sm:block"></div>

        {/* Profile Switcher */}
        <div className="relative group cursor-pointer">
          <div className="flex items-center gap-2 lg:gap-3 bg-bg-light dark:bg-bg-dark hover:bg-hover-light dark:hover:bg-border-dark pl-1.5 lg:pl-2 pr-2 lg:pr-4 py-1 lg:py-1.5 rounded-[12px] lg:rounded-[16px] transition-colors border border-border-light dark:border-border-dark">
            <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-[8px] lg:rounded-[10px] bg-gradient-to-tr from-primary to-secondary text-white flex items-center justify-center text-[12px] lg:text-[13px] font-bold shadow-sm">
              {profile.charAt(0)}
            </div>
            <select 
              value={profile}
              onChange={(e) => setProfile(e.target.value as ProfileType)}
              className="bg-transparent text-[13px] lg:text-[14px] font-semibold text-text-light dark:text-text-dark cursor-pointer focus:outline-none appearance-none pr-4 relative z-10 hidden sm:block"
            >
              <option value="Raihan">Raihan</option>
              <option value="Pasangan">Partner</option>
              <option value="Gabungan">Joint Account</option>
            </select>
            <ChevronDown size={14} className="text-text-muted-light dark:text-text-muted-dark absolute right-2 lg:right-3 pointer-events-none hidden sm:block" />
          </div>
        </div>

      </div>
    </header>
  );
}
