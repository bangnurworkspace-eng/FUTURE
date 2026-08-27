import React, { useState, useEffect } from 'react';
import { ProfileType, PaymentMethod } from '../types';
import { useFinance } from '../context/FinanceContext';
import { Target as TargetIcon, Plus, Edit2, Trash2, X, PlusCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import Confetti from 'react-confetti';
import toast from 'react-hot-toast';
import { formatRupiahInput, parseRupiahToNumber, formatRupiahDisplay } from '../utils/currencyUtils';

interface TargetViewProps {
  profile: ProfileType;
  onNavigate?: (view: string) => void;
}

export function TargetView({ profile, onNavigate }: TargetViewProps) {
  const { filteredTargets, addTarget, updateTarget, deleteTarget, addTransaction } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{id: string, name: string} | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Quick Deposit modal state
  const [depositTarget, setDepositTarget] = useState<{ id: string; name: string; remaining: number } | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositMethod, setDepositMethod] = useState<PaymentMethod>('Transfer');
  const [depositNote, setDepositNote] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    collectedAmount: '0',
    targetDate: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0],
    owner: profile === 'Gabungan' ? 'Gabungan' : profile
  });

  const handleOpenNew = () => {
    setEditingTargetId(null);
    setFormData({
      name: '',
      targetAmount: '',
      collectedAmount: '0',
      targetDate: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0],
      owner: profile === 'Gabungan' ? 'Gabungan' : profile
    });
    setShowForm(!showForm);
  };

  const handleEdit = (target: any) => {
    setEditingTargetId(target.id);
    setFormData({
      name: target.name,
      targetAmount: formatRupiahInput(target.targetAmount),
      collectedAmount: formatRupiahInput(target.collectedAmount),
      targetDate: target.targetDate.split('T')[0],
      owner: target.owner
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = (id: string, name: string) => {
    setDeleteConfirmTarget({ id, name });
  };

  const executeDelete = () => {
    if (deleteConfirmTarget) {
      deleteTarget(deleteConfirmTarget.id);
      setDeleteConfirmTarget(null);
      toast.success('Target berhasil dihapus');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tAmount = parseRupiahToNumber(formData.targetAmount);
    const cAmount = parseRupiahToNumber(formData.collectedAmount) || 0;

    if (!formData.name.trim() || tAmount <= 0) {
      toast.error('Masukkan nama dan nominal target yang valid');
      return;
    }

    if (editingTargetId) {
      updateTarget({
        id: editingTargetId,
        name: formData.name.trim(),
        targetAmount: tAmount,
        collectedAmount: cAmount,
        targetDate: new Date(formData.targetDate).toISOString(),
        owner: formData.owner as ProfileType
      });
      toast.success('Target berhasil diperbarui!');
    } else {
      addTarget({
        name: formData.name.trim(),
        targetAmount: tAmount,
        collectedAmount: cAmount,
        targetDate: new Date(formData.targetDate).toISOString(),
        owner: formData.owner as ProfileType
      });
      toast.success('Target baru berhasil ditambahkan!');
    }
    setFormData(f => ({ ...f, name: '', targetAmount: '', collectedAmount: '0' }));
    setShowForm(false);
    setEditingTargetId(null);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositTarget) return;
    const amount = parseRupiahToNumber(depositAmount);
    if (!amount || amount <= 0) {
      toast.error('Masukkan nominal tabungan yang valid');
      return;
    }

    const currentT = filteredTargets.find(t => t.id === depositTarget.id);
    if (currentT) {
      const newCollected = currentT.collectedAmount + amount;
      updateTarget({
        ...currentT,
        collectedAmount: newCollected
      });

      // Record transaction to synchronize with dashboard, cashflow, and recent activity
      addTransaction({
        date: new Date().toISOString(),
        name: `Nabung: ${depositTarget.name}`,
        amount: amount,
        category: 'Tabungan Impian',
        type: 'saving',
        owner: currentT.owner,
        paymentMethod: depositMethod,
        note: depositNote || `Setoran untuk target ${depositTarget.name}`,
        targetId: depositTarget.id
      });

      toast.success(`Berhasil menambah tabungan Rp ${amount.toLocaleString('id-ID')} ke "${depositTarget.name}"!`, {
        icon: '🎯'
      });

      if (newCollected >= currentT.targetAmount) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    }

    setDepositTarget(null);
    setDepositAmount('');
    setDepositNote('');
  };

  const handleAddDepositPreset = (val: number) => {
    const current = parseRupiahToNumber(depositAmount);
    setDepositAmount(formatRupiahInput(current + val));
  };

  useEffect(() => {
    const hasCompleted = filteredTargets.some(t => t.collectedAmount >= t.targetAmount && t.targetAmount > 0);
    if (hasCompleted) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(t);
    }
  }, [filteredTargets]);

  const totalTargetSum = filteredTargets.reduce((a, b) => a + b.targetAmount, 0);
  const totalCollectedSum = filteredTargets.reduce((a, b) => a + b.collectedAmount, 0);
  const overallProgress = totalTargetSum > 0 ? Math.min(100, Math.round((totalCollectedSum / totalTargetSum) * 100)) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {showConfetti && (
        <Confetti 
          recycle={false} 
          numberOfPieces={400} 
          width={typeof window !== 'undefined' ? window.innerWidth : 1200} 
          height={typeof window !== 'undefined' ? window.innerHeight : 800} 
          style={{ position: 'fixed', top: 0, left: 0, zIndex: 100 }} 
        />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-text-light dark:text-text-dark tracking-tight flex items-center gap-3 font-display">
            <div className="w-12 h-12 rounded-[16px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <TargetIcon size={24} strokeWidth={2.5} />
            </div>
            <span>Target Tahunan ({profile})</span>
          </h1>
          <p className="text-[14px] sm:text-[15px] text-text-muted-light dark:text-text-muted-dark mt-1">
            Rencanakan dan wujudkan tujuan finansial jangka pendek dan panjang Anda.
          </p>
        </div>

        <button 
          onClick={handleOpenNew}
          className="bg-primary hover:bg-[#5244E0] text-white font-bold py-3.5 px-6 rounded-[14px] shadow-[0_8px_24px_rgba(109,93,246,0.25)] transition-all flex items-center gap-2 text-[14px] cursor-pointer"
        >
          {showForm && !editingTargetId ? 'Tutup Form' : <><Plus size={18} strokeWidth={2.5} /> Buat Target Baru</>}
        </button>
      </div>

      {/* Overall Progress Banner */}
      <div className="card-base p-6 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Kemajuan Finansial Keseluruhan</span>
            <h3 className="text-[20px] font-bold text-text-light dark:text-text-dark font-display mt-0.5">
              Rp {totalCollectedSum.toLocaleString('id-ID')} <span className="text-text-muted-light dark:text-text-muted-dark text-[15px] font-normal">terkumpul dari Rp {totalTargetSum.toLocaleString('id-ID')}</span>
            </h3>
          </div>
          <span className="text-[18px] font-bold text-primary px-3 py-1 bg-primary/15 rounded-xl">
            {overallProgress}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-border-light dark:bg-border-dark rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${overallProgress}%` }} />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="card-base p-6 w-full max-w-sm">
            <h3 className="text-[18px] font-bold text-text-light dark:text-text-dark mb-2">Hapus Target</h3>
            <p className="text-[14px] text-text-muted-light dark:text-text-muted-dark mb-6">
              Apakah Anda yakin ingin menghapus target <strong>"{deleteConfirmTarget.name}"</strong>?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirmTarget(null)}
                className="flex-1 py-2.5 rounded-[12px] font-bold text-[13px] border border-border-light dark:border-border-dark text-text-muted-light dark:text-text-muted-dark hover:bg-hover-light dark:hover:bg-bg-dark transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={executeDelete}
                className="flex-1 py-2.5 rounded-[12px] font-bold text-[13px] bg-expense hover:bg-[#dc2626] text-white transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deposit Modal (Tambah Dana Langsung) */}
      {depositTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="card-base p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[18px] font-bold text-text-light dark:text-text-dark flex items-center gap-2">
                <Sparkles className="text-primary" size={20} /> Tambah Dana Tabungan
              </h3>
              <button onClick={() => setDepositTarget(null)} className="text-text-muted-light hover:text-text-light">
                <X size={20} />
              </button>
            </div>
            
            <p className="text-[13px] text-text-muted-light dark:text-text-muted-dark mb-4">
              Target: <strong className="text-text-light dark:text-text-dark">{depositTarget.name}</strong> (Sisa kebutuhan: Rp {depositTarget.remaining.toLocaleString('id-ID')})
            </p>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">
                    Nominal Setoran (Rp)
                  </label>
                  <span className="text-[11px] text-text-muted-light dark:text-text-muted-dark">
                    Format titik ribuan otomatis
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-text-muted-light">Rp</span>
                  <input 
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="0"
                    value={depositAmount}
                    onChange={e => setDepositAmount(formatRupiahInput(e.target.value))}
                    className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl pl-10 pr-4 py-3 text-[20px] font-bold text-primary focus:outline-none focus:border-primary font-display"
                  />
                </div>
                {/* Quick Presets for Deposit */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: '+50 rb', val: 50000 },
                    { label: '+100 rb', val: 100000 },
                    { label: '+250 rb', val: 250000 },
                    { label: '+500 rb', val: 500000 },
                    { label: '+1 jt', val: 1000000 },
                  ].map(chip => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleAddDepositPreset(chip.val)}
                      className="px-2 py-0.5 rounded-lg bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark text-[11px] font-semibold text-text-light dark:text-text-dark hover:border-primary/40 hover:bg-primary/5 transition-all"
                    >
                      {chip.label}
                    </button>
                  ))}
                  {depositTarget.remaining > 0 && (
                    <button
                      type="button"
                      onClick={() => setDepositAmount(formatRupiahInput(depositTarget.remaining))}
                      className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary/20 transition-all"
                    >
                      Lunasi Sisa
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Sumber Dana</label>
                <select 
                  value={depositMethod} 
                  onChange={e => setDepositMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-2.5 text-[14px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary"
                >
                  <option value="Transfer">Transfer Bank</option>
                  <option value="Cash">Tunai (Cash)</option>
                  <option value="QRIS">QRIS / E-Wallet</option>
                  <option value="Debit">Kartu Debit</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase">Catatan</label>
                <input 
                  type="text" 
                  placeholder="Opsional (misal: Sisa THR, bonus lembur)"
                  value={depositNote}
                  onChange={e => setDepositNote(e.target.value)}
                  className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-2.5 text-[14px] text-text-light dark:text-text-dark focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setDepositTarget(null)}
                  className="flex-1 py-3 rounded-xl font-bold text-[13px] border border-border-light dark:border-border-dark text-text-muted-light cursor-pointer"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-bold text-[13px] bg-primary hover:bg-[#5244E0] text-white shadow-[0_4px_16px_rgba(109,93,246,0.3)] transition-all cursor-pointer"
                >
                  Simpan Tabungan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Target Form */}
      {showForm && (
        <div className="card-base p-6 mb-8 animate-in fade-in slide-in-from-top-4 relative">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-[18px] font-bold text-text-light dark:text-text-dark font-display">
                {editingTargetId ? 'Edit Target Impian' : 'Tambah Target Impian Baru'}
              </h3>
              <p className="text-[12px] text-text-muted-light dark:text-text-muted-dark">
                Ketik angka nominal, format titik ribuan (misal: 800.000) akan muncul otomatis.
              </p>
            </div>
            <button onClick={() => setShowForm(false)} className="text-text-muted-light dark:text-text-muted-dark hover:text-text-light dark:hover:text-text-dark">
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="space-y-2 lg:col-span-1">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Nama Target</label>
              <input required type="text" placeholder="Contoh: Mobil Baru, Rumah" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 focus:outline-none focus:border-primary text-[13px] text-text-light dark:text-text-dark transition-colors" />
            </div>
            <div className="space-y-2 lg:col-span-1">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Target (Rp)</label>
              <input 
                required 
                type="text" 
                inputMode="numeric" 
                placeholder="0" 
                value={formData.targetAmount} 
                onChange={e => setFormData({...formData, targetAmount: formatRupiahInput(e.target.value)})} 
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 focus:outline-none focus:border-primary text-[13px] font-semibold text-text-light dark:text-text-dark transition-colors font-display" 
              />
            </div>
            <div className="space-y-2 lg:col-span-1">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Terkumpul Awal (Rp)</label>
              <input 
                type="text" 
                inputMode="numeric" 
                placeholder="0" 
                value={formData.collectedAmount} 
                onChange={e => setFormData({...formData, collectedAmount: formatRupiahInput(e.target.value)})} 
                className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 focus:outline-none focus:border-primary text-[13px] font-semibold text-text-light dark:text-text-dark transition-colors font-display" 
              />
            </div>
            <div className="space-y-2 lg:col-span-1">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Batas Target</label>
              <input required type="date" value={formData.targetDate} onChange={e => setFormData({...formData, targetDate: e.target.value})} className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 focus:outline-none focus:border-primary text-[13px] text-text-light dark:text-text-dark transition-colors" />
            </div>
            <div className="space-y-2 lg:col-span-1">
              <label className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide">Kepemilikan</label>
              <select value={formData.owner} onChange={e => setFormData({...formData, owner: e.target.value as ProfileType})} className="w-full bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark rounded-[12px] px-4 py-3 focus:outline-none focus:border-primary text-[13px] text-text-light dark:text-text-dark transition-colors">
                <option value="Raihan">Raihan</option>
                <option value="Pasangan">Pasangan</option>
                <option value="Gabungan">Gabungan</option>
              </select>
            </div>
            <div className="lg:col-span-1">
              <button type="submit" className="w-full bg-primary hover:bg-[#5244E0] text-white font-bold py-3.5 rounded-[12px] transition-all text-[13px] shadow-[0_4px_16px_rgba(109,93,246,0.2)] cursor-pointer">
                Simpan Target
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Target Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTargets.map(target => {
          const percentage = Math.min(100, Math.round((target.collectedAmount / target.targetAmount) * 100));
          const targetDate = parseISO(target.targetDate);
          const daysLeft = Math.max(0, differenceInDays(targetDate, new Date()));
          const radius = 36;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = circumference - (percentage / 100) * circumference;
          const remainingAmount = Math.max(0, target.targetAmount - target.collectedAmount);

          return (
            <div key={target.id} className="card-base p-7 hover:border-primary/40 group relative flex flex-col justify-between">
              <div>
                <div className="absolute top-4 right-4 flex items-center gap-1.5 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleEdit(target)}
                    className="p-2 rounded-[10px] bg-bg-light dark:bg-bg-dark text-text-muted-light hover:text-primary dark:text-text-muted-dark dark:hover:text-primary transition-colors border border-border-light dark:border-border-dark shadow-sm"
                    title="Edit Target"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => handleConfirmDelete(target.id, target.name)}
                    className="p-2 rounded-[10px] bg-bg-light dark:bg-bg-dark text-text-muted-light hover:text-expense dark:text-text-muted-dark dark:hover:text-expense transition-colors border border-border-light dark:border-border-dark shadow-sm"
                    title="Hapus Target"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex justify-between items-start mb-6 pr-12">
                  <div>
                    <h3 className="text-[20px] font-bold text-text-light dark:text-text-dark font-display tracking-tight">{target.name}</h3>
                    <span className="text-[10px] uppercase font-bold text-text-muted-light dark:text-text-muted-dark bg-hover-light dark:bg-bg-dark border border-border-light dark:border-border-dark px-2.5 py-0.5 rounded-[6px] mt-1.5 inline-block">
                      {target.owner === 'Gabungan' ? 'Target Bersama' : `Target: ${target.owner}`}
                    </span>
                  </div>
                  
                  {/* Progress Ring */}
                  <div className="relative w-20 h-20 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                      <circle cx="40" cy="40" r={radius} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-border-light dark:text-border-dark" />
                      <circle 
                        cx="40" cy="40" r={radius} stroke="currentColor" strokeWidth="6" fill="transparent" 
                        className={`${percentage >= 100 ? 'text-income' : 'text-primary'} transition-all duration-1000 ease-out`}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[14px] font-bold text-text-light dark:text-text-dark">{percentage}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-[11px] text-text-muted-light dark:text-text-muted-dark font-semibold uppercase tracking-wider">Terkumpul</p>
                    <p className="text-[24px] font-bold text-text-light dark:text-text-dark font-display">Rp {target.collectedAmount.toLocaleString('id-ID')}</p>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-[11px] text-text-muted-light dark:text-text-muted-dark font-semibold mb-1 uppercase tracking-wider">
                      <span>Target: Rp {target.targetAmount.toLocaleString('id-ID')}</span>
                      <span>Sisa: Rp {remainingAmount.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="w-full h-2 bg-border-light dark:bg-border-dark rounded-full overflow-hidden">
                      <div className={`h-full ${percentage >= 100 ? 'bg-income' : 'bg-primary'} transition-all duration-1000`} style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border-light dark:border-border-dark flex justify-between items-center text-[12px]">
                    <span className="text-text-muted-light dark:text-text-muted-dark">Est. Selesai:</span>
                    <span className="font-bold text-text-light dark:text-text-dark">
                      {daysLeft > 0 ? `${daysLeft} hari lagi` : 'Target Tercapai! 🎉'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button: Tambah Dana */}
              <div className="mt-6 pt-4 border-t border-border-light dark:border-border-dark">
                {percentage >= 100 ? (
                  <div className="flex items-center justify-center gap-2 py-2.5 px-4 bg-income/10 text-income rounded-xl text-[13px] font-bold">
                    <CheckCircle2 size={16} /> Target Selesai
                  </div>
                ) : (
                  <button 
                    onClick={() => setDepositTarget({ id: target.id, name: target.name, remaining: remainingAmount })}
                    className="w-full py-2.5 px-4 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-xl text-[13px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <PlusCircle size={16} /> Tambah Dana Tabungan
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredTargets.length === 0 && (
          <div className="col-span-full py-16 text-center text-text-muted-light dark:text-text-muted-dark text-[14px] card-base">
            <TargetIcon size={40} className="mx-auto text-primary/40 mb-3" />
            <p className="font-bold text-text-light dark:text-text-dark">Belum Ada Target Tahunan</p>
            <p className="text-[13px] mt-1">Klik tombol "Buat Target Baru" di atas untuk menambahkan target tabungan impian Anda.</p>
          </div>
        )}
      </div>
    </div>
  );
}
