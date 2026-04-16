import { NavLink, useLocation } from 'react-router-dom';
import { menuConfig } from '../../data/menuConfig';
import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import { Database, Loader2, Settings, Sun, Moon, Upload } from 'lucide-react';
import { useTheme, type FontSize } from '../../contexts/ThemeContext';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { api } from '../../api';

const FONT_OPTIONS: { value: FontSize; label: string }[] = [
  { value: 'sm', label: 'Kecil' },
  { value: 'base', label: 'Normal' },
  { value: 'lg', label: 'Besar' },
  { value: 'xl', label: 'Sangat Besar' },
];

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme, fontSize, setFontSize } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [databaseBusy, setDatabaseBusy] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleBackup = async () => {
    setDatabaseBusy(true);
    try {
      const { blob, filename } = await api.system.backup();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setDatabaseBusy(false);
    }
  };

  const handleRestoreClick = () => {
    restoreInputRef.current?.click();
    setSettingsOpen(false);
  };

  const handleRestoreFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    event.target.value = '';

    if (!file) {
      return;
    }

    setRestoreFile(file);
  };

  const confirmRestore = async () => {
    if (!restoreFile) {
      return;
    }

    setDatabaseBusy(true);
    try {
      await api.system.restore(restoreFile);
      window.location.reload();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
      setDatabaseBusy(false);
      setRestoreFile(null);
    }
  };

  const cancelRestore = () => {
    if (databaseBusy) {
      return;
    }

    setRestoreFile(null);
  };

  return (
    <>
      <nav className="bg-white border-b border-gray-200 dark:bg-slate-900 dark:border-slate-700/50 sticky top-0 z-50">
        <div className="flex items-center h-14 px-6 gap-1">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 mr-6 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-900 font-black text-sm">SL</div>
          <span className="text-gray-800 dark:text-white font-semibold text-sm tracking-wide hidden sm:block">SUMBER LEGI</span>
        </NavLink>

        {/* Menu Groups */}
        {menuConfig.map((group) => {
          const isActive = group.children.some(c => location.pathname.startsWith(c.path));
          return (
            <div key={group.label} className="relative group">
              <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}>
                {group.label}
              </button>
              {/* Dropdown wrapper — no gap so hover stays connected */}
              <div className="absolute top-full left-0 pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
                <div className="bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 rounded-xl shadow-2xl py-2 min-w-50">
                  {group.children.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 text-sm transition-colors ${
                          isActive ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-700/50 dark:hover:text-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Settings Button */}
        <div className="relative" ref={settingsRef}>
          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Pengaturan Tampilan"
          >
            <Settings size={18} />
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 rounded-xl shadow-2xl py-3 z-50">
              {/* Theme Toggle */}
              <div className="px-4 pb-3 border-b border-gray-100 dark:border-slate-700">
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Mode Tampilan</p>
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun size={16} className="text-amber-400" />
                      <span className="text-gray-700 dark:text-slate-200">Beralih ke Mode Terang</span>
                    </>
                  ) : (
                    <>
                      <Moon size={16} className="text-indigo-500" />
                      <span className="text-gray-700 dark:text-slate-200">Beralih ke Mode Gelap</span>
                    </>
                  )}
                </button>
              </div>

              {/* Font Size */}
              <div className="px-4 pt-3">
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Ukuran Font</p>
                <div className="space-y-0.5">
                  {FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFontSize(opt.value)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                        fontSize === opt.value
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-medium'
                          : 'text-gray-600 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Database Actions */}
              <div className="px-4 pt-3 border-t border-gray-100 dark:border-slate-700 mt-3">
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Database Sistem</p>
                <div className="space-y-1">
                  <button
                    onClick={handleBackup}
                    disabled={databaseBusy}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-slate-700/50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {databaseBusy ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
                    Backup Database
                  </button>
                  <button
                    onClick={handleRestoreClick}
                    disabled={databaseBusy}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-700/50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Upload size={16} />
                    Restore Database
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      </nav>

      <input
        ref={restoreInputRef}
        type="file"
        accept=".db,.sqlite,.sqlite3"
        className="hidden"
        onChange={handleRestoreFile}
      />

      <Modal
        open={!!restoreFile}
        onClose={cancelRestore}
        title="Yakin Untuk Me-Restore Database?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={cancelRestore} disabled={databaseBusy}>
              Batal
            </Button>
            <Button variant="danger" onClick={confirmRestore} disabled={databaseBusy || !restoreFile}>
              {databaseBusy ? 'Memulihkan...' : 'Lanjutkan'}
            </Button>
          </>
        }
      >
        <div className="flex gap-4 items-start">
          <div className="shrink-0 w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center">
            <Database size={20} className="text-rose-400" />
          </div>
          <div className="space-y-2 pt-1">
            <p className="text-sm text-gray-600 dark:text-slate-300">
              File <span className="font-medium text-gray-800 dark:text-white">{restoreFile?.name}</span> akan menimpa seluruh database yang aktif.
            </p>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              Aplikasi akan dimuat ulang setelah proses selesai. Pastikan file yang dipilih adalah backup SQLite yang valid.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
