import { NavLink, useLocation } from 'react-router-dom';
import { menuConfig } from '../../data/menuConfig';

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-slate-900 border-b border-slate-700/50 sticky top-0 z-50">
      <div className="flex items-center h-14 px-6 gap-1">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 mr-6 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-900 font-black text-sm">SL</div>
          <span className="text-white font-semibold text-sm tracking-wide hidden sm:block">SUMBER LEGI</span>
        </NavLink>

        {/* Menu Groups */}
        {menuConfig.map((group) => {
          const isActive = group.children.some(c => location.pathname.startsWith(c.path));
          return (
            <div key={group.label} className="relative group">
              <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}>
                {group.label}
              </button>
              {/* Dropdown wrapper — no gap so hover stays connected */}
              <div className="absolute top-full left-0 pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
                <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 min-w-[200px]">
                  {group.children.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 text-sm transition-colors ${
                          isActive ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
