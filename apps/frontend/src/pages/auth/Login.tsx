import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Car, Eye, EyeOff, AlertCircle, Loader2, Home } from 'lucide-react';
import { useAuthStore, getDashboardPath } from '../../stores/authStore';
import api from '../../lib/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // ProtectedRoute also writes to state.from (any protected page you were bounced from).
  // Only honor it for the one flow we intentionally built a return-trip for - otherwise a
  // stale redirect (e.g. from a staff-only page) could send a freshly-logged-in user of a
  // completely different role to a page that happens to also allow their role.
  const rawFrom = (location.state as { from?: unknown } | null)?.from;
  const from = rawFrom === '/book' ? rawFrom : undefined;
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { data } = await api.post('/auth/login', { email, password });
      return data;
    },
    onSuccess: (data) => {
      login(data.user);
      navigate(from || getDashboardPath(data.user.role), { replace: true });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 relative overflow-hidden">
      {/* Background blob */}
      <div className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/10 blur-[100px] -z-10" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-500/8 blur-[80px] -z-10" />

      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <Car size={26} />
            </div>
            <span className="font-extrabold text-2xl tracking-tight">Elite<span className="text-primary">AutoCare</span></span>
          </Link>
          <Link to="/" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <Home size={15} /> Home
          </Link>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
          <div className="text-center mb-7">
            <h1 className="text-2xl font-black tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {from === '/book' ? 'Sign in to continue booking your appointment.' : 'Sign in to your account to continue.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                placeholder="you@example.com" autoComplete="email" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 pr-10 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                  placeholder="••••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {loginMutation.isError && (
              <div className="flex items-center gap-2 p-3 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-lg text-sm">
                <AlertCircle size={15} />
                {(loginMutation.error as any)?.response?.data?.message || 'Invalid credentials. Please try again.'}
              </div>
            )}

            <button type="submit" disabled={loginMutation.isPending}
              className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-1">
              {loginMutation.isPending ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">Create one</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
