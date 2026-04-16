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
    <aside className="w-56 bg-gray-50 border-r border-gray-200 dark:bg-slate-850 dark:border-slate-700/50 min-h-[calc(100vh-3.5rem)] shrink-0">
      <div className="p-4">
        <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-3 px-3">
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
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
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
