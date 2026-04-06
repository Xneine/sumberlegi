import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { menuStructure } from '../../data/dummyData';
import { ChevronRight, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Layout() {
  const [activeMenu, setActiveMenu] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  // Auto-detect active menu from current path
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      setActiveMenu('');
      return;
    }
    for (const group of menuStructure) {
      if (group.items.some((item) => path.startsWith(item.path))) {
        setActiveMenu(group.key);
        return;
      }
    }
  }, [location.pathname]);

  const hasSidebar = activeMenu !== '';

  // Build breadcrumb
  const breadcrumbs: { label: string; path?: string }[] = [];
  if (location.pathname !== '/') {
    const group = menuStructure.find((g) => g.key === activeMenu);
    if (group) {
      breadcrumbs.push({ label: group.label });
      const item = group.items.find((i) => location.pathname === i.path);
      if (item) {
        breadcrumbs.push({ label: item.label });
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar activeMenu={activeMenu} onMenuChange={setActiveMenu} />

      {hasSidebar && <Sidebar activeMenu={activeMenu} />}

      <main className={`pt-14 min-h-screen transition-all duration-200 ${hasSidebar ? 'pl-56' : ''}`}>
        {/* Breadcrumb */}
        {breadcrumbs.length > 0 && (
          <div className="px-6 py-3 border-b border-slate-800 flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate('/')}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <Home size={14} />
            </button>
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-2">
                <ChevronRight size={14} className="text-slate-600" />
                <span className={i === breadcrumbs.length - 1 ? 'text-white font-medium' : 'text-slate-400'}>
                  {crumb.label}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Page content */}
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
