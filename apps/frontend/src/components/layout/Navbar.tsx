import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Car, Menu, X, ChevronDown, User, LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { useAuthStore, getDashboardPath, isAdmin, isStaff } from '../../stores/authStore';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
  { name: 'Book Now', path: '/book' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;
  const initials = (user.fullName || user.email).slice(0, 2).toUpperCase();
  const dashPath = getDashboardPath(user.role);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-muted transition-colors cursor-pointer">
        <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center text-sm font-bold">{initials}</div>
        <div className="hidden md:block text-left">
          <div className="text-sm font-semibold leading-tight">{user.fullName?.split(' ')[0] || 'Account'}</div>
          <div className="text-xs text-muted-foreground capitalize">{user.role.replace('_', ' ')}</div>
        </div>
        <ChevronDown size={14} className={`text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-lg py-1 z-50">
          <div className="px-3 py-2 border-b border-border mb-1">
            <div className="font-semibold text-sm">{user.fullName}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
          </div>
          <Link to={dashPath} onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
            <LayoutDashboard size={15} /> {isAdmin(user) ? 'Admin Panel' : isStaff(user) ? 'Staff Dashboard' : 'My Dashboard'}
          </Link>
          {!isStaff(user) && (
            <Link to="/profile" onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
              <User size={15} /> My Profile
            </Link>
          )}
          <div className="border-t border-border mt-1 pt-1">
            <button onClick={() => { logout(); navigate('/'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 w-full transition-colors cursor-pointer">
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  // Staff/admin accounts don't book services themselves, so hide that link for them.
  const navLinks = isStaff(user) ? NAV_LINKS.filter((l) => l.path !== '/book') : NAV_LINKS;

  useEffect(() => {
    const handle = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handle);
    return () => window.removeEventListener('scroll', handle);
  }, []);

  useEffect(() => setMobileOpen(false), [location]);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-background/90 backdrop-blur-md border-b border-border shadow-sm py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative p-2.5 bg-gradient-to-tr from-primary to-rose-600 text-white rounded-xl shadow-md shadow-primary/20 group-hover:scale-105 transition-all duration-300">
            <Car size={22} className="relative z-10" />
            <div className="absolute inset-0 bg-primary/40 blur-md rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <span className="font-black text-xl tracking-tight uppercase">Elite<span className="text-primary italic">AutoCare</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((l) => (
            <Link key={l.name} to={l.path}
              className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === l.path ? 'text-primary' : 'text-muted-foreground'}`}>
              {l.name}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Login</Link>
              <Link to="/register" className="px-4 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-foreground hover:text-primary cursor-pointer">
          {mobileOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-md border-b border-border px-4 pb-5 pt-2 space-y-1">
          {navLinks.map((l) => (
            <Link key={l.name} to={l.path}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${location.pathname === l.path ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}>
              {l.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-border">
            {user ? (
              <>
                <div className="px-3 py-2 text-sm font-semibold">{user.fullName} <span className="text-muted-foreground text-xs capitalize">({user.role})</span></div>
                <Link to={getDashboardPath(user.role)} className="block px-3 py-2.5 rounded-lg text-sm hover:bg-muted">Dashboard</Link>
                <button onClick={() => { useAuthStore.getState().logout(); }} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-50 cursor-pointer">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-3 py-2.5 rounded-lg text-sm hover:bg-muted">Login</Link>
                <Link to="/register" className="block px-3 py-2.5 rounded-lg text-sm bg-primary text-primary-foreground font-bold mt-1">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
