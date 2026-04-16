import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { menuConfig } from '../../data/menuConfig';

export default function Layout() {
  const location = useLocation();

  // Check if current page is inside a menu group (show sidebar)
  const inGroup = menuConfig.some(g => g.children.some(c => location.pathname.startsWith(c.path)));

  // Build breadcrumb
  const breadcrumb = buildBreadcrumb(location.pathname);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-slate-900 dark:text-slate-100">
      <Navbar />
      <div className="flex">
        {inGroup && <Sidebar />}
        <main className="flex-1 p-6">
          {breadcrumb.length > 0 && (
            <div className="text-xs text-gray-400 dark:text-slate-500 mb-4 flex items-center gap-1.5">
              {breadcrumb.map((item, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span>/</span>}
                  <span className={i === breadcrumb.length - 1 ? 'text-gray-600 dark:text-slate-300' : ''}>{item}</span>
                </span>
              ))}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function buildBreadcrumb(pathname: string): string[] {
  for (const group of menuConfig) {
    for (const item of group.children) {
      if (pathname.startsWith(item.path)) {
        return [group.label, item.label];
      }
    }
  }
  return [];
}
