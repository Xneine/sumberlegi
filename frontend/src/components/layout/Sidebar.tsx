import { NavLink, useLocation } from 'react-router-dom';
import { menuConfig } from '../../data/menuConfig';

export default function Sidebar() {
  const location = useLocation();

  // Find current menu group based on path
  const currentGroup = menuConfig.find(g =>
    g.children.some(c => location.pathname.startsWith(c.path))
  );

  if (!currentGroup) return null;

  return (
    <aside className="w-56 bg-slate-850 border-r border-slate-700/50 min-h-[calc(100vh-3.5rem)] shrink-0">
      <div className="p-4">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">
          {currentGroup.label}
        </h3>
        <nav className="space-y-0.5">
          {currentGroup.children.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
