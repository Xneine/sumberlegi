import React, { useEffect, useRef } from 'react';
import { X, Printer } from 'lucide-react';

interface PrintPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Print Preview Modal
 * Shows a scaled preview of the print layout with 9.5" x 11" landscape proportions.
 * Paper dimensions: 279.4mm (w) x 241.3mm (h) in landscape.
 * Aspect ratio ≈ 1.158
 */
export default function PrintPreviewModal({
  open,
  onClose,
  title = 'Print Preview',
  children,
}: PrintPreviewModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div
        className="w-full flex flex-col bg-white dark:bg-slate-800 rounded-xl shadow-2xl overflow-hidden"
        style={{ maxWidth: '900px', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-slate-700 shrink-0">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white">
            {title}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium
                         bg-amber-500 text-white hover:bg-amber-600
                         transition-colors cursor-pointer"
            >
              <Printer size={14} />
              Print
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium
                         bg-gray-200 text-gray-700 hover:bg-gray-300
                         dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600
                         transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Preview area — scaled paper simulation */}
        <div
          className="flex-1 overflow-auto p-6"
          style={{ backgroundColor: '#e5e7eb' }}
        >
          <div
            style={{
              /* Landscape 9.5"x11" proportions: width > height */
              width: '100%',
              maxWidth: '840px',
              /* Aspect ratio: height/width = 241.3/279.4 ≈ 0.8636 */
              aspectRatio: '279.4 / 241.3',
              margin: '0 auto',
              backgroundColor: 'white',
              border: '1px solid #d1d5db',
              boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
              padding: '20px 24px',
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: '9pt',
              lineHeight: '1.3',
              color: 'black',
              overflow: 'auto',
              boxSizing: 'border-box',
            }}
          >
            {children}
          </div>
        </div>

        {/* Footer — paper info */}
        <div className="px-5 py-2 border-t border-gray-200 dark:border-slate-700 text-xs text-gray-400 dark:text-slate-500 text-center shrink-0">
          Kertas: 9.5" × 11" (Continuous Form) — Landscape — Dot Matrix
        </div>
      </div>
    </div>
  );
}
