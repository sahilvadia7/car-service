import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export default function AdminHeader() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  if (!user) return null;

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="font-extrabold text-lg tracking-tight text-primary">EliteAutoCare</Link>
          <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full flex items-center gap-1"><Shield size={10} /> Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center text-sm font-bold">
              {user.fullName?.slice(0, 2).toUpperCase() || 'SA'}
            </div>
            <div className="text-sm">
              <div className="font-semibold leading-tight">{user.fullName}</div>
              <div className="text-xs text-muted-foreground">Super Admin</div>
            </div>
          </div>
          <Link to="/receptionist" className="text-sm text-muted-foreground hover:text-foreground border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors">Receptionist View</Link>
          <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-red-500 hover:text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer">Sign Out</button>
        </div>
      </div>
    </header>
  );
}
