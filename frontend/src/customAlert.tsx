import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertCircle } from 'lucide-react';

// Custom Alert component
function AlertModal({ message, onClose }: { message: string; onClose: () => void }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Slight delay to allow fade-in animation
    setTimeout(() => setShow(true), 10);
    
    // Add escape key listener
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const close = () => {
    setShow(false);
    setTimeout(onClose, 200); // Wait for fade-out animation
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${show ? 'opacity-100' : 'opacity-0'}`}>
      <div className={`w-full max-w-sm bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-2xl transform transition-all duration-200 ${show ? 'translate-y-0 scale-100' : 'translate-y-4 scale-95'}`}>
        <div className="p-5">
          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
              <AlertCircle size={24} />
            </div>
            <div className="flex-1 mt-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Peringatan</h3>
              <p className="text-sm text-gray-600 dark:text-slate-300 whitespace-pre-wrap">{message}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 dark:border-slate-700/50 flex justify-end">
          <button 
            onClick={close}
            autoFocus
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// Override window.alert
let alertContainer: HTMLDivElement | null = null;
let currentRoot: any = null;

export function setupCustomAlert() {
  window.alert = (message?: any) => {
    if (!alertContainer) {
      alertContainer = document.createElement('div');
      document.body.appendChild(alertContainer);
    }
    
    if (currentRoot) {
      currentRoot.unmount();
    }
    
    currentRoot = createRoot(alertContainer);
    
    const msg = message !== undefined ? String(message) : '';
    
    currentRoot.render(
      <AlertModal 
        message={msg} 
        onClose={() => {
          if (currentRoot) {
            currentRoot.unmount();
            currentRoot = null;
          }
        }} 
      />
    );
  };
}
