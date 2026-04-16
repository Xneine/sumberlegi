import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title = 'Tidak ada data',
  message = 'Belum ada data yang ditampilkan.',
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-700/50 flex items-center justify-center mb-4">
        {icon || <Inbox size={32} className="text-gray-400 dark:text-slate-500" />}
      </div>
      <h3 className="text-lg font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</h3>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">{message}</p>
    </div>
  );
}
