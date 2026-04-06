import { useLocation, useNavigate } from 'react-router-dom';
import { menuStructure } from '../../data/dummyData';

interface SidebarProps {
  activeMenu: string;
}

export default function Sidebar({ activeMenu }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const group = menuStructure.find((g) => g.key === activeMenu);

  if (!group) return null;

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-56 bg-slate-900 border-r border-slate-700 overflow-y-auto z-30">
      <div className="px-4 py-4">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          {group.label}
        </h2>
        <nav className="space-y-0.5">
          {group.items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-slate-700/60 text-amber-400 border-l-2 border-amber-400 font-medium'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
