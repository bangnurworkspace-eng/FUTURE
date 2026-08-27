import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ProfileType } from '../types';
import { X, Send, Sparkles, User, BrainCircuit } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileType;
}

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export function AIChat({ isOpen, onClose, profile }: AIChatProps) {
  const { stats, filteredTransactions, profileBalances } = useFinance();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'ai', text: `Halo! Saya Asisten AI Finansial. Saya siap menganalisis data keuangan **${profile}**. Ada yang bisa saya bantu?` }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update initial message when profile changes
  useEffect(() => {
    if (isOpen) {
      setMessages([{ id: Date.now().toString(), role: 'ai', text: `Halo! Saya Asisten AI Finansial. Saya menganalisis data keuangan **${profile}**. Total saldo kas Anda saat ini adalah **Rp ${(profileBalances[profile] || 0).toLocaleString('id-ID')}**.` }]);
    }
  }, [profile, isOpen, profileBalances]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const generateAIResponse = (query: string): string => {
    const q = query.toLowerCase();
    
    if (q.includes('hari ini') || q.includes('sekarang')) {
      const today = new Date().toISOString().split('T')[0];
      const expense = filteredTransactions.filter(t => t.type === 'expense' && t.date.startsWith(today)).reduce((a, b) => a + b.amount, 0);
      const income = filteredTransactions.filter(t => t.type === 'income' && t.date.startsWith(today)).reduce((a, b) => a + b.amount, 0);
      return `Berdasarkan catatan hari ini untuk ${profile}:\n• Pemasukan: **Rp ${income.toLocaleString('id-ID')}**\n• Pengeluaran: **Rp ${expense.toLocaleString('id-ID')}**`;
    }
    
    if (q.includes('boros') || q.includes('kategori')) {
      const expTxs = filteredTransactions.filter(t => t.type === 'expense');
      const catSums = expTxs.reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {} as Record<string, number>);
      const sorted = Object.entries(catSums).sort((a,b) => (b[1] as number) - (a[1] as number));
      if (sorted.length > 0) {
        return `Kategori pengeluaran terbesar Anda adalah **${sorted[0][0]}** dengan total **Rp ${sorted[0][1].toLocaleString('id-ID')}**.`;
      }
      return 'Belum ada data pengeluaran yang cukup untuk dianalisis.';
    }

    if (q.includes('saldo') || q.includes('uang')) {
      const bal = profileBalances[profile] || 0;
      return `Saldo bersih akun **${profile}** saat ini adalah **Rp ${bal.toLocaleString('id-ID')}**. Rasio tabungan Anda periode ini adalah **${stats.savingsRate}%**.`;
    }
    
    if (q.includes('target') || q.includes('nabung')) {
      return `Total tabungan yang dialokasikan dalam periode ini sebesar **Rp ${stats.totalSaving.toLocaleString('id-ID')}**. Pertahankan kebiasaan menabung rutin setiap bulan!`;
    }

    return `Berdasarkan data keuangan Anda, pemasukan tercatat **Rp ${stats.totalIncome.toLocaleString('id-ID')}** dan pengeluaran **Rp ${stats.totalExpense.toLocaleString('id-ID')}**. Apakah ada hal spesifik yang ingin dianalisis?`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const aiMsg: Message = { id: String(Date.now() + 1), role: 'ai', text: generateAIResponse(userMsg.text) };
      setMessages(prev => [...prev, aiMsg]);
    }, 600);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.9 }}
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:right-6 lg:bottom-24 lg:right-8 sm:w-[380px] max-h-[560px] h-[70dvh] bg-surface-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-[28px] shadow-[0_32px_64px_rgba(0,0,0,0.2)] flex flex-col z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-bg-light/80 dark:bg-bg-dark/80 backdrop-blur-md border-b border-border-light dark:border-border-dark flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-md">
                <BrainCircuit size={18} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-bold text-[13px] tracking-wider uppercase font-display text-text-light dark:text-text-dark">Asisten Finansial</h3>
                <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark">Profil aktif: {profile}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-hover-light dark:hover:bg-hover-dark rounded-lg text-text-muted-light dark:text-text-muted-dark transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-light dark:bg-card-dark">
            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-[10px] mt-0.5 shadow-sm ${
                  msg.role === 'ai' ? 'bg-primary text-white' : 'bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-text-light dark:text-text-dark'
                }`}>
                  {msg.role === 'ai' ? <Sparkles size={13} /> : <User size={13} />}
                </div>
                <div className={`px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-line ${
                  msg.role === 'ai' 
                    ? 'bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-text-light dark:text-text-dark rounded-tl-sm' 
                    : 'bg-primary text-white rounded-tr-sm shadow-sm'
                }`}>
                  {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i} className="font-bold">{part}</strong> : part)}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-surface-light dark:bg-card-dark border-t border-border-light dark:border-border-dark shrink-0">
            <form onSubmit={handleSend} className="relative flex items-center">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Tanyakan analisis keuangan..." 
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl pl-3 pr-10 py-2.5 text-[13px] focus:outline-none focus:border-primary text-text-light dark:text-text-dark placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark transition-colors"
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="absolute right-1.5 p-1.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
