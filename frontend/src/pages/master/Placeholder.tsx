import { Construction, Plus } from 'lucide-react';
import Button from '../../components/ui/Button';

interface PlaceholderProps {
  title: string;
}

export default function Placeholder({ title }: PlaceholderProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-6">
        <Construction size={36} className="text-slate-500" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
      <p className="text-slate-400 mb-8 max-w-md">
        Halaman ini sedang dalam pengembangan. Fitur akan segera tersedia.
      </p>
      <Button variant="secondary" disabled>
        <Plus size={16} />
        Tambah
      </Button>
    </div>
  );
}
