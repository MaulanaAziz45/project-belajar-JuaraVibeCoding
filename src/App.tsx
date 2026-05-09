import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Droplets, 
  Moon, 
  Weight, 
  Plus, 
  History, 
  Trash2, 
  CheckCircle2, 
  ArrowLeft,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Entry {
  id: string;
  date: string;
  type: 'weight' | 'water' | 'sleep';
  value: number;
}

const WATER_GOAL = 2500; // ml
const SLEEP_GOAL = 8; // hours

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'form' | 'history'>('dashboard');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sehat_harian_data');
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load data", e);
      }
    }
  }, []);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('sehat_harian_data', JSON.stringify(entries));
  }, [entries]);

  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const todayEntries = entries.filter(e => e.date === today);
    
    const water = todayEntries.filter(e => e.type === 'water').reduce((acc, curr) => acc + curr.value, 0);
    const sleep = todayEntries.filter(e => e.type === 'sleep').reduce((acc, curr) => acc + curr.value, 0);
    
    // For weight, we take the most recent entry overall if not found today
    const weightEntries = entries.filter(e => e.type === 'weight').sort((a, b) => b.date.localeCompare(a.date));
    const currentWeight = weightEntries.length > 0 ? weightEntries[0].value : 0;

    return { water, sleep, weight: currentWeight };
  }, [entries, today]);

  const addEntry = (type: Entry['type'], value: number) => {
    const newEntry: Entry = {
      id: crypto.randomUUID(),
      date: today,
      type,
      value
    };
    setEntries([newEntry, ...entries]);
    setActiveTab('dashboard');
  };

  const deleteEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-center justify-center font-sans selection:bg-teal-500/30">
      <div className="w-full max-w-5xl glass rounded-[2.5rem] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[300px_1fr] min-h-[700px]">
        {/* Sidebar */}
        <aside className="glass-dark p-10 flex flex-col gap-10 border-r border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-accent rounded-full shadow-[0_0_12px_#4ade80]" />
            <h1 className="text-2xl font-extrabold tracking-tighter text-white">VitalTrack</h1>
          </div>

          <nav className="flex flex-col gap-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`text-left text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'text-accent' : 'text-white/50 hover:text-white/80'}`}
            >
              Beranda
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`text-left text-sm font-semibold transition-all ${activeTab === 'history' ? 'text-accent' : 'text-white/50 hover:text-white/80'}`}
            >
              Riwayat
            </button>
          </nav>

          <div className="mt-auto">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-white/40 mb-6">Input Cepat</h3>
            <EntryForm onSubmit={addEntry} isSidebar />
          </div>
        </aside>

        {/* Main Content */}
        <main className="p-8 md:p-12 overflow-y-auto max-h-[90vh]">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-sm font-medium text-white/50 mb-1">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <h2 className="text-4xl font-bold tracking-tight">Halo, Sehat Selalu!</h2>
            </div>
            <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2 self-start md:self-auto">
              <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
              SINKRONISASI AKTIF
            </div>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-10"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    icon={<Droplets className="w-5 h-5 text-[#60a5fa]" />} 
                    label="Konsumsi Air" 
                    value={stats.water} 
                    unit="ml" 
                    goal={WATER_GOAL}
                    color="bg-[#60a5fa]"
                  />
                  <StatCard 
                    icon={<Moon className="w-5 h-5 text-[#a78bfa]" />} 
                    label="Waktu Tidur" 
                    value={stats.sleep} 
                    unit="jam" 
                    goal={SLEEP_GOAL}
                    color="bg-[#a78bfa]"
                  />
                  <StatCard 
                    icon={<Weight className="w-5 h-5 text-[#fbbf24]" />} 
                    label="Berat Badan" 
                    value={stats.weight} 
                    unit="kg" 
                    color="bg-[#fbbf24]"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Detailed Progress */}
                  <div className="space-y-6 bg-white/5 p-8 rounded-[2rem] border border-white/5">
                    <h3 className="text-xl font-bold">Analisis Harian</h3>
                    <div className="space-y-8">
                      <ProgressBar 
                        label="Hidrasi Tubuh" 
                        current={stats.water} 
                        goal={WATER_GOAL} 
                        unit="ml" 
                        color="bg-[#60a5fa]" 
                      />
                      <ProgressBar 
                        label="Kualitas Istirahat" 
                        current={stats.sleep} 
                        goal={SLEEP_GOAL} 
                        unit="jam" 
                        color="bg-[#a78bfa]" 
                      />
                    </div>
                  </div>

                  {/* Quick Action Large */}
                  {activeTab !== 'form' && (
                    <button 
                      onClick={() => setActiveTab('form')}
                      className="group relative overflow-hidden bg-accent rounded-[2rem] p-8 flex flex-col justify-end min-h-[200px] text-accent-dark transition-all hover:scale-[1.02] active:scale-95"
                    >
                      <Plus className="absolute top-8 right-8 w-12 h-12 opacity-20 group-hover:rotate-90 transition-transform duration-500" />
                      <p className="text-sm font-bold uppercase tracking-widest opacity-80 mb-1">Butuh mencatat?</p>
                      <h3 className="text-2xl font-extrabold">Catat Aktivitas Baru</h3>
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'form' && (
              <motion.div 
                key="form"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-black/20 p-10 rounded-[2.5rem] border border-white/5 shadow-inner"
              >
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-bold">Tambah Catatan</h3>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className="p-2 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-all"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                </div>
                <EntryForm onSubmit={addEntry} />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Riwayat Aktivitas</h3>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className="flex items-center text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Beranda
                  </button>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  <AnimatePresence mode="popLayout">
                    {entries.length === 0 ? (
                      <div className="text-center py-20 text-white/20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                        <AlertCircle className="w-10 h-10 mx-auto mb-4 opacity-10" />
                        <p className="font-semibold tracking-wide">Belum ada data tercatat hari ini.</p>
                      </div>
                    ) : (
                      entries.map(entry => (
                        <HistoryItem 
                          key={entry.id} 
                          entry={entry} 
                          onDelete={() => deleteEntry(entry.id)} 
                        />
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, color, goal }: { 
  icon: React.ReactNode, 
  label: string, 
  value: number, 
  unit: string, 
  color: string,
  goal?: number
}) {
  const progress = goal ? (value / goal) * 100 : 0;
  
  return (
    <div className="bg-white/5 border border-white/10 p-6 rounded-[1.5rem] flex flex-col gap-4 relative overflow-hidden group">
      <div className="flex items-center justify-between relative z-10">
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</span>
        {icon}
      </div>
      <div className="relative z-10 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold">{value.toLocaleString() || '0'}</span>
        <span className="text-xs font-bold text-white/30 uppercase">{unit}</span>
      </div>
      {goal && (
        <div className="mt-2 space-y-2 relative z-10">
          <div className="flex justify-between text-[10px] font-bold text-white/30">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${color} rounded-full transition-all duration-1000 shadow-[0_0_10px_currentColor]`} 
              style={{ width: `${Math.min(progress, 100)}%`, color: color.replace('bg-', '') }} 
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ProgressBar({ label, current, goal, unit, color }: { label: string, current: number, goal: number, unit: string, color: string }) {
  const percentage = Math.min((current / goal) * 100, 100);
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest block">{label}</span>
          <span className="text-2xl font-extrabold">{current.toLocaleString()} <span className="text-sm font-medium text-white/20">/ {goal} {unit}</span></span>
        </div>
        <span className={`px-2 py-1 rounded-lg bg-white/5 text-[10px] font-bold ${percentage >= 100 ? 'text-accent' : 'text-white/40'}`}>
          {percentage >= 100 ? 'SUCCESS' : `${Math.round(percentage)}%`}
        </span>
      </div>
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "circOut" }}
          className={`h-full ${color} rounded-full shadow-[0_0_15px_currentColor]`}
          style={{ color: color.replace('bg-', '') }}
        />
      </div>
    </div>
  );
}

function EntryForm({ onSubmit, isSidebar }: { onSubmit: (type: Entry['type'], value: number) => void, isSidebar?: boolean }) {
  const [type, setType] = useState<Entry['type']>('water');
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value || isNaN(Number(value))) return;
    onSubmit(type, Number(value));
    setValue('');
  };

  const options = [
    { id: 'water', label: 'Air', icon: <Droplets className="w-4 h-4" />, unit: 'ml', accent: 'bg-[#60a5fa]' },
    { id: 'sleep', label: 'Tidur', icon: <Moon className="w-4 h-4" />, unit: 'jam', accent: 'bg-[#a78bfa]' },
    { id: 'weight', label: 'Berat', icon: <Weight className="w-4 h-4" />, unit: 'kg', accent: 'bg-[#fbbf24]' },
  ] as const;

  if (isSidebar) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-3">
          {options.map((opt) => (
            <div key={opt.id} className="relative group">
              <input 
                type="radio" 
                name="type-sidebar"
                value={opt.id} 
                checked={type === opt.id}
                onChange={() => setType(opt.id as Entry['type'])}
                className="sr-only"
              />
              <div 
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${type === opt.id ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/5 hover:border-white/10'}`}
                onClick={() => setType(opt.id as Entry['type'])}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${type === opt.id ? opt.accent : 'bg-white/5'} transition-colors`}>
                    {React.cloneElement(opt.icon as React.ReactElement, { className: 'w-4 h-4 ' + (type === opt.id ? 'text-white' : 'text-white/40') })}
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${type === opt.id ? 'text-white' : 'text-white/40'}`}>{opt.label}</span>
                </div>
                {type === opt.id && (
                  <input 
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="0"
                    autoFocus
                    className="w-16 bg-white/10 rounded-lg px-2 py-1 border-none outline-none text-right font-bold text-accent placeholder:text-accent/30 text-sm"
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
        <button 
          type="submit"
          disabled={!value}
          className="w-full py-4 rounded-2xl bg-accent text-accent-dark font-bold text-sm uppercase tracking-widest transition-all hover:bg-accent/90 active:scale-95 disabled:opacity-20 disabled:pointer-events-none shadow-[0_0_20px_rgba(74,222,128,0.2)]"
        >
          Simpan
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-12">
      <div className="space-y-4">
        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Kategori Aktivitas</label>
        <div className="grid grid-cols-3 gap-4">
          {options.map((opt) => (
            <label key={opt.id} className="cursor-pointer group">
              <input 
                type="radio" 
                name="type" 
                value={opt.id} 
                checked={type === opt.id}
                onChange={() => setType(opt.id as Entry['type'])}
                className="sr-only peer"
              />
              <div className={`p-6 rounded-3xl border transition-all flex flex-col items-center justify-center gap-3 ${type === opt.id ? 'bg-accent border-accent text-accent-dark shadow-[0_0_30px_rgba(74,222,128,0.2)]' : 'bg-white/5 border-white/5 text-white/20 hover:border-white/10'}`}>
                {opt.icon}
                <span className="text-[11px] font-bold uppercase tracking-widest">{opt.label}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Laporan Jumlah</label>
        <div className="relative">
          <input 
            type="number" 
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={`Berapa ${options.find(o => o.id === type)?.unit}?`}
            className="w-full text-5xl font-extrabold p-10 bg-white/5 border border-white/10 rounded-[2.5rem] focus:ring-4 focus:ring-accent/10 outline-none transition-all placeholder:text-white/5"
            autoFocus
          />
          <div className="absolute right-10 top-1/2 -translate-y-1/2">
            <span className="text-xl font-bold text-accent tracking-widest opacity-40">{options.find(o => o.id === type)?.unit.toUpperCase()}</span>
          </div>
        </div>
      </div>

      <button 
        type="submit"
        className="w-full py-8 rounded-[2.5rem] bg-accent text-accent-dark font-extrabold text-xl uppercase tracking-[0.2em] transition-all hover:bg-accent/90 shadow-[0_0_40px_rgba(74,222,128,0.2)] active:scale-[0.98]"
      >
        Konfirmasi Simpan
      </button>
    </form>
  );
}

interface HistoryItemProps {
  entry: Entry;
  onDelete: () => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ entry, onDelete }) => {
  const getIcon = () => {
    switch (entry.type) {
      case 'water': return <Droplets className="w-5 h-5 text-[#60a5fa]" />;
      case 'sleep': return <Moon className="w-5 h-5 text-[#a78bfa]" />;
      case 'weight': return <Weight className="w-5 h-5 text-[#fbbf24]" />;
    }
  };

  const getLabel = () => {
    switch (entry.type) {
      case 'water': return 'KONSUMSI AIR';
      case 'sleep': return 'WAKTU TIDUR';
      case 'weight': return 'BERAT BADAN';
    }
  };

  const getUnit = () => {
    switch (entry.type) {
      case 'water': return 'ml';
      case 'sleep': return 'jam';
      case 'weight': return 'kg';
    }
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group bg-white/5 border border-white/5 p-5 rounded-3xl flex items-center justify-between hover:bg-white/10 transition-all shadow-sm"
    >
      <div className="flex items-center space-x-5">
        <div className="p-3.5 rounded-2xl bg-white/5 shadow-inner">
          {getIcon()}
        </div>
        <div>
          <h4 className="text-lg font-bold text-white">{entry.value.toLocaleString()} <span className="text-xs font-medium text-white/30 uppercase ml-1 tracking-widest">{getUnit()}</span></h4>
          <div className="flex items-center text-[10px] text-white/40 font-black tracking-[0.1em]">
            <span className="uppercase">{getLabel()}</span>
            <span className="mx-2 opacity-20">•</span>
            <span className="flex items-center uppercase tracking-tighter">{entry.date}</span>
          </div>
        </div>
      </div>
      <button 
        onClick={onDelete}
        className="p-3 rounded-2xl hover:bg-red-500/10 text-white/10 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </motion.div>
  );
}
