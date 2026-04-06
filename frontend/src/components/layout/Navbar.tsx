import { useLocation, useNavigate } from 'react-router-dom';
import { menuStructure } from '../../data/dummyData';
import { Truck } from 'lucide-react';

interface NavbarProps {
  activeMenu: string;
  onMenuChange: (menuKey: string) => void;
}

export default function Navbar({ activeMenu, onMenuChange }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const topMenuItems = [
    { label: 'File', key: 'file' },
    ...menuStructure.map((g) => ({ label: g.label, key: g.key })),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-14 bg-slate-900 border-b border-slate-700 flex items-center px-4">
      {/* Logo / App Title */}
      <button
        onClick={() => { navigate('/'); onMenuChange(''); }}
        className="flex items-center gap-2.5 mr-8 cursor-pointer group"
      >
        <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center group-hover:bg-amber-500 transition-colors">
          <Truck size={18} className="text-slate-900" />
        </div>
        <span className="text-lg font-bold text-white tracking-wide">SUMBER LEGI</span>
      </button>

      {/* Top Menu Items */}
      <div className="flex items-center gap-1 ml-auto">
        {topMenuItems.map((item) => {
          const isActive = item.key === activeMenu ||
            (item.key !== 'file' && location.pathname.startsWith(`/${item.key}`));

          return (
            <button
              key={item.key}
              onClick={() => {
                if (item.key === 'file') return;
                onMenuChange(item.key);
                const group = menuStructure.find((g) => g.key === item.key);
                if (group && group.items.length > 0) {
                  navigate(group.items[0].path);
                }
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors relative cursor-pointer ${
                isActive
                  ? 'text-amber-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {item.label}
              {isActive && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-amber-400 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
